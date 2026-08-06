/**
 * Runs the migrate handler against an EMPTY database — the "new environment"
 * path. Proves the checked-in migrations stand on their own, independent of the
 * v2 → v3 bridge.
 *
 *   TEST_DATABASE_URI=postgres://... npx tsx scripts/verify-migrate-fresh.ts
 */
const uri = process.env.TEST_DATABASE_URI;
if (!uri) {
  console.error("TEST_DATABASE_URI is required");
  process.exit(1);
}

async function main() {
  process.env.DATABASE_URI = uri;
  process.env.MIGRATE_SECRET = "audit-secret";

  const { POST } = await import("../src/app/api/migrate/route");
  const res = await POST(
    new Request("http://localhost/api/migrate", {
      method: "POST",
      headers: { authorization: "Bearer audit-secret" },
    }),
  );
  const body = (await res.json()) as any;

  console.log(`HTTP ${res.status} ok=${body.ok}`);
  console.log(`applied=${JSON.stringify(body.applied)}`);
  if (body.error) console.error(`error: ${body.error}`);
  for (const [k, v] of Object.entries(body.stats ?? {})) {
    console.log(`   ${k}: ${JSON.stringify(v)}`);
  }
  process.exit(body.ok ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
