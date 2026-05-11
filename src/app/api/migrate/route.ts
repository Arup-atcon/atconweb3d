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

  try {
    await pool.query(MIGRATIONS_TABLE);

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
          { error: `Could not extract SQL from ${file}`, applied, skipped },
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

    return NextResponse.json({ applied, skipped });
  } catch (err) {
    const e = err as Error & { code?: string };
    return NextResponse.json(
      { error: e.message, code: e.code, applied, skipped },
      { status: 500 },
    );
  } finally {
    await pool.end();
  }
}
