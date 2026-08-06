/**
 * Seeds the Privacy Policy global with the exact content extracted from the
 * original Framer /privacy-policy page, so the new Next.js route renders
 * identically out of the box. Content stays fully editable in the CMS.
 *
 *   npx tsx --env-file=.env.local scripts/seed-privacy.ts
 *
 * Idempotent — updateGlobal replaces the content in place.
 * Also invoked at the end of scripts/seed.ts.
 */
import { getPayload } from "payload";
import config from "../src/payload.config";
import { seedPrivacyPolicy } from "./seed-privacy-lib";

async function run() {
  const payload = await getPayload({ config });
  await seedPrivacyPolicy(payload);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
