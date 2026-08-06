import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { Pool, type PoolClient } from "pg";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Canonical v3 migration order — MUST match `src/migrations/index.ts`.
 *
 * Do not readdir the migrations folder: Azure zip deploys leave orphaned v2
 * migration files on disk, which pollutes the queue and confuses the ledger.
 */
const CANONICAL_MIGRATIONS = [
  "20260804_085417_initial",
  "20260804_170000_home_page_fidelity_fields",
  "20260804_200000_seo_fields",
  "20260806_120000_cms_content_gap_fields",
] as const;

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

/** Errors that mean “object already present” during an idempotent CREATE/ADD. */
const ALREADY_EXISTS_CODES = new Set([
  "42710", // duplicate_object
  "42P07", // duplicate_table / relation (incl. some indexes)
  "42701", // duplicate_column
  "42723", // duplicate_function
  "23505", // unique_violation
]);

/** Errors safe to ignore on DROP / destructive cleanup only. */
const MISSING_OBJECT_CODES = new Set([
  "42P01", // undefined_table
  "42703", // undefined_column
  "42704", // undefined_object
]);

function extractSqlBlocks(upBody: string): string[] {
  const blocks: string[] = [];
  for (const m of upBody.matchAll(
    /db\.execute\(\s*sql\.raw\(\s*`([\s\S]*?)`\s*\)\s*\)/g,
  )) {
    blocks.push(m[1]);
  }
  for (const m of upBody.matchAll(/db\.execute\(\s*sql`([\s\S]*?)`\s*\)/g)) {
    blocks.push(m[1]);
  }
  return blocks;
}

function splitSqlStatements(block: string): string[] {
  const stmts: string[] = [];
  let current = "";
  let i = 0;
  let inDollar: string | null = null;

  while (i < block.length) {
    if (inDollar) {
      const end = block.indexOf(inDollar, i);
      if (end === -1) {
        current += block.slice(i);
        break;
      }
      current += block.slice(i, end + inDollar.length);
      i = end + inDollar.length;
      inDollar = null;
      continue;
    }

    if (block[i] === "$") {
      const m = block.slice(i).match(/^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/);
      if (m) {
        inDollar = m[0];
        current += m[0];
        i += m[0].length;
        continue;
      }
    }

    if (block[i] === ";") {
      const trimmed = current.trim();
      if (trimmed) stmts.push(trimmed);
      current = "";
      i += 1;
      continue;
    }

    current += block[i];
    i += 1;
  }

  const tail = current.trim();
  if (tail) stmts.push(tail);
  return stmts;
}

function isDropLike(stmt: string): boolean {
  return (
    /^\s*DROP\b/i.test(stmt) || /^\s*ALTER\s+TABLE\b[\s\S]*\bDROP\b/i.test(stmt)
  );
}

function isIdempotentError(err: unknown, stmt: string): boolean {
  const e = err as { code?: string; message?: string };
  const code = e.code ?? "";
  const msg = (e.message ?? "").toLowerCase();

  if (ALREADY_EXISTS_CODES.has(code)) return true;
  if (
    msg.includes("already exists") ||
    msg.includes("duplicate key") ||
    msg.includes("multiple primary keys")
  ) {
    return true;
  }

  // Only ignore missing objects when dropping something that might not exist yet.
  if (MISSING_OBJECT_CODES.has(code) && isDropLike(stmt)) return true;
  if (
    isDropLike(stmt) &&
    (msg.includes("does not exist") || msg.includes("undefined"))
  ) {
    return true;
  }

  return false;
}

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

/**
 * True when production is still on a v2-ish base (or partial adopt) and is
 * missing the v3 home_page graph that later ALTERs assume.
 */
async function v3BaseComplete(client: PoolClient): Promise<boolean> {
  for (const table of V3_BASE_TABLES) {
    if (!(await tableExists(client, table))) return false;
  }
  return true;
}

async function runBlockIdempotent(
  client: PoolClient,
  block: string,
  migrationName: string,
  warnings: string[],
): Promise<{ ok: number; ignored: number }> {
  let ok = 0;
  let ignored = 0;
  for (const stmt of splitSqlStatements(block)) {
    try {
      await client.query(stmt);
      ok += 1;
    } catch (err) {
      if (isIdempotentError(err, stmt)) {
        ignored += 1;
        const e = err as { code?: string; message?: string };
        warnings.push(
          `${migrationName}: ignored ${e.code ?? "?"} — ${(e.message ?? "").slice(0, 140)}`,
        );
        continue;
      }
      throw err;
    }
  }
  return { ok, ignored };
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
  await client.query(
    `INSERT INTO payload_migrations (name, batch)
     VALUES ($1, 1)
     ON CONFLICT (name) DO NOTHING`,
    [name],
  );
}

/**
 * Bridge path for v2 prod → v3 app:
 * always *execute* initial SQL idempotently if the v3 base is incomplete,
 * even when a previous "adopt" already stamped the ledger.
 */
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
    ssl: { rejectUnauthorized: false },
  });

  const applied: string[] = [];
  const skipped: string[] = [];
  const bridged: string[] = [];
  const droppedOnBootstrap: string[] = [];
  const warnings: string[] = [];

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

    try {
      for (const name of CANONICAL_MIGRATIONS) {
        const recorded = await migrationRecorded(client, name);
        const isInitial = name === "20260804_085417_initial";
        const baseOk = isInitial ? await v3BaseComplete(client) : true;

        // Fully applied and schema complete → skip.
        if (recorded && (!isInitial || baseOk)) {
          skipped.push(name);
          continue;
        }

        // False adopt / incomplete v3 base: re-run initial SQL without reinventing the chain.
        const mustBridgeInitial = isInitial && (!recorded || !baseOk);

        if (mustBridgeInitial) {
          warnings.push(
            recorded
              ? `${name}: ledger said applied but v3 base incomplete — replaying SQL (idempotent bridge)`
              : `${name}: applying with idempotent CREATE against existing v2 objects`,
          );
        }

        const blocks = await loadMigrationSql(migrationsDir, name);

        await client.query("BEGIN");
        try {
          let totalIgnored = 0;
          for (const block of blocks) {
            const r = await runBlockIdempotent(client, block, name, warnings);
            totalIgnored += r.ignored;
          }

          if (isInitial && !(await v3BaseComplete(client))) {
            throw new Error(
              `${name}: still missing v3 base tables after idempotent apply ` +
                `(need ${V3_BASE_TABLES.join(", ")}). Manual DB inspection required.`,
            );
          }

          await recordMigration(client, name);
          await client.query("COMMIT");

          if (mustBridgeInitial && recorded) {
            bridged.push(name);
          } else {
            applied.push(name);
          }
          if (totalIgnored > 0) {
            warnings.push(
              `${name}: ${totalIgnored} statement(s) ignored as already-present`,
            );
          }
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        }
      }
    } finally {
      client.release();
    }

    return NextResponse.json({
      ok: true,
      mode: "canonical-v3-bridge",
      applied,
      bridged,
      skipped,
      droppedOnBootstrap,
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
        warnings: warnings.slice(0, 40),
      },
      { status: 500 },
    );
  } finally {
    await pool.end();
  }
}
