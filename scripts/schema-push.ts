/**
 * Materialises the schema the Payload config wants into a scratch database via
 * drizzle push. Used to diff config-vs-migrations (see scripts/schema-diff.ts).
 *
 *   SCRATCH_DATABASE_URI=postgres://... npx tsx scripts/schema-push.ts
 */
import { getPayload } from "payload";

const uri = process.env.SCRATCH_DATABASE_URI;
if (!uri) {
  console.error("SCRATCH_DATABASE_URI is required");
  process.exit(1);
}

async function main() {
  process.env.DATABASE_URI = uri;
  process.env.PAYLOAD_SECRET ??= "audit-secret-audit-secret";
  process.env.PAYLOAD_DB_PUSH = "true";

  const { default: config } = await import("../src/payload.config");
  await getPayload({ config });
  console.log("pushed config schema into scratch DB");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
