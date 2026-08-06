/**
 * Quick seed: testimonials (6) + insights articles only.
 *   npx tsx --env-file=.env.local scripts/seed-content-fill.ts
 */
import { getPayload } from "payload";
import config from "../src/payload.config";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { seedAllInsights } from "./seed-all-insights";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

async function ensureMedia(payload: any, publicPath: string, alt: string) {
  const name = path.basename(publicPath);
  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: name } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id as number;

  const abs = path.join(publicDir, publicPath.replace(/^\//, ""));
  const buffer = await fs.readFile(abs);
  const stat = await fs.stat(abs);
  const ext = name.split(".").pop()?.toLowerCase() || "jpg";
  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: {
      data: buffer,
      name,
      size: stat.size,
      mimetype: MIME[ext] || "image/jpeg",
    },
  });
  return doc.id as number;
}

const TESTIMONIALS = [
  {
    authorName: "Kith Williams",
    authorTitle: "CEO, Sinquc",
    quote:
      "An incredible journey with a truly professional and dedicated team. Their focus on detail and innovation is unmatched. We are excited to start our next big project very soon.",
    img: "/framerusercontent.com/images/WqtUWXhrIm1dcOOaHfoOgXuHk0.jpg",
  },
  {
    authorName: "Priya Nanda",
    authorTitle: "CTO, Northline Retail",
    quote:
      "They cut through the noise and shipped a data platform our teams actually use daily. No theatre — just clear architecture and relentless follow-through.",
    img: "/framerusercontent.com/images/95rvZOfFpgrApfIO8VFKMAz7W3A.jpg",
  },
  {
    authorName: "Marcus Helvi",
    authorTitle: "Head of Ops, Helix Bank",
    quote:
      "The automation programme paid for itself inside two quarters. What stood out was how carefully they protected customer trust while moving fast.",
    img: "/framerusercontent.com/images/Cw8Vdfho5YTBQvlIeFKOfSFAyJ8.jpg",
  },
  {
    authorName: "Amélie Cousteau",
    authorTitle: "VP Product, Lumina Health",
    quote:
      "Our AI triage agent is calm under pressure because Atcon designed the fail paths first. That mindset is rare — and exactly what healthcare needs.",
    img: "/framerusercontent.com/images/D3n85sSj305tDe8UqXeQRrEV0M.jpg",
  },
  {
    authorName: "James Okoro",
    authorTitle: "Founder, Stackfield Logistics",
    quote:
      "From discovery to production in weeks, not months. The embedded squad worked like another room of our company, not a distant vendor.",
    img: "/framerusercontent.com/images/Tt9Bn9MWCogcT54c6Qh0c8a4Kg.jpg",
  },
  {
    authorName: "Sofie Berg",
    authorTitle: "CISO, Polar Logistics",
    quote:
      "Security reviews were collaborative, not performative. They made our controls stronger without bogging delivery down.",
    img: "/framerusercontent.com/images/Y2uNE1YGLQ4aF6LeQ7bLAXfDFbQ.jpg",
  },
] as const;

async function seedTestimonials(payload: any) {
  for (const t of TESTIMONIALS) {
    const photo = await ensureMedia(payload, t.img, t.authorName);
    const existing = await payload.find({
      collection: "testimonials",
      where: { authorName: { equals: t.authorName } },
      limit: 1,
    });
    const data = {
      quote: t.quote,
      authorName: t.authorName,
      authorTitle: t.authorTitle,
      authorPhoto: photo,
      _status: "published" as const,
    };
    if (existing.docs[0]) {
      await payload.update({
        collection: "testimonials",
        id: existing.docs[0].id,
        data,
        draft: false,
      });
      console.log("updated testimonial", t.authorName);
    } else {
      await payload.create({ collection: "testimonials", data, draft: false });
      console.log("created testimonial", t.authorName);
    }
  }
}

async function main() {
  const payload = await getPayload({ config });
  console.log("── testimonials ──");
  await seedTestimonials(payload);
  console.log("── insights ──");
  await seedAllInsights(payload);
  console.log("done");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
