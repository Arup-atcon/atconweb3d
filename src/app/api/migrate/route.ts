import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { Pool, type PoolClient } from "pg";

import {
  createTableToAddColumns,
  extractSqlBlocks,
  isIdempotentError,
  requiresSsl,
  splitSqlStatements,
  statementPreview,
} from "@/lib/migrate-sql";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Canonical v3 migration order — MUST match `src/migrations/index.ts`.
 * Do not readdir: Azure zip leaves orphaned v2 migration files on disk.
 */
const CANONICAL_MIGRATIONS = [
  "20260804_085417_initial",
  "20260804_170000_home_page_fidelity_fields",
  "20260804_200000_seo_fields",
  "20260806_120000_cms_content_gap_fields",
  "20260806_170000_schema_drift_reconcile",
  "20260810_090000_site_settings_favicon",
  "20260810_113000_seo_identity_fields",
] as const;

/** Arbitrary constant so every deploy contends on the same advisory lock. */
const MIGRATE_LOCK_KEY = 872_041_193;

/** Tables that only exist after a real v3 base (home global rewrite). */
const V3_BASE_TABLES = [
  "home_page",
  "home_page_problems_items",
  "home_page_services_cards",
  "home_page_impact_stats",
  "career_page",
  "contact_page",
  "insights_page",
  "privacy_policy",
] as const;

const MIGRATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS payload_migrations (
    id serial PRIMARY KEY,
    name varchar UNIQUE NOT NULL,
    batch integer,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL
  )
`;

const UP_FUNCTION_REGEX =
  /export async function up[\s\S]*?\{([\s\S]*?)\n\}\s*(?:\n|export async function down|$)/;

async function tableExists(
  client: PoolClient,
  table: string,
): Promise<boolean> {
  const { rows } = await client.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name = $1
     ) AS exists`,
    [table],
  );
  return Boolean(rows[0]?.exists);
}

async function v3BaseComplete(client: PoolClient): Promise<boolean> {
  for (const table of V3_BASE_TABLES) {
    if (!(await tableExists(client, table))) return false;
  }
  return true;
}

/**
 * Leave any open / aborted transaction. Safe when idle.
 * Critical after a prior 25P02 or failed statement.
 */
async function ensureIdle(client: PoolClient): Promise<void> {
  try {
    await client.query("ROLLBACK");
  } catch {
    // no transaction in progress
  }
}

/**
 * A CREATE TABLE that already exists (v2 table, same name) leaves the table on
 * its v2 column set. Add the v3 columns additively so the rest of the migration
 * — foreign keys, indexes — has the columns it references.
 *
 * Additive only: no drops, no type changes, so existing rows survive.
 */
async function reconcileExistingTable(
  client: PoolClient,
  stmt: string,
  migrationName: string,
  warnings: string[],
): Promise<number> {
  const adds = createTableToAddColumns(stmt);
  if (adds.length === 0) return 0;

  let added = 0;
  for (const add of adds) {
    try {
      await client.query(add);
      added += 1;
    } catch (err) {
      await ensureIdle(client);
      if (isIdempotentError(err, add)) continue;
      // Reconciliation is best-effort: a column we cannot add additively must
      // not fail the deploy. Surface it so it is visible in the migrate output.
      const e = err as { code?: string; message?: string };
      if (warnings.length < 60) {
        warnings.push(
          `${migrationName}: reconcile skipped (${e.code ?? "?"}) ${statementPreview(add, 90)}`,
        );
      }
    }
  }
  return added;
}

/**
 * Apply every statement in **autocommit** mode (no outer multi-statement BEGIN).
 *
 * Why not BEGIN + catch?
 * Postgres aborts the whole TX after any error. Catching in JS without
 * ROLLBACK TO SAVEPOINT yields 25P02 on the next statement — that is exactly
 * what failed production run 31094717329 after the first "already exists".
 *
 * Autocommit: each statement succeeds or fails independently; re-runs are safe
 * because we ignore already-exists.
 */
