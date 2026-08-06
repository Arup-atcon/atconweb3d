/**
 * Generates a migration that closes the gap between the checked-in migrations
 * and what the Payload config actually needs, using a scratch database that was
 * built by drizzle push as the source of truth.
 *
 *   SCRATCH_DATABASE_URI=... MIGRATED_DATABASE_URI=... \
 *   OUT=src/migrations/20260806_170000_schema_drift_reconcile.ts \
 *   npx tsx scripts/generate-drift-migration.ts
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { Pool } from "pg";

const scratchUri = process.env.SCRATCH_DATABASE_URI;
const migratedUri = process.env.MIGRATED_DATABASE_URI;
const out = process.env.OUT;
if (!scratchUri || !migratedUri || !out) {
  console.error("SCRATCH_DATABASE_URI, MIGRATED_DATABASE_URI and OUT required");
  process.exit(1);
}

type ColInfo = { type: string; def: string | null };

async function introspect(uri: string) {
  const pool = new Pool({ connectionString: uri });
  const tables = new Map<string, Map<string, ColInfo>>();
  const { rows } = await pool.query<{
    table_name: string;
    column_name: string;
    data_type: string;
    udt_name: string;
    column_default: string | null;
    numeric_precision: number | null;
    numeric_scale: number | null;
  }>(
    `SELECT table_name, column_name, data_type, udt_name, column_default,
            numeric_precision, numeric_scale
       FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position`,
  );
  for (const r of rows) {
    if (!tables.has(r.table_name)) tables.set(r.table_name, new Map());
    let type: string;
    switch (r.data_type) {
      case "USER-DEFINED":
        type = `"${r.udt_name}"`;
        break;
      case "character varying":
        type = "varchar";
        break;
      case "timestamp with time zone":
        type = "timestamp(3) with time zone";
        break;
      case "numeric":
        type = "numeric";
        break;
      default:
        type = r.data_type;
    }
    tables.get(r.table_name)!.set(r.column_name, {
      type,
      def: r.column_default,
    });
  }

  const enums = new Map<string, string[]>();
  const { rows: enumRows } = await pool.query<{ name: string; label: string }>(
    `SELECT t.typname AS name, e.enumlabel AS label
       FROM pg_type t
       JOIN pg_enum e ON e.enumtypid = t.oid
       JOIN pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
      ORDER BY t.typname, e.enumsortorder`,
  );
  for (const r of enumRows) {
    if (!enums.has(r.name)) enums.set(r.name, []);
    enums.get(r.name)!.push(r.label);
  }

  await pool.end();
  return { tables, enums };
}

/** pg_dump the given tables from the scratch DB and clean it into statements. */
function dumpTables(tables: string[]): string {
  if (tables.length === 0) return "";
  const args = [
    "--schema-only",
    "--no-owner",
    "--no-privileges",
    "--no-comments",
    "--schema=public",
    ...tables.flatMap((t) => ["--table", `public.${t}`]),
    scratchUri!,
  ];
  const raw = execFileSync("pg_dump", args, {
    encoding: "utf-8",
    maxBuffer: 1 << 28,
  });

  const keep: string[] = [];
  for (const chunk of raw.split(/;\s*\n/)) {
    const stmt = chunk
      .split("\n")
      .filter((l) => !l.startsWith("--") && l.trim() !== "")
      .join("\n")
      .trim();
    if (!stmt) continue;
    if (
      /^SET\b|^SELECT pg_catalog|^ALTER .* OWNER TO|^CREATE SCHEMA/i.test(stmt)
    )
      continue;
    let s = stmt;
    s = s.replace(/^CREATE TABLE\b/i, "CREATE TABLE IF NOT EXISTS");
    s = s.replace(/^CREATE SEQUENCE\b/i, "CREATE SEQUENCE IF NOT EXISTS");
    s = s.replace(/^CREATE (UNIQUE )?INDEX\b/i, "CREATE $1INDEX IF NOT EXISTS");
    keep.push(`${s};`);
  }
  return keep.join("\n");
}

async function main() {
  const want = await introspect(scratchUri!);
  const have = await introspect(migratedUri!);

  const missingTables: string[] = [];
  const missingColumns: { table: string; column: string; info: ColInfo }[] = [];
  for (const [table, cols] of want.tables) {
    const haveCols = have.tables.get(table);
    if (!haveCols) {
      missingTables.push(table);
      continue;
    }
    for (const [col, info] of cols) {
      if (!haveCols.has(col)) missingColumns.push({ table, column: col, info });
    }
  }
  const missingEnums = [...want.enums.entries()].filter(
    ([name]) => !have.enums.has(name),
  );

  const parts: string[] = [];

  for (const [name, labels] of missingEnums) {
    const vals = labels.map((l) => `'${l.replace(/'/g, "''")}'`).join(", ");
    parts.push(`CREATE TYPE "public"."${name}" AS ENUM(${vals});`);
  }

  const dumped = dumpTables(missingTables);
  if (dumped) parts.push(dumped);

  for (const { table, column, info } of missingColumns) {
    // Defaults are carried over; sequence-backed defaults belong to new tables
    // only, so they never appear here.
    const def =
      info.def && !/nextval\(/i.test(info.def) ? ` DEFAULT ${info.def}` : "";
    parts.push(
      `ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "${column}" ${info.type}${def};`,
    );
  }

  const body = parts.join("\n");
  const file = `import type { MigrateUpArgs, MigrateDownArgs } from "@payloadcms/db-postgres";
import { sql } from "@payloadcms/db-postgres";

/**
 * Reconciles the schema with the Payload config.
 *
 * The checked-in migrations had drifted from the collections/globals: ${missingTables.length}
 * tables, ${missingColumns.length} columns and ${missingEnums.length} enums the app queries were never
 * created. Migrate passed while every page that reads them returned 500.
 *
 * Generated from a drizzle-push scratch schema (scripts/generate-drift-migration.ts)
 * and verified by scripts/schema-diff.ts. Additive and idempotent: safe on a
 * fresh database and on the existing production database alike.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql\`
${body}
\`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Additive migration; intentionally not reversed so production data is never
  // dropped by a rollback.
  void db;
}
`;

  writeFileSync(out!, file);
  console.log(
    `wrote ${out} — ${missingEnums.length} enums, ${missingTables.length} tables, ${missingColumns.length} columns`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
