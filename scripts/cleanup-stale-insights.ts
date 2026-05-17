import { getPayload } from "payload";
import config from "../src/payload.config";

const STALE_SLUGS = [
  "data-pipelines-for-llms",
  "ai-platform-strategy-2026",
  "ai-cybersecurity-defending",
  "agentic-ecommerce-cart",
];

(async () => {
  const payload = await getPayload({ config });
  for (const slug of STALE_SLUGS) {
    const { docs } = await payload.find({
      collection: "insights",
      where: { slug: { equals: slug } },
      limit: 1,
    });
    const doc = docs[0] as any;
    if (!doc) {
      console.log(`skip   ${slug} (not found)`);
      continue;
    }
    await payload.delete({ collection: "insights", id: doc.id });
    console.log(`deleted ${slug}`);
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
