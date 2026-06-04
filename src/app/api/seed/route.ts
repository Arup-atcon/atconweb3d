import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import path from "path";
import fs from "fs";

// Maps article slug → local cover image file
const COVER_MAP: Record<string, string> = {
  "specialized-medical-ai":
    "public/assets/insights/covers/specialized-medical-ai.jpg",
  "agentic-ai-healthcare":
    "public/assets/insights/covers/agentic-ai-healthcare.jpg",
  "ai-cybersecurity-defending":
    "public/assets/insights/covers/ai-cybersecurity.jpg",
  "ai-roi-question":
    "public/assets/insights/covers/ai-roi-question.jpg",
  "ai-inference-cost":
    "public/assets/insights/covers/ai-inference-cost.jpg",
  "agentic-ecommerce-cart":
    "public/assets/insights/covers/agentic-ecommerce.jpg",
  "foundation-models-risk":
    "public/assets/insights/covers/foundation-models-risk.jpg",
  "climate-ready-data-stack":
    "public/assets/insights/covers/showcase/hero-bg.png",
};

const AVATAR_MAP: Record<string, string> = {
  "climate-ready-data-stack":
    "public/assets/insights/covers/showcase/author-avatar.png",
};

const BODY_IMAGE_MAP: Record<string, string> = {
  "climate-ready-data-stack":
    "public/assets/insights/covers/showcase/body-image.png",
};

// ── Lexical helpers (for richText fields inside blocks) ───────────────────
function lexText(t: string, format = 0) {
  return { type: "text", text: t, format, detail: 0, mode: "normal", style: "", version: 1 };
}

function lexParagraph(...children: unknown[]) {
  return {
    type: "paragraph",
    children,
    direction: "ltr",
    format: "",
    indent: 0,
    textFormat: 0,
    version: 1,
  };
}

function lexLink(url: string, ...children: unknown[]) {
  return {
    type: "link",
    children,
    direction: "ltr",
    format: "",
    indent: 0,
    version: 3,
    fields: {
      url,
      newTab: true,
      linkType: "custom",
    },
  };
}

function richText(...paragraphs: unknown[][]) {
  return {
    root: {
      type: "root",
      children: paragraphs.map((children) => lexParagraph(...children)),
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
    },
  };
}

// ── Block helpers ─────────────────────────────────────────────────────────
function headingBlock(level: "h2" | "h3", text: string) {
  return { blockType: "heading", level, text };
}

function paragraphBlock(...children: unknown[]) {
  return { blockType: "paragraph", text: richText(children) };
}

function quoteBlock(text: string, attribution?: string) {
  return { blockType: "quote", text, ...(attribution ? { attribution } : {}) };
}

function listBlock(style: "bullet" | "number", items: unknown[][]) {
  return {
    blockType: "list",
    style,
    items: items.map((children) => ({ text: richText(children) })),
  };
}

function imageBlock(imageId: number, caption?: string) {
  return { blockType: "image", image: imageId, ...(caption ? { caption } : {}) };
}

