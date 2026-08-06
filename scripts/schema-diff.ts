/**
 * Schema drift detector.
 *
 * Materialises the schema the Payload config actually wants (drizzle push into
 * a scratch DB), then compares it with a database built purely from the
 * checked-in migrations. Any difference means "migrate succeeds but the site
 * 500s", so this is also usable as a CI guard.
 *
 *   SCRATCH_DATABASE_URI=... MIGRATED_DATABASE_URI=... npx tsx scripts/schema-diff.ts
 */
import { Pool } from "pg";

const scratchUri = process.env.SCRATCH_DATABASE_URI;
const migratedUri = process.env.MIGRATED_DATABASE_URI;
if (!scratchUri || !migratedUri) {
  console.error("SCRATCH_DATABASE_URI and MIGRATED_DATABASE_URI are required");
  process.exit(1);
}

type Snapshot = {
  tables: Map<string, Map<string, string>>;
  enums: Map<string, string[]>;
};

async function snapshot(uri: string): Promise<Snapshot> {
  const pool = new Pool({ connectionString: uri });
  const tables = new Map<string, Map<string, string>>();
  const { rows: cols } = await pool.query<{
    table_name: string;
    column_name: string;
    data_type: string;
    udt_name: string;
  }>(
    `SELECT table_name, column_name, data_type, udt_name
       FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position`,
  );
  for (const c of cols) {
    if (!tables.has(c.table_name)) tables.set(c.table_name, new Map());
    tables
      .get(c.table_name)!
      .set(
        c.column_name,
        c.data_type === "USER-DEFINED" ? c.udt_name : c.data_type,
      );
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

async function main() {
  const want = await snapshot(scratchUri);
  const have = await snapshot(migratedUri);

  const missingTables: string[] = [];
  const missingColumns: { table: string; column: string; type: string }[] = [];

  for (const [table, cols] of want.tables) {
    const haveCols = have.tables.get(table);
    if (!haveCols) {
      missingTables.push(table);
      continue;
    }
    for (const [col, type] of cols) {
      if (!haveCols.has(col)) missingColumns.push({ table, column: col, type });
    }
  }

  const missingEnums = [...want.enums.keys()].filter((e) => !have.enums.has(e));
  const extraTables = [...have.tables.keys()].filter(
    (t) => !want.tables.has(t) && !t.startsWith("payload_"),
  );

  console.log(`want: ${want.tables.size} tables, ${want.enums.size} enums`);
  console.log(`have: ${have.tables.size} tables, ${have.enums.size} enums`);
  console.log("");
  console.log(`MISSING TABLES (${missingTables.length}):`);
  for (const t of missingTables) console.log(`  ${t}`);
  console.log(`MISSING COLUMNS (${missingColumns.length}):`);
  for (const c of missingColumns)
    console.log(`  ${c.table}.${c.column} :: ${c.type}`);
  console.log(`MISSING ENUMS (${missingEnums.length}):`);
  for (const e of missingEnums) console.log(`  ${e}`);
  console.log(`EXTRA (legacy, harmless) TABLES: ${extraTables.length}`);

  const drift =
    missingTables.length + missingColumns.length + missingEnums.length;
  if (drift > 0) {
    console.error(
      `\nSCHEMA DRIFT: ${drift} object(s) the app needs are absent`,
    );
    process.exit(1);
  }
  console.log("\nNO DRIFT — migrations match the Payload config");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
