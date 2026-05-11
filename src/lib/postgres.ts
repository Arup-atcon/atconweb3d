import { Pool } from "pg";

let cachedPool: Pool | null = null;

export function postgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URI);
}

export function getPg(): Pool {
  if (cachedPool) return cachedPool;
  cachedPool = new Pool({
    connectionString: process.env.DATABASE_URI!,
    ssl: { rejectUnauthorized: false },
    max: 5,
  });
  return cachedPool;
}

export async function sha256(value: string): Promise<string> {
  const { createHash } = await import("crypto");
  return createHash("sha256").update(value).digest("hex");
}
