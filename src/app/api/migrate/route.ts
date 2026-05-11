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

const UP_REGEX = /export async function up[\s\S]*?await db\.execute\(sql`([\s\S]*?)`\)/;

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  const expected = `Bearer ${process.env.MIGRATE_SECRET ?? ""}`;
  if (!process.env.MIGRATE_SECRET || auth !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!process.env.DATABASE_URI) {
    return NextResponse.json({ error: "DATABASE_URI not set" }, { status: 500 });
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URI,
    ssl: { rejectUnauthorized: false },
  });

  const applied: string[] = [];
  const skipped: string[] = [];
  const droppedOnBootstrap: string[] = [];

  try {
    await pool.query(MIGRATIONS_TABLE);

    // Bootstrap cleanup: if no migrations have ever been applied, drop any
    // pre-existing tables/types so the initial migration can apply cleanly.
    // Safe because the "no migrations applied" state means there is no
    // canonical schema yet — only partial leftovers from earlier push attempts.
    const { rows: countRows } = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM payload_migrations",
    );
    const isBootstrap = countRows[0].count === "0";

    if (isBootstrap) {
      const { rows: leftoverTables } = await pool.query<{ tablename: string }>(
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
      const match = content.match(UP_REGEX);
      if (!match) {
        return NextResponse.json(
          {
            error: `Could not extract SQL from ${file}`,
            applied,
            skipped,
            droppedOnBootstrap,
          },
          { status: 500 },
        );
      }

      const sql = match[1];
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(sql);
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

    return NextResponse.json({ applied, skipped, droppedOnBootstrap });
  } catch (err) {
    const e = err as Error & { code?: string };
    return NextResponse.json(
      {
        error: e.message,
        code: e.code,
        applied,
        skipped,
        droppedOnBootstrap,
      },
      { status: 500 },
    );
  } finally {
    await pool.end();
  }
}
