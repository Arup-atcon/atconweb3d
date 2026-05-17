/**
 * One-shot seed: fills the Figma "Climate-Ready Data Stack" content into a
 * showcase AI insight and adds 2 sibling AI articles with similar shape.
 *
 *   npx tsx scripts/seed-figma-insights.ts
 *
 * Idempotent — re-running updates rows in place.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";
import { getPayload } from "payload";
import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mediaDir = path.resolve(__dirname, "..", "media");

type Para = string;

type Section = {
  heading?: string;
  paragraphs?: Para[];
  list?: { bold?: string; text: string }[];
  quote?: string;
  image?: { filename: string; alt: string; caption?: string };
  subHeading?: string;
};

type ArticleSeed = {
  slug: string;
  title: string;
  category: "ai" | "cybersecurity" | "finance" | "healthcare" | "strategy" | "ecommerce" | "engineering";
  excerpt: string;
  readTime: number;
  date: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  coverFilename: string;
  avatarFilename: string;
  sections: Section[];
};

/* ----------------------------- content ----------------------------- */

const FIGMA_SHOWCASE: ArticleSeed = {
  slug: "climate-ready-data-stack",
  title: "How to Build a Climate-Ready Data Stack",
  category: "ai",
  excerpt:
    "Climate action is only as strong as the data that informs it. But most data stacks weren't designed with emissions, supply chains, or climate modeling in mind. Teams are often stuck retrofitting existing systems or relying on brittle workarounds to generate insights. It's time to rethink our infrastructure—starting with the foundation.",
  readTime: 4,
  date: "2028-05-07",
  tags: [
    "Business process analysis",
    "Workflow redesign",
    "Automation roadmap",
    "Intelligent system integration",
    "AI-enabled operational improvements",
  ],
  authorName: "Lana Terra",
  authorRole: "Author",
  coverFilename: "ai-climate-data-stack-cover.png",
  avatarFilename: "ai-climate-author-lana.jpg",
  sections: [
    {
      heading: "Built for Another Era",
      paragraphs: [
        "Most data infrastructures were built to optimize for sales, user growth, or cost—not carbon. This creates friction when sustainability teams try to source emissions data from systems that weren't designed to capture it.",
      ],
      list: [
        {
          bold: "Without foundational visibility",
          text: ": Even basic reporting becomes a manual, error-prone task. The result? Delays, duplications, and disconnects.",
        },
        {
          bold: "Without foundational visibility:",
          text: " Even basic reporting becomes a manual, error-prone task. The result? Delays, duplications, and disconnects.",
        },
      ],
      quote:
        "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
    },
    {
      heading: "Bridging the Gaps",
      paragraphs: [
        "Emissions data lives everywhere—and nowhere. From procurement software to building sensors, critical signals are often siloed across vendors, formats, or departments. The first step to a climate-ready stack is connection: mapping where relevant data lives, how it’s structured, and where the friction points are in accessing it consistently.",
      ],
      image: {
        filename: "ai-climate-inline-1.jpg",
        alt: "A climate operations dashboard with map overlays",
        caption: "Caption",
      },
    },
    {
      heading: "Offering A Complete Range of Tech Solution",
      quote:
        "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
    },
    {
      heading: "Bridging the Gaps",
      paragraphs: [
        "Emissions data lives everywhere—and nowhere. From procurement software to building sensors, critical signals are often siloed across vendors, formats, or departments. The first step to a climate-ready stack is connection: mapping where relevant data lives, how it’s structured, and where the friction points are in accessing it consistently.",
      ],
      subHeading: "Return on Investment: When Does Physical AI Make Sense?",
    },
    {
      paragraphs: [
        "Physical AI delivers Return on Investment when variability and unpredictability create challenges that conventional automation cannot solve. In stable, repetitive environments such as structured manufacturing floors or fixed production lines, industrial robots and automated robotic arms often provide faster ROI due to reliability and mechanical simplicity.",
      ],
      subHeading: "Market Context: Why the Investment Debate Is Accelerating",
    },
    {
      paragraphs: [
        "Investment decisions around Physical AI are not happening in a vacuum. According to research published by Morgan Stanley, the global humanoid robot market alone could reach $5 trillion by 2050, spanning hardware, software, services, and supply chains. As labor shortages, workforce dynamics, and production limitations intensify across industrial environments, market demand for AI-powered robots continues to rise.",
      ],
    },
  ],
};