async function applyStatementsAutocommit(
  client: PoolClient,
  blocks: string[],
  migrationName: string,
  warnings: string[],
): Promise<{ ok: number; ignored: number; reconciled: number }> {
  let ok = 0;
  let ignored = 0;
  let reconciled = 0;
  await ensureIdle(client);

  for (const block of blocks) {
    for (const stmt of splitSqlStatements(block)) {
      try {
        await client.query(stmt);
        ok += 1;
      } catch (err) {
        if (isIdempotentError(err, stmt)) {
          ignored += 1;
          if (warnings.length < 60) {
            const e = err as { code?: string; message?: string };
            warnings.push(
              `${migrationName}: ignored ${e.code ?? "?"} — ${(e.message ?? "").slice(0, 120)}`,
            );
          }
          // Make sure the connection is usable if something left a broken TX
          // (defensive; autocommit failures should not).
          await ensureIdle(client);
          // A pre-existing v2 table keeps its v2 columns, so v3 columns must be
          // added before the FK/index statements that reference them run.
          reconciled += await reconcileExistingTable(
            client,
            stmt,
            migrationName,
            warnings,
          );
          continue;
        }
        const e = err as Error & { code?: string };
        const preview = statementPreview(stmt);
        throw Object.assign(
          new Error(
            `${migrationName} failed (${e.code ?? "no-code"}): ${e.message} | SQL: ${preview}`,
          ),
          { code: e.code },
        );
      }
    }
  }
  return { ok, ignored, reconciled };
}

