/**
 * Verification harness for the v2 → v3 migrate bridge.
 *
 * Rebuilds a production-like database locally:
 *   1. applies the 28 legacy (v2) migrations taken from git history
 *   2. records them in payload_migrations exactly like prod
 *   3. inserts sample lead/application rows (data-loss check)
 *   4. inserts the false "adopt" row for the v3 initial (what prod has now)
 * then calls the REAL POST handler from src/app/api/migrate/route.ts and
 * asserts the bridge completes, creates the v3 base, and keeps the data.
 *
 *   TEST_DATABASE_URI=postgres://... npx tsx scripts/verify-migrate-bridge.ts
 */
import { execFileSync } from "node:child_process";
import { Pool } from "pg";

import {
  extractSqlBlocks,
  isIdempotentError,
  splitSqlStatements,
} from "../src/lib/migrate-sql";

const LEGACY_REF = "a158527"; // last main commit before the v3 ship
const V3_BASE_TABLES = [
  "home_page",
  "home_page_problems_items",
  "home_page_services_cards",
  "home_page_impact_stats",
  "career_page",
  "contact_page",
  "insights_page",
  "privacy_policy",
];

const uri = process.env.TEST_DATABASE_URI;
if (!uri) {
  console.error("TEST_DATABASE_URI is required");
  process.exit(1);
}

function git(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf-8", maxBuffer: 1 << 28 });
}

function legacyMigrationNames(): string[] {
  return git([
    "ls-tree",
    "-r",
    LEGACY_REF,
    "--name-only",
    "--",
    "src/migrations",
  ])
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.endsWith(".ts") && !l.endsWith("index.ts"))
    .map((l) => l.replace("src/migrations/", "").replace(/\.ts$/, ""))
    .sort();
}

function legacyUpSql(name: string): string[] {
  const content = git(["show", `${LEGACY_REF}:src/migrations/${name}.ts`]);
  const m = content.match(
    /export async function up[\s\S]*?\{([\s\S]*?)\n\}\s*(?:\n|export async function down|$)/,
  );
  if (!m) return [];
  return extractSqlBlocks(m[1]);
}

async function applyAutocommit(
  pool: Pool,
  blocks: string[],
  label: string,
): Promise<{ ok: number; ignored: number; failed: number }> {
  let ok = 0;
  let ignored = 0;
  let failed = 0;
  for (const block of blocks) {
    for (const stmt of splitSqlStatements(block)) {
      try {
        await pool.query(stmt);
        ok += 1;
      } catch (err) {
        if (isIdempotentError(err, stmt)) {
          ignored += 1;
          continue;
        }
        failed += 1;
        const e = err as { code?: string; message?: string };
        console.warn(
          `  [${label}] ${e.code}: ${(e.message ?? "").slice(0, 100)}`,
        );
      }
    }
  }
  return { ok, ignored, failed };
}

type Col = {
  column_name: string;
  is_nullable: string;
  data_type: string;
  column_default: string | null;
};

async function columnsOf(pool: Pool, table: string): Promise<Col[]> {
  const { rows } = await pool.query<Col>(
    `SELECT column_name, is_nullable, data_type, column_default
       FROM information_schema.columns
      WHERE table_schema='public' AND table_name=$1`,
    [table],
  );
  return rows;
}

function sampleValue(col: Col): unknown {
  const t = col.data_type;
  if (t.includes("timestamp") || t.includes("date")) return new Date();
  if (t === "boolean") return false;
  if (
    t.includes("int") ||
    t === "numeric" ||
    t === "real" ||
    t === "double precision"
  )
    return 1;
  if (t === "jsonb" || t === "json") return JSON.stringify({});
  if (col.column_name.includes("email")) return "audit@example.com";
  return "Audit Row";
}

