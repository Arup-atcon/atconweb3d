/**
 * Re-assigns the coverImage on each seeded insight to a cover file whose
 * actual content matches the article topic. The pre-existing cover files
 * shipped under topic-named filenames but their JPEG content was unrelated
 * (e.g. agentic-ai-healthcare.jpg actually contained a shopping cart).
 *
 *   npx tsx scripts/fix-insight-covers.ts
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";
import { getPayload } from "payload";
import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mediaDir = path.resolve(__dirname, "seed-media");

const COVERS: Record<string, string> = {
  // article slug                         file whose actual content matches
  "agentic-ai-healthcare":      "ai-cybersecurity.jpg",       // healthcare cross
  "agentic-ecommerce":          "agentic-ai-healthcare.jpg",  // shopping cart
  "ai-cybersecurity":           "ai-roi-question.jpg",        // security shield
  "ai-inference-cost":          "ai-inference-cost.jpg",      // hand + coin (fits)
  "ai-roi-question":            "agentic-ecommerce.jpg",      // finance papers
  "foundation-models-risk":     "foundation-models-risk.jpg", // abstract glass (fits)
  "specialized-medical-ai":     "specialized-medical-cover.jpg", // downloaded lab
};

async function uploadMedia(payload: any, filename: string, alt: string): Promise<number> {
  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: filename } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const filePath = path.join(mediaDir, filename);
  const buffer = await fs.readFile(filePath);
  const stat = await fs.stat(filePath);
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimetype =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: { data: buffer, name: filename, size: stat.size, mimetype },
  });
  return doc.id;
}

(async () => {
  const payload = await getPayload({ config });

  const fileIds: Record<string, number> = {};
  for (const [slug, file] of Object.entries(COVERS)) {
    if (!fileIds[file]) {
      fileIds[file] = await uploadMedia(payload, file, slug);
    }
  }

  for (const [slug, file] of Object.entries(COVERS)) {
    const { docs } = await payload.find({
      collection: "insights",
      where: { slug: { equals: slug } },
      limit: 1,
    });
    const doc = docs[0] as any;
    if (!doc) {
      console.log(`skip   ${slug}  (not found)`);
      continue;
    }
    await payload.update({
      collection: "insights",
      id: doc.id,
      data: { coverImage: fileIds[file] },
    });
    console.log(`fixed  ${slug}  ->  ${file}`);
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
