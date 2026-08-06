import { NextResponse } from "next/server";
import { readFile, readdir } from "fs/promises";
import path from "path";
import { Pool } from "pg";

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
  // `sql` not immediately followed by `.raw` (those were handled above)
  for (const m of upBody.matchAll(/db\.execute\(\s*sql`([\s\S]*?)`\s*\)/g)) {
    blocks.push(m[1]);
  }
  return blocks;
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
  const droppedOnBootstrap: string[] = [];
  const warnings: string[] = [];

  try {
    await pool.query(MIGRATIONS_TABLE);

    const { rows: countRows } = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM payload_migrations",
    );
    const isBootstrap = countRows[0].count === "0";

    // Destructive wipe only when ALLOW_MIGRATE_BOOTSTRAP=true.
    // Never drop production content tables just because payload_migrations is empty.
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

      const content = await readFile(path.join(migrationsDir, file), "utf-8");
      const fnMatch = content.match(UP_FUNCTION_REGEX);
      if (!fnMatch) {
        return NextResponse.json(
          {
            error: `Could not locate up() function in ${file}`,
            applied,
            skipped,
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
            droppedOnBootstrap,
            warnings,
          },
          { status: 500 },
        );
      }

      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        for (const block of sqlBlocks) {
          await client.query(block);
        }
        await client.query(
          "INSERT INTO payload_migrations (name, batch) VALUES ($1, 1)",
          [name],
        );
        await client.query("COMMIT");
        applied.push(name);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }

    return NextResponse.json({
      applied,
      skipped,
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
        droppedOnBootstrap,
        warnings,
      },
      { status: 500 },
    );
  } finally {
    await pool.end();
  }
}
