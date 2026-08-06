/**
 * Seeds the three default Resources cards shown under "Explore Our Resources"
 * on /insights. Generates a minimal one-page PDF for each card, uploads it
 * through Payload media (so it's served from the configured store — local
 * disk in dev, Azure Blob in prod), then creates/updates the Resource doc
 * so the Download button on the card points at a real, downloadable file.
 *
 *   npx tsx scripts/seed-resources.ts
 *
 * Idempotent — re-running updates rows in place without producing duplicates.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";
import { getPayload } from "payload";
import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mediaDir = path.resolve(__dirname, "seed-media");

type ResourceSeed = {
  slug: string;
  title: string;
  description: string;
  order: number;
  pdfFilename: string;
};

const RESOURCES: ResourceSeed[] = [
  {
    slug: "executives-guide-ai",
    title: "The Executive's Guide to AI Implementation",
    description:
      "A comprehensive framework for evaluating, planning, and executing AI initiatives that deliver real business value.",
    order: 10,
    pdfFilename: "atcon-executives-guide-ai.pdf",
  },
  {
    slug: "digital-transformation-maturity-model",
    title: "Digital Transformation Maturity Model",
    description:
      "Assess your organization's digital maturity and create a roadmap for continuous improvement.",
    order: 20,
    pdfFilename: "atcon-digital-transformation-maturity-model.pdf",
  },
  {
    slug: "data-strategy-playbook",
    title: "Data Strategy Playbook",
    description:
      "Step-by-step guidance for building a data strategy that drives business outcomes.",
    order: 30,
    pdfFilename: "atcon-data-strategy-playbook.pdf",
  },
];

/* ------------------------ minimal one-page PDF ------------------------ */

// Builds a complete, valid 1-page PDF that displays the given title and a
// short body line. Spec-conformant enough for browsers, Acrobat, and macOS
// Preview to render. Built byte-by-byte so we don't need a PDF dependency.
function buildPdf(title: string, body: string): Buffer {
  const esc = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const stream =
    `BT /F1 24 Tf 72 720 Td (${esc(title)}) Tj ET\n` +
    `BT /F1 12 Tf 72 690 Td (${esc(body)}) Tj ET\n` +
    `BT /F1 10 Tf 72 100 Td (Atcon — atconglobal.com) Tj ET\n`;
  const streamLen = Buffer.byteLength(stream, "latin1");
  const objs: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${streamLen} >>\nstream\n${stream}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body_ = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(body_, "latin1"));
    body_ += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(body_, "latin1");
  body_ += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    body_ += `${String(off).padStart(10, "0")} 00000 n \n`;
  }
  body_ += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(body_, "latin1");
}

async function ensurePdf(filename: string, title: string, description: string) {
  const filePath = path.join(mediaDir, filename);
  try {
    await fs.access(filePath);
    return; // already present
  } catch {
    /* generate */
  }
  const pdf = buildPdf(title, description);
  await fs.mkdir(mediaDir, { recursive: true });
  await fs.writeFile(filePath, pdf);
}

async function uploadMedia(
  payload: any,
  filename: string,
  alt: string,
): Promise<number> {
  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: filename } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const filePath = path.join(mediaDir, filename);
  const buffer = await fs.readFile(filePath);
  const stat = await fs.stat(filePath);
  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: {
      data: buffer,
      name: filename,
      size: stat.size,
      mimetype: "application/pdf",
    },
  });
  return doc.id;
}

async function upsertResource(
  payload: any,
  seed: ResourceSeed,
  fileId: number,
) {
  const existing = await payload.find({
    collection: "resources",
    where: { slug: { equals: seed.slug } },
    limit: 1,
  });
  const data: any = {
    slug: seed.slug,
    title: seed.title,
    description: seed.description,
    file: fileId,
    _status: "published",
  };
  if (existing.docs[0]) {
    await payload.update({
      collection: "resources",
      id: (existing.docs[0] as any).id,
      data,
      draft: false,
    });
    console.log(`updated  ${seed.slug}`);
  } else {
    await payload.create({ collection: "resources", data, draft: false });
    console.log(`created  ${seed.slug}`);
  }
}

(async () => {
  for (const r of RESOURCES) {
    await ensurePdf(r.pdfFilename, r.title, r.description);
  }

  const payload = await getPayload({ config });

  for (const r of RESOURCES) {
    const fileId = await uploadMedia(payload, r.pdfFilename, r.title);
    await upsertResource(payload, r, fileId);
  }

  console.log("done");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
