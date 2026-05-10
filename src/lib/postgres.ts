import { Pool } from "pg";

let cachedPool: Pool | null = null;

export function postgresConfigured(): boolean {
  return Boolean(
    process.env.PG_HOST &&
      process.env.PG_DATABASE &&
      process.env.PG_USER &&
      process.env.PG_PASSWORD,
  );
}

export function getPg(): Pool {
  if (cachedPool) return cachedPool;
  cachedPool = new Pool({
    host: process.env.PG_HOST!,
    port: Number(process.env.PG_PORT ?? 5432),
    database: process.env.PG_DATABASE!,
    user: process.env.PG_USER!,
    password: process.env.PG_PASSWORD!,
    ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: false } : false,
    max: 5,
  });
  return cachedPool;
}

export async function sha256(value: string): Promise<string> {
  const { createHash } = await import("crypto");
  return createHash("sha256").update(value).digest("hex");
}
