/**
 * Resets every CMS string field whose value starts with "[TEST" back to an
 * empty string. The Framer-rendered static pages treat empty/null overrides
 * as "use the original baked copy", so this safely restores production text
 * without touching schema or the seeded /insights/ content.
 *
 *   npx tsx scripts/reset-test-cms-values.ts
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

function walkAndReset(node: any): { mutated: boolean; touched: string[] } {
  const touched: string[] = [];
  let mutated = false;

  const visit = (obj: any, path: string) => {
    if (!obj || typeof obj !== "object") return;
    for (const [k, v] of Object.entries(obj)) {
      const p = path ? `${path}.${k}` : k;
      if (typeof v === "string" && /\[TEST/i.test(v)) {
        obj[k] = "";
        mutated = true;
        touched.push(p);
      } else if (v && typeof v === "object" && !Array.isArray(v)) {
        visit(v, p);
      }
    }
  };

  visit(node, "");
  return { mutated, touched };
}

(async () => {
  const payload = await getPayload({ config });
  const site = (await payload.findGlobal({
    slug: "site-settings",
    depth: 0,
  })) as any;

  const { mutated, touched } = walkAndReset(site);

  if (!mutated) {
    console.log("no [TEST] values found");
    process.exit(0);
  }

  await payload.updateGlobal({ slug: "site-settings", data: site });
  console.log(`reset ${touched.length} fields:`);
  for (const p of touched) console.log(`  ${p}`);
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