const SIBLINGS: ArticleSeed[] = [
  {
    slug: "data-pipelines-for-llms",
    title: "Inside the New Data Pipeline: Built for LLM-Native Workloads",
    category: "ai",
    excerpt:
      "Yesterday's ETL stacks were optimized for dashboards. Today's LLM-native workloads need streaming embeddings, vector stores, and a tight loop between retrieval and reasoning—forcing every team to rethink what the pipeline is for.",
    readTime: 5,
    date: "2028-04-22",
    tags: [
      "Pipeline modernization",
      "Vector stores",
      "RAG operations",
      "Embedding strategy",
      "AI-enabled operational improvements",
    ],
    authorName: "Lana Terra",
    authorRole: "Author",
    coverFilename: "ai-climate-data-stack-cover.png",
    avatarFilename: "ai-climate-author-lana.jpg",
    sections: [
      {
        heading: "Built for Another Era",
        paragraphs: [
          "Legacy pipelines were designed to land curated rows into a warehouse on a daily cadence. LLM workloads invert almost every assumption: data arrives as long-form documents, freshness is measured in minutes, and the consumer is a model rather than a chart.",
        ],
        quote:
          "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
      },
      {
        heading: "Bridging the Gaps",
        paragraphs: [
          "The fastest way to unblock product teams is not a rip-and-replace. It is a thin retrieval layer on top of the systems you already operate—one that can be evolved as your reasoning patterns mature, and shrunk when the model itself learns to do more.",
        ],
        image: {
          filename: "ai-climate-inline-1.jpg",
          alt: "Diagram of a streaming retrieval pipeline",
          caption: "Caption",
        },
        subHeading: "Return on Investment: Where the Spend Pays Back",
      },
      {
        paragraphs: [
          "ROI tends to land in two specific places: high-volume support automation (where you can measure deflection rates and average handling time) and analyst augmentation (where the model halves time-to-answer for repeated investigative work).",
        ],
      },
    ],
  },
  {
    slug: "ai-platform-strategy-2026",
    title: "Picking an AI Platform That Won't Box You In",
    category: "ai",
    excerpt:
      "Every vendor wants to be your AI platform. The trade-off is rarely about features today—it's about the abstractions you'll be stuck inside two years from now when the stack inevitably reshuffles.",
    readTime: 6,
    date: "2028-03-15",
    tags: [
      "Platform selection",
      "Vendor neutrality",
      "Build vs buy",
      "Reference architecture",
      "AI-enabled operational improvements",
    ],
    authorName: "Lana Terra",
    authorRole: "Author",
    coverFilename: "ai-climate-data-stack-cover.png",
    avatarFilename: "ai-climate-author-lana.jpg",
    sections: [
      {
        heading: "Built for Another Era",
        paragraphs: [
          "The AI platform category, as marketed, is a marketing fiction. What teams actually need is a small set of orthogonal capabilities—model access, retrieval, evaluation, and orchestration—that they can swap out independently as the underlying technology matures.",
        ],
      },
      {
        heading: "Bridging the Gaps",
        paragraphs: [
          "The strongest reference architectures we see in production share three traits: clean separation of model from prompt, evals that run against real production traffic, and an escape hatch for the moment a frontier model lapses a capability your platform was assuming.",
        ],
        quote:
          "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
        subHeading: "Market Context: Why the Investment Debate Is Accelerating",
      },
      {
        paragraphs: [
          "Boards have moved past the question of whether to invest and are now asking how to allocate. The teams that win the next two years will not be the ones who pick the right platform—they'll be the ones who keep the option to switch.",
        ],
      },
    ],
  },
];

/* ----------------------------- lexical helpers ----------------------------- */