/** Insert one row filling every NOT NULL column that has no default. */
async function insertProbeRow(pool: Pool, table: string): Promise<void> {
  const cols = await columnsOf(pool, table);
  const needed = cols.filter(
    (c) =>
      c.is_nullable === "NO" &&
      c.column_default === null &&
      c.column_name !== "id",
  );
  if (needed.length === 0) {
    await pool.query(`INSERT INTO "${table}" DEFAULT VALUES`);
    return;
  }
  const names = needed.map((c) => `"${c.column_name}"`).join(", ");
  const placeholders = needed.map((_, i) => `$${i + 1}`).join(", ");
  await pool.query(
    `INSERT INTO "${table}" (${names}) VALUES (${placeholders})`,
    needed.map(sampleValue),
  );
}

async function tableExists(pool: Pool, table: string): Promise<boolean> {
  const { rows } = await pool.query<{ exists: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM information_schema.tables
       WHERE table_schema='public' AND table_name=$1) AS exists`,
    [table],
  );
  return Boolean(rows[0]?.exists);
}

async function main() {
  const pool = new Pool({ connectionString: uri });

  console.log("── stage 1: rebuild v2 production schema from git history ──");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payload_migrations (
      id serial PRIMARY KEY,
      name varchar UNIQUE NOT NULL,
      batch integer,
      created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
      updated_at timestamp(3) with time zone DEFAULT now() NOT NULL
    )
  `);

  const legacy = legacyMigrationNames();
  console.log(`   legacy migrations: ${legacy.length}`);
  let legacyFailed = 0;
  for (const name of legacy) {
    const blocks = legacyUpSql(name);
    const r = await applyAutocommit(pool, blocks, name);
    legacyFailed += r.failed;
    await pool.query(
      `INSERT INTO payload_migrations (name, batch) VALUES ($1, 1)
       ON CONFLICT (name) DO NOTHING`,
      [name],
    );
  }
  console.log(`   applied with ${legacyFailed} non-idempotent error(s)`);

  console.log("── stage 2: seed sample production data ──");
  const LEAD_TABLES = [
    "career_applications",
    "form_submissions",
    "newsletter_subscriptions",
    "solution_inquiries",
    "insights",
    "jobs",
  ];
  const dataChecks: { table: string; count: number }[] = [];
  for (const table of LEAD_TABLES) {
    if (!(await tableExists(pool, table))) {
      console.log(`   (skip ${table}: not in v2 schema)`);
      continue;
    }
    await insertProbeRow(pool, table);
    const { rows } = await pool.query<{ c: string }>(
      `SELECT COUNT(*)::text AS c FROM "${table}"`,
    );
    dataChecks.push({ table, count: Number(rows[0].c) });
    console.log(`   ${table}: ${rows[0].c} row(s) before migrate`);
  }

  console.log("── stage 3: simulate the false adopt already in prod ──");
  await pool.query(
    `INSERT INTO payload_migrations (name, batch) VALUES ($1, 1)
     ON CONFLICT (name) DO NOTHING`,
    ["20260804_085417_initial"],
  );
  const missingBefore: string[] = [];
  for (const t of V3_BASE_TABLES) {
    if (!(await tableExists(pool, t))) missingBefore.push(t);
  }
  console.log(
    `   v3 base tables missing before bridge: ${missingBefore.length ? missingBefore.join(", ") : "none"}`,
  );

  await pool.end();

  console.log("── stage 4: run the REAL /api/migrate handler ──");
  process.env.DATABASE_URI = uri;
  process.env.MIGRATE_SECRET = "audit-secret";
  delete process.env.ALLOW_MIGRATE_BOOTSTRAP;

  const { POST } = await import("../src/app/api/migrate/route");

  const call = async () => {
    const res = await POST(
      new Request("http://localhost/api/migrate", {
        method: "POST",
        headers: { authorization: "Bearer audit-secret" },
      }),
    );
    return { status: res.status, body: (await res.json()) as any };
  };

  const first = await call();
  console.log(`   HTTP ${first.status}`);
  console.log(
    `   applied=${JSON.stringify(first.body.applied)} bridged=${JSON.stringify(
      first.body.bridged,
    )} skipped=${JSON.stringify(first.body.skipped)}`,
  );
  if (first.body.stats) {
    for (const [k, v] of Object.entries(first.body.stats)) {
      console.log(`   ${k}: ${JSON.stringify(v)}`);
    }
  }
  if (!first.body.ok) {
    console.error(`   ERROR: ${first.body.error} (${first.body.code})`);
  }

  console.log("── stage 5: run again (idempotency) ──");
  const second = await call();
  console.log(
    `   HTTP ${second.status} skipped=${JSON.stringify(second.body.skipped)}`,
  );

  let lockFailure: string | null = null;
  console.log("── stage 6: advisory lock blocks a concurrent run ──");
  {
    const holder = new Pool({ connectionString: uri });
    const held = await holder.connect();
    await held.query("SELECT pg_advisory_lock($1)", [872_041_193]);
    const blocked = await call();
    await held.query("SELECT pg_advisory_unlock($1)", [872_041_193]);
    held.release();
    await holder.end();
    console.log(
      `   while lock held: HTTP ${blocked.status} running=${blocked.body.running}`,
    );
    if (blocked.status !== 409) {
      lockFailure = `concurrent migrate should return 409, got ${blocked.status}`;
    }
  }

  console.log("── stage 7: assertions ──");
  const verify = new Pool({ connectionString: uri });
  const failures: string[] = [];
  if (lockFailure) failures.push(lockFailure);

  if (first.status !== 200 || first.body.ok !== true) {
    failures.push(`first migrate not ok (HTTP ${first.status})`);
  }
  if (second.status !== 200 || second.body.ok !== true) {
    failures.push(`second migrate not ok (HTTP ${second.status})`);
  }
  const expectedMigrations = (
    await import("../src/migrations/index")
  ).migrations.map((m) => m.name);
  if (second.body.skipped?.length !== expectedMigrations.length) {
    failures.push(
      `second run should skip all ${expectedMigrations.length}, got ${JSON.stringify(second.body.skipped)}`,
    );
  }

  const stillMissing: string[] = [];
  for (const t of V3_BASE_TABLES) {
    if (!(await tableExists(verify, t))) stillMissing.push(t);
  }
  if (stillMissing.length) {
    failures.push(
      `v3 base tables missing after bridge: ${stillMissing.join(", ")}`,
    );
  }

  for (const check of dataChecks) {
    const { rows } = await verify.query<{ c: string }>(
      `SELECT COUNT(*)::text AS c FROM "${check.table}"`,
    );
    const after = Number(rows[0].c);
    console.log(`   ${check.table}: ${check.count} → ${after}`);
    if (after < check.count) {
      failures.push(`${check.table} lost rows (${check.count} → ${after})`);
    }
  }

  const { rows: ledger } = await verify.query<{ name: string }>(
    `SELECT name FROM payload_migrations ORDER BY name`,
  );
  for (const c of expectedMigrations) {
    if (!ledger.some((r) => r.name === c)) failures.push(`ledger missing ${c}`);
  }
  console.log(`   ledger rows: ${ledger.length}`);

  // Writes must still work after the bridge (forms / applications / leads).
  for (const check of dataChecks) {
    try {
      await insertProbeRow(verify, check.table);
      console.log(`   post-migrate insert into ${check.table}: OK`);
    } catch (err) {
      failures.push(
        `post-migrate insert into ${check.table} failed: ${(err as Error).message}`,
      );
    }
  }

  // Sanity: a table the site reads must be queryable with expected columns.
  try {
    await verify.query(`SELECT "id", "_status" FROM "home_page" LIMIT 1`);
    await verify.query(`SELECT "id", "slug", "title" FROM "insights" LIMIT 1`);
    console.log("   sample selects on home_page + insights: OK");
  } catch (err) {
    failures.push(`sample select failed: ${(err as Error).message}`);
  }

  await verify.end();

  console.log("");
  if (failures.length) {
    console.error("FAILURES:");
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("ALL CHECKS PASSED");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