// ── Showcase article body (matches Figma layout exactly) ──────────────────
function buildShowcaseBody(bodyImageId: number | null): unknown[] {
  const blocks: unknown[] = [];

  blocks.push(
    paragraphBlock(
      lexText(
        "Climate action is only as strong as the data that informs it. But most data stacks weren’t designed with emissions, supply chains, or climate modeling in mind. Teams are often stuck retrofitting existing systems or relying on brittle workarounds to generate insights. It’s time to rethink our infrastructure—starting with the foundation.",
      ),
    ),
  );

  blocks.push(headingBlock("h2", "Built for Another Era"));

  blocks.push(
    paragraphBlock(
      lexText(
        "Most data infrastructures were built to optimize for sales, user growth, or cost—not carbon. This creates friction when sustainability teams try to source emissions data from systems that weren’t designed to capture it.",
      ),
    ),
  );

  blocks.push(
    listBlock("bullet", [
      [
        lexText("Without foundational visibility", 1),
        lexText(
          ": Even basic reporting becomes a manual, error-prone task. The result? Delays, duplications, and disconnects.",
        ),
      ],
      [
        lexText("Without foundational visibility:", 1),
        lexText(
          " Even basic reporting becomes a manual, error-prone task. The result? Delays, duplications, and disconnects.",
        ),
      ],
    ]),
  );

  blocks.push(
    quoteBlock(
      "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
    ),
  );

  blocks.push(headingBlock("h2", "Bridging the Gaps"));

  blocks.push(
    paragraphBlock(
      lexText(
        "Emissions data lives everywhere—and nowhere. From procurement software to building sensors, critical signals are often siloed across vendors, formats, or departments. The first step to a climate-ready stack is connection: mapping where relevant data lives, how it’s structured, and where the friction points are in accessing it consistently.",
      ),
    ),
  );

  if (bodyImageId) {
    blocks.push(imageBlock(bodyImageId));
  }

  blocks.push(headingBlock("h2", "Offering A Complete Range of Tech Solution"));

  blocks.push(
    quoteBlock(
      "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
    ),
  );

  blocks.push(headingBlock("h2", "Bridging the Gaps"));

  blocks.push(
    paragraphBlock(
      lexText(
        "Emissions data lives everywhere—and nowhere. From procurement software to building sensors, critical signals are often siloed across vendors, formats, or departments. The first step to a climate-ready stack is connection: mapping where relevant data lives, how it’s structured, and where the friction points are in accessing it consistently.",
      ),
    ),
  );

  blocks.push(
    headingBlock("h3", "Return on Investment: When Does Physical AI Make Sense?"),
  );

  blocks.push(
    paragraphBlock(
      lexText(
        "Physical AI delivers Return on Investment when variability and unpredictability create challenges that conventional automation cannot solve. In stable, repetitive environments such as structured manufacturing floors or fixed production lines, industrial robots and automated robotic arms often provide faster ROI due to reliability and mechanical simplicity.",
      ),
    ),
  );

  blocks.push(
    headingBlock("h3", "Market Context: Why the Investment Debate Is Accelerating"),
  );

  blocks.push(
    paragraphBlock(
      lexText(
        "Investment decisions around Physical AI are not happening in a vacuum. According to research published by",
      ),
      lexLink(
        "https://www.morganstanley.com/insights/articles/humanoid-robot-market-5-trillion-by-2050",
        lexText(" Morgan Stanley"),
      ),
      lexText(
        ", the global humanoid robot market alone could reach $5 trillion by 2050, spanning hardware, software, services, and supply chains. As labor shortages, workforce dynamics, and production limitations intensify across industrial environments, market demand for AI-powered robots continues to rise.",
      ),
    ),
  );

  return blocks;
}

// Generic body used for the non-showcase articles. Keeps every reading page
// visually consistent with the showcase (intro → h2 → paragraph → quote →
// h2 → paragraph → h3 → paragraph). CMS editors can rewrite the placeholder
// copy without touching code — only the *shape* of the page is seeded here.
function buildGenericBody(
  article: { title: string; excerpt: string; category: string },
  inlineImageId: number | null,
): unknown[] {
  const blocks: unknown[] = [];

  blocks.push(paragraphBlock(lexText(article.excerpt)));

  blocks.push(headingBlock("h2", "Why this matters"));
  blocks.push(
    paragraphBlock(
      lexText(
        `The shift toward ${article.category}-driven decision making is changing how enterprise teams plan, build, and measure outcomes. Leaders who treat this as a technology problem alone tend to miss the operational and cultural work that determines whether the investment actually compounds.`,
      ),
    ),
  );

  if (inlineImageId) {
    blocks.push(imageBlock(inlineImageId));
  }

  blocks.push(
    quoteBlock(
      "Most AI roadmaps look like someone opened the SaaS marketplace and clicked “Add to Cart” eight times.",
    ),
  );

  blocks.push(headingBlock("h2", "What changes in practice"));
  blocks.push(
    paragraphBlock(
      lexText(
        "The teams seeing durable returns share three habits: a clear definition of success measured in business outcomes, infrastructure that lets them swap models and providers without rewrites, and a governance layer that catches drift before it reaches customers. None of these are technical breakthroughs on their own — but together they’re the difference between pilots that scale and pilots that quietly disappear from the quarterly review.",
      ),
    ),
  );

  if (inlineImageId) {
    blocks.push(imageBlock(inlineImageId));
  }

  blocks.push(headingBlock("h3", "Where to start"));
  blocks.push(
    paragraphBlock(
      lexText(
        "Pick a single workflow with measurable cost or revenue exposure, instrument it before the rollout, and ship the smallest end-to-end change you can defend. The point isn’t the model — it’s the feedback loop you build around it.",
      ),
    ),
  );

  return blocks;
}

