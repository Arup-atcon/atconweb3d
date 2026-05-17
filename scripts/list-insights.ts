import { getPayload } from "payload";
import config from "../src/payload.config";

(async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "insights",
    limit: 200,
    depth: 0,
    sort: "-date",
  });
  for (const d of docs as any[]) {
    console.log(
      [d.id, d.published ? "PUB" : "DRAFT", d.slug, "|", d.title].join("  "),
    );
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