function txt(text: string, bold = false) {
  return { type: "text", version: 1, text, format: bold ? 1 : 0, detail: 0, mode: "normal", style: "" };
}
function para(text: string) {
  return {
    type: "paragraph",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    textFormat: 0,
    children: [txt(text)],
  };
}
function paraMixed(parts: { text: string; bold?: boolean }[]) {
  return {
    type: "paragraph",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    textFormat: 0,
    children: parts.map((p) => txt(p.text, !!p.bold)),
  };
}
function heading(level: 1 | 2 | 3, text: string) {
  return {
    type: "heading",
    version: 1,
    tag: `h${level}`,
    direction: "ltr",
    format: "",
    indent: 0,
    children: [txt(text)],
  };
}
function quote(text: string) {
  return {
    type: "quote",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    children: [{ ...para(text), version: 1 }],
  };
}
function bulletList(items: { bold?: string; text: string }[]) {
  return {
    type: "list",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    listType: "bullet",
    start: 1,
    tag: "ul",
    children: items.map((it, i) => ({
      type: "listitem",
      version: 1,
      direction: "ltr",
      format: "",
      indent: 0,
      value: i + 1,
      children: [paraMixed([
        ...(it.bold ? [{ text: it.bold, bold: true }] : []),
        { text: it.text },
      ])],
    })),
  };
}
function uploadNode(mediaId: number, alt: string) {
  return {
    type: "upload",
    version: 3,
    fields: null,
    format: "",
    relationTo: "media",
    value: { id: mediaId, alt },
  };
}

function buildLexical(sections: Section[], imageIdByFilename: Record<string, number>) {
  const children: unknown[] = [];
  for (const s of sections) {
    if (s.heading) children.push(heading(2, s.heading));
    for (const p of s.paragraphs ?? []) children.push(para(p));
    if (s.list) children.push(bulletList(s.list));
    if (s.quote) children.push(quote(s.quote));
    if (s.image) {
      const id = imageIdByFilename[s.image.filename];
      if (id != null) children.push(uploadNode(id, s.image.alt));
    }
    if (s.subHeading) children.push(heading(3, s.subHeading));
  }
  return {
    root: {
      type: "root",
      version: 1,
      direction: "ltr",
      format: "",
      indent: 0,
      children,
    },
  };
}

/* ----------------------------- main ----------------------------- */

async function uploadMedia(payload: any, filename: string, alt: string): Promise<number> {
  const existing = await payload.find({ collection: "media", where: { filename: { equals: filename } }, limit: 1 });
  if (existing.docs[0]) return existing.docs[0].id;

  const filePath = path.join(mediaDir, filename);
  const buffer = await fs.readFile(filePath);
  const stat = await fs.stat(filePath);
  const mimetype = filename.endsWith(".png") ? "image/png" : "image/jpeg";

  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: { data: buffer, name: filename, size: stat.size, mimetype },
  });
  return doc.id;
}

async function upsertInsight(payload: any, seed: ArticleSeed, imageIds: Record<string, number>) {
  const coverId = imageIds[seed.coverFilename];
  const avatarId = imageIds[seed.avatarFilename];

  const data: any = {
    slug: seed.slug,
    title: seed.title,
    category: seed.category,
    excerpt: seed.excerpt,
    readTime: seed.readTime,
    date: new Date(seed.date).toISOString(),
    tags: seed.tags.map((t) => ({ label: t })),
    authorName: seed.authorName,
    authorRole: seed.authorRole,
    coverImage: coverId,
    authorAvatar: avatarId,
    body: buildLexical(seed.sections, imageIds),
    published: true,
  };

  const existing = await payload.find({ collection: "insights", where: { slug: { equals: seed.slug } }, limit: 1 });
  if (existing.docs[0]) {
    await payload.update({ collection: "insights", id: existing.docs[0].id, data });
    console.log(`updated  ${seed.slug}`);
  } else {
    await payload.create({ collection: "insights", data });
    console.log(`created  ${seed.slug}`);
  }
}

(async () => {
  const payload = await getPayload({ config });

  const imageIds: Record<string, number> = {};
  imageIds["ai-climate-data-stack-cover.png"] = await uploadMedia(
    payload,
    "ai-climate-data-stack-cover.png",
    "Climate-ready data stack hero",
  );
  imageIds["ai-climate-author-lana.jpg"] = await uploadMedia(payload, "ai-climate-author-lana.jpg", "Lana Terra");
  imageIds["ai-climate-inline-1.jpg"] = await uploadMedia(
    payload,
    "ai-climate-inline-1.jpg",
    "Climate-ready data stack diagram",
  );

  await upsertInsight(payload, FIGMA_SHOWCASE, imageIds);
  for (const sib of SIBLINGS) await upsertInsight(payload, sib, imageIds);

  console.log("done");
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