// ── Canonical articles (showcase has bespoke body; rest get generic body) ─
const ARTICLES = [
  {
    slug: "climate-ready-data-stack",
    title: "How to Build a Climate-Ready Data Stack",
    date: "2028-05-07T00:00:00.000Z",
    category: "ai" as const,
    tags: [
      { label: "Business process analysis" },
      { label: "Workflow redesign" },
      { label: "Automation roadmap" },
      { label: "Intelligent system integration" },
      { label: "AI-enabled operational improvements" },
    ],
    excerpt:
      "Climate action is only as strong as the data that informs it. But most data stacks weren’t designed with emissions, supply chains, or climate modeling in mind. Teams are often stuck retrofitting existing systems or relying on brittle workarounds to generate insights. It’s time to rethink our infrastructure—starting with the foundation.",
    readTime: 4,
    authorName: "Lana Terra",
    authorRole: "Author",
    _status: "published",
  },
  {
    slug: "specialized-medical-ai",
    title: "Inside the Black Coat: Why Specialized Medical AI Is Winning",
    date: "2026-04-30T00:00:00.000Z",
    category: "healthcare" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "General-purpose AI models are losing ground to domain-specific systems trained on clinical data. Here’s why specialized medical AI is outperforming the generalists.",
    readTime: 6,
    authorName: "Atcon Research",
    _status: "published",
  },
  {
    slug: "agentic-ai-healthcare",
    title: "Beyond the Chatbot: Agentic AI in Healthcare’s Critical Workflows",
    date: "2026-04-29T06:00:00.000Z",
    category: "healthcare" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "The next wave of AI in healthcare isn’t answering questions — it’s taking actions. Agentic AI is beginning to manage triage, scheduling, and clinical decision support autonomously.",
    readTime: 7,
    authorName: "Atcon Research",
    _status: "published",
  },
  {
    slug: "ai-cybersecurity-defending",
    title: "Defending Against the Machine: AI Cybersecurity in 2026",
    date: "2026-04-29T04:00:00.000Z",
    category: "cybersecurity" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "As attackers automate reconnaissance, phishing, and exploit development with AI, defenders are being forced to match pace. We break down the new threat landscape.",
    readTime: 8,
    authorName: "Atcon Research",
    _status: "published",
  },
  {
    slug: "ai-roi-question",
    title: "The ROI Question Nobody Wants to Answer: Measuring AI Impact",
    date: "2026-04-29T02:00:00.000Z",
    category: "strategy" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "Most AI projects fail not because the technology doesn’t work — but because no one agreed upfront on what success looks like. A practical framework for measuring real returns.",
    readTime: 5,
    authorName: "Atcon Research",
    _status: "published",
  },
  {
    slug: "ai-inference-cost",
    title: "The Real AI Inference Cost Behind Your AI-Native Applications",
    date: "2026-04-28T08:00:00.000Z",
    category: "engineering" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "Cloud inference bills are shocking teams that didn’t model their token economics upfront. How to architect AI-native apps that stay profitable as you scale.",
    readTime: 6,
    authorName: "Atcon Research",
    _status: "published",
  },
  {
    slug: "agentic-ecommerce-cart",
    title: "When the Cart Buys Itself: The Rise of Agentic eCommerce",
    date: "2026-04-28T06:00:00.000Z",
    category: "ecommerce" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "AI agents are starting to complete purchases autonomously on behalf of users. What this means for conversion funnels, merchandising, and the future of the buyer journey.",
    readTime: 5,
    authorName: "Atcon Research",
    _status: "published",
  },
  {
    slug: "foundation-models-risk",
    title: "The New Math of Risk: Foundation Models and Enterprise Liability",
    date: "2026-04-28T04:00:00.000Z",
    category: "cybersecurity" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "Using a foundation model in a regulated environment introduces legal and operational risks most legal teams haven’t caught up to. A clear-eyed look at what enterprises need to know.",
    readTime: 7,
    authorName: "Atcon Research",
    _status: "published",
  },
];

async function uploadFile(
  payload: Awaited<ReturnType<typeof getPayload>>,
  relPath: string,
  alt: string,
): Promise<number | null> {
  const absPath = path.join(process.cwd(), relPath);
  if (!fs.existsSync(absPath)) {
    console.warn(`File missing: ${absPath}`);
    return null;
  }

  try {
    const buffer = fs.readFileSync(absPath);
    const filename = path.basename(absPath);
    const ext = path.extname(absPath).toLowerCase();
    const mimetype =
      ext === ".png"
        ? "image/png"
        : ext === ".jpg" || ext === ".jpeg"
          ? "image/jpeg"
          : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";

    const result = await payload.create({
      collection: "media",
      data: { alt },
      file: {
        data: buffer,
        mimetype,
        name: filename,
        size: buffer.length,
      },
    });
    return result.id as number;
  } catch (err) {
    console.error(`Failed to upload ${relPath}:`, err);
    return null;
  }
}

