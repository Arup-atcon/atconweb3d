import { getPayload } from "payload";
import config from "../src/payload.config";

function findTestValues(obj: any, prefix = ""): { path: string; value: string }[] {
  const out: { path: string; value: string }[] = [];
  if (!obj || typeof obj !== "object") return out;
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string" && /\[TEST/i.test(v)) {
      out.push({ path: p, value: v });
    } else if (v && typeof v === "object") {
      out.push(...findTestValues(v, p));
    }
  }
  return out;
}

(async () => {
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site-settings", depth: 0 });
  console.log("=== site-settings [TEST] values ===");
  for (const { path, value } of findTestValues(site)) {
    console.log(`  ${path} = ${JSON.stringify(value)}`);
  }
  const { docs: jobs } = await payload.find({ collection: "jobs", limit: 200, depth: 0 });
  console.log("\n=== jobs [TEST] values ===");
  for (const j of jobs as any[]) {
    for (const { path, value } of findTestValues(j)) {
      console.log(`  job#${j.id}.${path} = ${JSON.stringify(value)}`);
    }
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
