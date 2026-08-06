import { NextResponse } from "next/server";
import { readFile, readdir } from "fs/promises";
import path from "path";
import { Pool, type PoolClient } from "pg";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const MIGRATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS payload_migrations (
    id serial PRIMARY KEY,
    name varchar UNIQUE NOT NULL,
    batch integer,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL
  )
`;

/** Body of `export async function up(...) { ... }`. */
const UP_FUNCTION_REGEX =
  /export async function up[\s\S]*?\{([\s\S]*?)\n\}\s*(?:\n|export async function down|$)/;

/**
 * Postgres errors that mean “object already there” — expected when applying a
 * regenerated v3 initial migration against a live v2 production schema that
 * already has the same enums/tables/columns.
 */
const IDEMPOTENT_CODES = new Set([
  "42710", // duplicate_object (type, constraint, …)
  "42P07", // duplicate_table
  "42701", // duplicate_column
  "42723", // duplicate_function
  "42P16", // invalid_table_definition sometimes used for existing membership
  "23505", // unique_violation (e.g. re-insert seed row) — rare in DDL
]);

/**
 * Extract raw SQL from every `db.execute(sql\`...\`)` and
 * `db.execute(sql.raw(\`...\`))` call in the up() function.
 */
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

/**
 * Split a SQL template block into single statements so one already-exists
 * CREATE TYPE cannot abort a whole multi-hundred-line migration block.
 *
 * Dollar-quoted bodies (`$$…$$` / `$tag$…$tag$`) are preserved as one unit.
 */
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

    // Start of dollar quote: $tag$ or $$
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

function isIdempotentError(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  if (e.code && IDEMPOTENT_CODES.has(e.code)) return true;
  const msg = (e.message ?? "").toLowerCase();
  return (
    msg.includes("already exists") ||
    msg.includes("duplicate key") ||
    // Postgres when ADD CONSTRAINT name collides
    msg.includes("multiple primary keys")
  );
}

async function runBlockIdempotent(
  client: PoolClient,
  block: string,
  migrationName: string,
  warnings: string[],
): Promise<void> {
  const statements = splitSqlStatements(block);
  for (const stmt of statements) {
    try {
      await client.query(stmt);
    } catch (err) {
      if (isIdempotentError(err)) {
        const e = err as { code?: string; message?: string };
        warnings.push(
          `${migrationName}: ignored already-exists (${e.code ?? "?"}): ${(
            e.message ?? ""
          ).slice(0, 160)}`,
        );
        continue;
      }
      throw err;
    }
  }
}

/**
 * Production upgrade: payload_migrations may list only legacy (v2) names while
 * the deploy ships a regenerated v3 `*_initial`. Enums/tables already exist —
 * mark the new initial applied without replaying destructive DDL when the
 * live schema is clearly present.
 */
async function shouldAdoptInitialMigration(
  client: PoolClient,
  name: string,
): Promise<boolean> {
  if (!/_initial$/i.test(name)) return false;

  const { rows } = await client.query<{ ok: boolean }>(`
    SELECT (
      EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'insights'
      )
      AND EXISTS (
        SELECT 1 FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = 'public'
          AND t.typname = 'enum_insights_blocks_heading_level'
      )
      AND EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'users'
      )
    ) AS ok
  `);
  return Boolean(rows[0]?.ok);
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
    ssl: { rejectUnauthorized: false },
  });

  const applied: string[] = [];
  const skipped: string[] = [];
  const adopted: string[] = [];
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
              "This protects production data. Set ALLOW_MIGRATE_BOOTSTRAP=true only for a disposable empty DB, " +
              "or restore the correct payload_migrations history first.",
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
      } else if (!hasContentTables) {
        warnings.push(
          "Empty database with no content tables — applying migrations without wipe.",
        );
      }
    }

    const migrationsDir = path.join(process.cwd(), "src/migrations");
    const files = (await readdir(migrationsDir))
      .filter((f) => f.endsWith(".ts") && f !== "index.ts")
      .sort();

    for (const file of files) {
      const name = file.replace(/\.ts$/, "");
      const { rows } = await pool.query(
        "SELECT 1 FROM payload_migrations WHERE name = $1",
        [name],
      );
      if (rows.length > 0) {
        skipped.push(name);
        continue;
      }

      const client = await pool.connect();
      try {
        // Adopt regenerated initial onto an already-populated production schema.
        if (await shouldAdoptInitialMigration(client, name)) {
          await client.query("BEGIN");
          await client.query(
            "INSERT INTO payload_migrations (name, batch) VALUES ($1, 1)",
            [name],
          );
          await client.query("COMMIT");
          adopted.push(name);
          warnings.push(
            `${name}: adopted (schema already present from prior deploy) — skipped CREATE of existing objects`,
          );
          continue;
        }

        const content = await readFile(path.join(migrationsDir, file), "utf-8");
        const fnMatch = content.match(UP_FUNCTION_REGEX);
        if (!fnMatch) {
          return NextResponse.json(
            {
              error: `Could not locate up() function in ${file}`,
              applied,
              skipped,
              adopted,
              droppedOnBootstrap,
              warnings,
            },
            { status: 500 },
          );
        }

        const sqlBlocks = extractSqlBlocks(fnMatch[1]);
        const interpolated = sqlBlocks.find((b) => /\$\{/.test(b));
        if (interpolated) {
          return NextResponse.json(
            {
              error: `Migration ${file} contains a template-literal interpolation \${...} inside sql\`...\`. The custom migrate route only supports literal SQL.`,
              applied,
              skipped,
              adopted,
              droppedOnBootstrap,
              warnings,
            },
            { status: 500 },
          );
        }
        if (sqlBlocks.length === 0) {
          return NextResponse.json(
            {
              error: `No db.execute(sql\`...\`) / db.execute(sql.raw(\`...\`)) blocks found in ${file}`,
              applied,
              skipped,
              adopted,
              droppedOnBootstrap,
              warnings,
            },
            { status: 500 },
          );
        }

        await client.query("BEGIN");
        for (const block of sqlBlocks) {
          await runBlockIdempotent(client, block, name, warnings);
        }
        await client.query(
          "INSERT INTO payload_migrations (name, batch) VALUES ($1, 1)",
          [name],
        );
        await client.query("COMMIT");
        applied.push(name);
      } catch (err) {
        try {
          await client.query("ROLLBACK");
        } catch {
          // connection may already be aborted
        }
        throw err;
      } finally {
        client.release();
      }
    }

    return NextResponse.json({
      ok: true,
      applied,
      skipped,
      adopted,
      droppedOnBootstrap,
      warnings,
    });
  } catch (err) {
    const e = err as Error & { code?: string };
    return NextResponse.json(
      {
        error: e.message,
        code: e.code,
        applied,
        skipped,
        adopted,
        droppedOnBootstrap,
        warnings,
      },
      { status: 500 },
    );
  } finally {
    await pool.end();
  }
}