// Accept either Authorization Bearer (CI) or an authenticated admin session
// cookie (so the in-CMS buttons work). The current /api/seed handler accepts
// a ?secret=seed-me query for local convenience.
async function authorized(req: Request): Promise<boolean> {
  const url = new URL(req.url);
  const auth = req.headers.get("authorization");
  const expected = process.env.SEED_SECRET ? `Bearer ${process.env.SEED_SECRET}` : null;
  if (expected && auth === expected) return true;
  if (url.searchParams.get("secret") === "seed-me") return true;

  // Admin session cookie path: any logged-in user can drive seed/wipe from the
  // CMS. Payload.auth() resolves the cookie and returns the user.
  try {
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: req.headers });
    return Boolean(user);
  } catch {
    return false;
  }
}

async function runSeed() {
  const payload = await getPayload({ config });
  const log: Record<string, unknown>[] = [];

  for (const article of ARTICLES) {
    const existing = await payload.find({
      collection: "insights",
      where: { slug: { equals: article.slug } },
      limit: 1,
      depth: 0,
    });

    const coverImageId = await uploadFile(payload, COVER_MAP[article.slug], article.slug);

    let avatarId: number | null = null;
    if (AVATAR_MAP[article.slug]) {
      avatarId = await uploadFile(payload, AVATAR_MAP[article.slug], "Author");
    }

    let bodyImageId: number | null = null;
    if (BODY_IMAGE_MAP[article.slug]) {
      bodyImageId = await uploadFile(payload, BODY_IMAGE_MAP[article.slug], "Body image");
    }

    const isShowcase = article.slug === "climate-ready-data-stack";
    const body = isShowcase
      ? buildShowcaseBody(bodyImageId)
      : buildGenericBody(
          {
            title: article.title,
            excerpt: article.excerpt,
            category: article.category,
          },
          // Reuse the cover as an inline body image so the reading page has
          // visual rhythm out of the box — editors can swap or remove later.
          coverImageId,
        );

    if (existing.docs.length > 0) {
      await payload.update({
        collection: "insights",
        id: existing.docs[0].id,
        data: {
          ...article,
          ...(coverImageId ? { coverImage: coverImageId } : {}),
          ...(avatarId ? { authorAvatar: avatarId } : {}),
          body,
        } as never,
      });
      log.push({ action: "updated", slug: article.slug, id: existing.docs[0].id });
    } else {
      const created = await payload.create({
        collection: "insights",
        data: {
          ...article,
          ...(coverImageId ? { coverImage: coverImageId } : {}),
          ...(avatarId ? { authorAvatar: avatarId } : {}),
          body,
        } as never,
      });
      log.push({ action: "created", slug: article.slug, id: created.id });
    }
  }

  return log;
}

async function runWipe() {
  const payload = await getPayload({ config });
  const log: Record<string, unknown>[] = [];

  // Collect referenced media ids so we can delete the binaries too.
  const all = await payload.find({
    collection: "insights",
    limit: 500,
    depth: 0,
  });

  const mediaIds = new Set<number>();
  for (const doc of all.docs) {
    if (typeof doc.coverImage === "number") mediaIds.add(doc.coverImage);
    if (typeof doc.authorAvatar === "number") mediaIds.add(doc.authorAvatar);
    if (Array.isArray(doc.body)) {
      for (const block of doc.body as Array<Record<string, unknown>>) {
        if (block.blockType === "image" && typeof block.image === "number") {
          mediaIds.add(block.image);
        }
      }
    }
  }

  for (const doc of all.docs) {
    await payload.delete({ collection: "insights", id: doc.id });
    log.push({ action: "deleted_insight", id: doc.id, slug: doc.slug });
  }

  for (const id of mediaIds) {
    try {
      await payload.delete({ collection: "media", id });
      log.push({ action: "deleted_media", id });
    } catch (err) {
      log.push({ action: "media_delete_failed", id, error: String(err) });
    }
  }

  return log;
}

export async function GET(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const log = await runSeed();
  return NextResponse.json({ ok: true, log });
}

export async function POST(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const log = await runSeed();
  return NextResponse.json({ ok: true, log });
}

export async function DELETE(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const log = await runWipe();
  return NextResponse.json({ ok: true, log });
}
