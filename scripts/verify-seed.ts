/**
 * Runs the post-deploy seed endpoint against a migrated database, the same way
 * the deploy workflow does. Seed failure fails the deploy, so it belongs in the
 * pre-merge checks.
 *
 *   TEST_DATABASE_URI=postgres://... npx tsx scripts/verify-seed.ts
 */
const uri = process.env.TEST_DATABASE_URI;
if (!uri) {
  console.error("TEST_DATABASE_URI is required");
  process.exit(1);
}

async function main() {
  process.env.DATABASE_URI = uri;
  process.env.MIGRATE_SECRET = "audit-secret";
  process.env.PAYLOAD_SECRET ??= "audit-secret-audit-secret";
  process.env.PAYLOAD_DB_PUSH = "false";

  const { POST } = await import("../src/app/api/seed/route");
  const call = async () => {
    const res = await POST(
      new Request("http://localhost/api/seed", {
        method: "POST",
        headers: {
          authorization: "Bearer audit-secret",
          "content-type": "application/json",
        },
        body: JSON.stringify({ mode: "fill-missing" }),
      }),
    );
    return { status: res.status, body: (await res.json()) as any };
  };

  const first = await call();
  console.log(`first seed:  HTTP ${first.status} ok=${first.body.ok}`);
  console.log(`  ${JSON.stringify(first.body).slice(0, 400)}`);

  const second = await call();
  console.log(`second seed: HTTP ${second.status} ok=${second.body.ok}`);
  console.log(`  ${JSON.stringify(second.body).slice(0, 400)}`);

  if (!first.body.ok || !second.body.ok) {
    console.error("\nSEED FAILED");
    process.exit(1);
  }
  console.log("\nSEED OK (and repeatable)");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
