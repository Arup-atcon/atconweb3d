/**
 * Reads every collection and global through Payload's own data layer against a
 * migrated database. Catches any column the app expects but the schema lacks —
 * the failure class that shows up as a 500 on the live site, not in migrate.
 *
 *   TEST_DATABASE_URI=postgres://... npx tsx scripts/verify-payload-read.ts
 */
import { getPayload } from "payload";

/** Payload wraps driver errors; the useful bit is the nested cause. */
function rootCause(err: unknown): string {
  let e: any = err;
  const seen = new Set<unknown>();
  let last = "";
  while (e && typeof e === "object" && !seen.has(e)) {
    seen.add(e);
    if (
      typeof e.message === "string" &&
      !e.message.startsWith("Failed query")
    ) {
      last = e.message.split("\n")[0];
    }
    if (e.code && typeof e.code === "string" && e.code.length <= 6) {
      last = `${e.code} ${last}`;
    }
    e = e.cause;
  }
  return last || (err as Error).message.split("\n")[0].slice(0, 160);
}

const uri = process.env.TEST_DATABASE_URI;
if (!uri) {
  console.error("TEST_DATABASE_URI is required");
  process.exit(1);
}
process.env.DATABASE_URI = uri;
process.env.PAYLOAD_SECRET ??= "audit-secret-audit-secret";
process.env.PAYLOAD_DB_PUSH = "false";

async function main() {
  const { default: config } = await import("../src/payload.config");
  const payload = await getPayload({ config });

  const failures: string[] = [];

  const collections = payload.config.collections.map((c) => c.slug);
  console.log(`── collections (${collections.length}) ──`);
  for (const slug of collections) {
    try {
      const res = await payload.find({
        collection: slug as never,
        limit: 1,
        depth: 1,
        overrideAccess: true,
      });
      console.log(`   ${slug}: ok (${res.totalDocs} docs)`);
    } catch (err) {
      const msg = rootCause(err);
      console.error(`   ${slug}: FAIL ${msg}`);
      failures.push(`collection ${slug}: ${msg}`);
    }
  }

  const globals = payload.config.globals.map((g) => g.slug);
  console.log(`── globals (${globals.length}) ──`);
  for (const slug of globals) {
    try {
      await payload.findGlobal({
        slug: slug as never,
        depth: 1,
        overrideAccess: true,
      });
      console.log(`   ${slug}: ok`);
    } catch (err) {
      const msg = rootCause(err);
      console.error(`   ${slug}: FAIL ${msg}`);
      failures.push(`global ${slug}: ${msg}`);
    }
  }

  console.log("");
  if (failures.length) {
    console.error(`PAYLOAD READ FAILURES (${failures.length}):`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("ALL PAYLOAD READS PASSED");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