async function loadMigrationSql(
  migrationsDir: string,
  name: string,
): Promise<string[]> {
  const file = `${name}.ts`;
  const content = await readFile(path.join(migrationsDir, file), "utf-8");
  const fnMatch = content.match(UP_FUNCTION_REGEX);
  if (!fnMatch) {
    throw new Error(`Could not locate up() function in ${file}`);
  }
  const sqlBlocks = extractSqlBlocks(fnMatch[1]);
  if (sqlBlocks.some((b) => /\$\{/.test(b))) {
    throw new Error(
      `Migration ${file} contains \${...} interpolation; only literal SQL is supported`,
    );
  }
  if (sqlBlocks.length === 0) {
    throw new Error(`No db.execute(sql\`...\`) blocks found in ${file}`);
  }
  return sqlBlocks;
}

async function migrationRecorded(
  client: PoolClient,
  name: string,
): Promise<boolean> {
  const { rows } = await client.query(
    "SELECT 1 FROM payload_migrations WHERE name = $1",
    [name],
  );
  return rows.length > 0;
}

async function recordMigration(
  client: PoolClient,
  name: string,
): Promise<void> {
  await ensureIdle(client);
  await client.query(
    `INSERT INTO payload_migrations (name, batch)
     VALUES ($1, 1)
     ON CONFLICT (name) DO NOTHING`,
    [name],
  );
}

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  const expected = `Bearer ${process.env.MIGRATE_SECRET ?? ""}`;
  if (!process.env.MIGRATE_SECRET || auth !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!process.env.DATABASE_URI) {
    return NextResponse.json(
      { error: "DATABASE_URI not set" },
      { status: 500 },
    );
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URI,
    ssl: requiresSsl(process.env.DATABASE_URI)
      ? { rejectUnauthorized: false }
      : undefined,
  });

  const applied: string[] = [];
  const skipped: string[] = [];
  const bridged: string[] = [];
  const droppedOnBootstrap: string[] = [];
  const warnings: string[] = [];
  const stats: Record<
    string,
    { ok: number; ignored: number; reconciled: number }
  > = {};

  try {
    await pool.query(MIGRATIONS_TABLE);

    const { rows: countRows } = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM payload_migrations",
    );
    const isBootstrap = countRows[0].count === "0";

    if (isBootstrap) {
      const { rows: contentHint } = await pool.query<{ exists: boolean }>(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables
          WHERE table_schema = 'public'
            AND table_name IN ('users', 'media', 'insights', 'pages', 'site_settings')
        ) AS exists
      `);
      const hasContentTables = contentHint[0]?.exists;

      if (hasContentTables && process.env.ALLOW_MIGRATE_BOOTSTRAP !== "true") {
        return NextResponse.json(
          {
            error:
              "Refusing destructive bootstrap: payload_migrations is empty but content tables already exist. " +
              "Set ALLOW_MIGRATE_BOOTSTRAP=true only for a disposable empty DB.",
            applied,
            skipped,
          },
          { status: 409 },
        );
      }

      if (process.env.ALLOW_MIGRATE_BOOTSTRAP === "true") {
        const { rows: leftoverTables } = await pool.query<{
          tablename: string;
        }>(
          "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'payload_migrations'",
        );
        for (const row of leftoverTables) {
          await pool.query(`DROP TABLE IF EXISTS "${row.tablename}" CASCADE`);
          droppedOnBootstrap.push(row.tablename);
        }
        const { rows: leftoverEnums } = await pool.query<{ typname: string }>(
          "SELECT typname FROM pg_type WHERE typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public') AND typtype = 'e'",
        );
        for (const row of leftoverEnums) {
          await pool.query(`DROP TYPE IF EXISTS "${row.typname}" CASCADE`);
          droppedOnBootstrap.push(`type:${row.typname}`);
        }
      }
    }

    const migrationsDir = path.join(process.cwd(), "src/migrations");
    const client = await pool.connect();

    // Azure's front end cuts HTTP requests at ~230s, so a slow migrate can look
    // like a failed deploy while it is still running. The workflow retries, and
    // this lock makes that safe: a second call reports "running" instead of
    // issuing concurrent DDL against the same tables.
    const { rows: lockRows } = await client.query<{ locked: boolean }>(
      "SELECT pg_try_advisory_lock($1) AS locked",
      [MIGRATE_LOCK_KEY],
    );
    if (!lockRows[0]?.locked) {
      client.release(); // the outer finally closes the pool
      return NextResponse.json(
        {
          ok: false,
          running: true,
          error: "another migrate run holds the advisory lock",
        },
        { status: 409 },
      );
    }

    try {
      for (const name of CANONICAL_MIGRATIONS) {
        await ensureIdle(client);
        const recorded = await migrationRecorded(client, name);
        const isInitial = name === "20260804_085417_initial";
        const baseOk = isInitial ? await v3BaseComplete(client) : true;

        if (recorded && (!isInitial || baseOk)) {
          skipped.push(name);
          continue;
        }

        const mustBridgeInitial = isInitial && (!recorded || !baseOk);
        if (mustBridgeInitial) {
          warnings.push(
            recorded
              ? `${name}: ledger applied but v3 base incomplete — replaying SQL in autocommit bridge`
              : `${name}: applying idempotent CREATE against existing objects (autocommit)`,
          );
        }

        const blocks = await loadMigrationSql(migrationsDir, name);
        const r = await applyStatementsAutocommit(
          client,
          blocks,
          name,
          warnings,
        );
        stats[name] = r;

        if (isInitial && !(await v3BaseComplete(client))) {
          const missing: string[] = [];
          for (const t of V3_BASE_TABLES) {
            if (!(await tableExists(client, t))) missing.push(t);
          }
          throw new Error(
            `${name}: still missing v3 base tables after apply: ${missing.join(", ")}`,
          );
        }

        await recordMigration(client, name);

        if (mustBridgeInitial && recorded) {
          bridged.push(name);
        } else {
          applied.push(name);
        }
        warnings.push(
          `${name}: ok=${r.ok} ignored_already_present=${r.ignored}`,
        );
      }
    } finally {
      await ensureIdle(client);
      await client
        .query("SELECT pg_advisory_unlock($1)", [MIGRATE_LOCK_KEY])
        .catch(() => {
          // Lock is session-scoped; releasing the client drops it anyway.
        });
      client.release();
    }

    return NextResponse.json({
      ok: true,
      mode: "canonical-v3-bridge-autocommit",
      applied,
      bridged,
      skipped,
      droppedOnBootstrap,
      stats,
      warnings: warnings.slice(0, 80),
      warningCount: warnings.length,
      canonical: CANONICAL_MIGRATIONS,
    });
  } catch (err) {
    const e = err as Error & { code?: string };
    return NextResponse.json(
      {
        ok: false,
        error: e.message,
        code: e.code,
        applied,
        bridged,
        skipped,
        droppedOnBootstrap,
        stats,
        warnings: warnings.slice(0, 40),
      },
      { status: 500 },
    );
  } finally {
    await pool.end();
  }
}
