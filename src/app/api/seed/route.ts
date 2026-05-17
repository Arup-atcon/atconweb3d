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

// Helper: build a Lexical text node
function text(t: string, format = 0) {
  return { type: "text", text: t, format, detail: 0, mode: "normal", style: "", version: 1 };
}

// Helper: build a Lexical paragraph node
function paragraph(...children: unknown[]) {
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

// Helper: build a Lexical heading node
function heading(tag: string, ...children: unknown[]) {
  return {
    type: "heading",
    tag,
    children,
    direction: "ltr",
    format: "",
    indent: 0,
    version: 1,
  };
}

// Helper: build a Lexical quote node
function quote(...children: unknown[]) {
  return {
    type: "quote",
    children,
    direction: "ltr",
    format: "",
    indent: 0,
    version: 1,
  };
}

// Helper: build a Lexical list node
function list(listType: string, ...items: unknown[]) {
  return {
    type: "list",
    listType,
    children: items,
    direction: "ltr",
    format: "",
    indent: 0,
    start: 1,
    tag: "ul",
    version: 1,
  };
}

// Helper: build a Lexical list item
function listitem(value: number, ...children: unknown[]) {
  return {
    type: "listitem",
    children,
    direction: "ltr",
    format: "",
    indent: 0,
    value,
    version: 1,
  };
}

// Helper: build a Lexical upload node
function upload(mediaId: number, relationTo = "media") {
  return {
    type: "upload",
    value: { id: mediaId },
    relationTo,
    format: "",
    version: 3,
  };
}

// Helper: build a Lexical link node
function link(url: string, ...children: unknown[]) {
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

// Build the showcase article body (Lexical JSON matching Figma exactly)
function buildShowcaseBody(bodyImageId: number | null) {
  const children: unknown[] = [];

  // Introduction paragraph
  children.push(
    paragraph(
      text(
        "Climate action is only as strong as the data that informs it. But most data stacks weren\u2019t designed with emissions, supply chains, or climate modeling in mind. Teams are often stuck retrofitting existing systems or relying on brittle workarounds to generate insights. It\u2019s time to rethink our infrastructure\u2014starting with the foundation."
      )
    )
  );

  // H2: Built for Another Era
  children.push(heading("h2", text("Built for Another Era")));

  children.push(
    paragraph(
      text(
        "Most data infrastructures were built to optimize for sales, user growth, or cost\u2014not carbon. This creates friction when sustainability teams try to source emissions data from systems that weren\u2019t designed to capture it. "
      )
    )
  );

  // Bullet list
  children.push(
    list(
      "bullet",
      listitem(
        1,
        text("Without foundational visibility", 1), // bold
        text(
          ": Even basic reporting becomes a manual, error-prone task. The result? Delays, duplications, and disconnects."
        )
      ),
      listitem(
        2,
        text("Without foundational visibility:", 1), // bold
        text(
          " Even basic reporting becomes a manual, error-prone task. The result? Delays, duplications, and disconnects."
        )
      )
    )
  );

  // Blockquote 1
  children.push(
    quote(
      paragraph(
        text(
          'Most AI roadmaps look like someone opened the SaaS marketplace and clicked \u201cAdd to Cart\u201d eight times.'
        )
      )
    )
  );

  // H2: Bridging the Gaps
  children.push(heading("h2", text("Bridging the Gaps")));

  children.push(
    paragraph(
      text(
        "Emissions data lives everywhere\u2014and nowhere. From procurement software to building sensors, critical signals are often siloed across vendors, formats, or departments. The first step to a climate-ready stack is connection: mapping where relevant data lives, how it\u2019s structured, and where the friction points are in accessing it consistently."
      )
    )
  );

  // Body image (if uploaded)
  if (bodyImageId) {
    children.push(upload(bodyImageId));
  }

  // H2: Offering A Complete Range of Tech Solution
  children.push(
    heading("h2", text("Offering A Complete Range of Tech Solution "))
  );

  // Blockquote 2
  children.push(
    quote(
      paragraph(
        text(
          'Most AI roadmaps look like someone opened the SaaS marketplace and clicked \u201cAdd to Cart\u201d eight times.'
        )
      )
    )
  );

  // H2: Bridging the Gaps (second)
  children.push(heading("h2", text("Bridging the Gaps")));

  children.push(
    paragraph(
      text(
        "Emissions data lives everywhere\u2014and nowhere. From procurement software to building sensors, critical signals are often siloed across vendors, formats, or departments. The first step to a climate-ready stack is connection: mapping where relevant data lives, how it\u2019s structured, and where the friction points are in accessing it consistently."
      )
    )
  );

  // H3: Return on Investment
  children.push(
    heading(
      "h3",
      text(
        "Return on Investment: When Does Physical AI Make Sense?"
      )
    )
  );

  children.push(
    paragraph(
      text(
        "Physical AI delivers Return on Investment when variability and unpredictability create challenges that conventional automation cannot solve. In stable, repetitive environments such as structured manufacturing floors or fixed production lines, industrial robots and automated robotic arms often provide faster ROI due to reliability and mechanical simplicity."
      )
    )
  );

  // H3: Market Context
  children.push(
    heading(
      "h3",
      text("Market Context: Why the Investment Debate Is Accelerating")
    )
  );

  children.push(
    paragraph(
      text(
        "Investment decisions around Physical AI are not happening in a vacuum. According to research published by"
      ),
      link(
        "https://www.morganstanley.com/insights/articles/humanoid-robot-market-5-trillion-by-2050",
        text(" Morgan Stanley")
      ),
      text(
        ", the global humanoid robot market alone could reach $5 trillion by 2050, spanning hardware, software, services, and supply chains. As labor shortages, workforce dynamics, and production limitations intensify across industrial environments, market demand for AI-powered robots continues to rise."
      )
    )
  );

  return {
    root: {
      type: "root",
      children,
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
    },
  };
}

// Canonical 7 articles — matches production atconglobal.com/insights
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
      "Climate action is only as strong as the data that informs it. But most data stacks weren\u2019t designed with emissions, supply chains, or climate modeling in mind. Teams are often stuck retrofitting existing systems or relying on brittle workarounds to generate insights. It\u2019s time to rethink our infrastructure\u2014starting with the foundation.",
    readTime: 4,
    authorName: "Lana Terra",
    authorRole: "Author",
    published: true,
  },
  {
    slug: "specialized-medical-ai",
    title: "Inside the Black Coat: Why Specialized Medical AI Is Winning",
    date: "2026-04-30T00:00:00.000Z",
    category: "healthcare" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "General-purpose AI models are losing ground to domain-specific systems trained on clinical data. Here\u2019s why specialized medical AI is outperforming the generalists.",
    readTime: 6,
    authorName: "Atcon Research",
    published: true,
  },
  {
    slug: "agentic-ai-healthcare",
    title: "Beyond the Chatbot: Agentic AI in Healthcare\u2019s Critical Workflows",
    date: "2026-04-29T06:00:00.000Z",
    category: "healthcare" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "The next wave of AI in healthcare isn\u2019t answering questions \u2014 it\u2019s taking actions. Agentic AI is beginning to manage triage, scheduling, and clinical decision support autonomously.",
    readTime: 7,
    authorName: "Atcon Research",
    published: true,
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
    published: true,
  },
  {
    slug: "ai-roi-question",
    title: "The ROI Question Nobody Wants to Answer: Measuring AI Impact",
    date: "2026-04-29T02:00:00.000Z",
    category: "strategy" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "Most AI projects fail not because the technology doesn\u2019t work \u2014 but because no one agreed upfront on what success looks like. A practical framework for measuring real returns.",
    readTime: 5,
    authorName: "Atcon Research",
    published: true,
  },
  {
    slug: "ai-inference-cost",
    title: "The Real AI Inference Cost Behind Your AI-Native Applications",
    date: "2026-04-28T08:00:00.000Z",
    category: "engineering" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "Cloud inference bills are shocking teams that didn\u2019t model their token economics upfront. How to architect AI-native apps that stay profitable as you scale.",
    readTime: 6,
    authorName: "Atcon Research",
    published: true,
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
    published: true,
  },
  {
    slug: "foundation-models-risk",
    title: "The New Math of Risk: Foundation Models and Enterprise Liability",
    date: "2026-04-28T04:00:00.000Z",
    category: "cybersecurity" as const,
    tags: [{ label: "AI" }],
    excerpt:
      "Using a foundation model in a regulated environment introduces legal and operational risks most legal teams haven\u2019t caught up to. A clear-eyed look at what enterprises need to know.",
    readTime: 7,
    authorName: "Atcon Research",
    published: true,
  },
];

const CANONICAL_SLUGS = new Set(ARTICLES.map((a) => a.slug));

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

async function run(req: Request) {
  // Accept either `Authorization: Bearer ${SEED_SECRET}` (used by CI) or the
  // legacy `?secret=seed-me` query param so the existing local/manual entry
  // point keeps working. CI should always use the header.
  const url = new URL(req.url);
  const auth = req.headers.get("authorization");
  const expected = process.env.SEED_SECRET ? `Bearer ${process.env.SEED_SECRET}` : null;
  const headerOk = !!expected && auth === expected;
  const queryOk = url.searchParams.get("secret") === "seed-me";
  if (!headerOk && !queryOk) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const payload = await getPayload({ config });
  const log: Record<string, unknown>[] = [];

  // ── 1. Delete any non-canonical articles ────────────────────────────────
  const allDocs = await payload.find({
    collection: "insights",
    limit: 200,
    depth: 0,
  });

  for (const doc of allDocs.docs) {
    if (!CANONICAL_SLUGS.has(doc.slug)) {
      await payload.delete({ collection: "insights", id: doc.id });
      log.push({ action: "deleted", slug: doc.slug, id: doc.id });
    }
  }

  // ── 2. Upsert each canonical article ────────────────────────────────────
  for (const article of ARTICLES) {
    const existing = await payload.find({
      collection: "insights",
      where: { slug: { equals: article.slug } },
      limit: 1,
      depth: 1,
    });

    if (existing.docs.length > 0) {
      const doc = existing.docs[0];

      // For the showcase article, always update to ensure body content is fresh
      if (article.slug === "climate-ready-data-stack") {
        let coverId: number | null = null;
        let avatarId: number | null = null;
        let bodyImageId: number | null = null;

        if (!doc.coverImage) {
          coverId = await uploadFile(payload, COVER_MAP[article.slug], "Climate data hero");
        }
        if (!doc.authorAvatar && AVATAR_MAP[article.slug]) {
          avatarId = await uploadFile(payload, AVATAR_MAP[article.slug], "Lana Terra");
        }
        if (BODY_IMAGE_MAP[article.slug]) {
          bodyImageId = await uploadFile(payload, BODY_IMAGE_MAP[article.slug], "Data workspace");
        }

        const updateData: Record<string, unknown> = {
          body: buildShowcaseBody(bodyImageId),
          authorRole: "Author",
        };
        if (coverId) updateData.coverImage = coverId;
        if (avatarId) updateData.authorAvatar = avatarId;

        await payload.update({
          collection: "insights",
          id: doc.id,
          data: updateData,
        });
        log.push({
          action: "updated_showcase",
          slug: article.slug,
          id: doc.id,
          coverId,
          avatarId,
          bodyImageId,
        });
        continue;
      }

      // Patch cover image if missing for other articles
      if (!doc.coverImage) {
        const coverImageId = await uploadFile(
          payload,
          COVER_MAP[article.slug],
          article.slug,
        );
        if (coverImageId) {
          await payload.update({
            collection: "insights",
            id: doc.id,
            data: { coverImage: coverImageId },
          });
          log.push({ action: "patched_cover", slug: article.slug, id: doc.id, mediaId: coverImageId });
        } else {
          log.push({ action: "skipped_cover", slug: article.slug, reason: "file_missing" });
        }
      } else {
        log.push({ action: "ok", slug: article.slug, id: doc.id });
      }
      continue;
    }

    // ── Create new article ──────────────────────────────────────────────
    const coverImageId = await uploadFile(
      payload,
      COVER_MAP[article.slug],
      article.slug,
    );

    let avatarId: number | null = null;
    if (AVATAR_MAP[article.slug]) {
      avatarId = await uploadFile(payload, AVATAR_MAP[article.slug], "Lana Terra");
    }

    let bodyImageId: number | null = null;
    if (BODY_IMAGE_MAP[article.slug]) {
      bodyImageId = await uploadFile(payload, BODY_IMAGE_MAP[article.slug], "Data workspace");
    }

    // Build body for showcase article
    const isShowcase = article.slug === "climate-ready-data-stack";

    try {
      // Cast: buildShowcaseBody returns a hand-built Lexical tree typed
      // loosely (children: unknown[]) for ergonomics; Payload's generated
      // Insight["body"] type narrows children to a structured shape. The
      // tree is valid at runtime — bypass the stricter compile-time check.
      const created = await payload.create({
        collection: "insights",
        data: {
          ...article,
          ...(coverImageId ? { coverImage: coverImageId } : {}),
          ...(avatarId ? { authorAvatar: avatarId } : {}),
          ...(isShowcase ? { body: buildShowcaseBody(bodyImageId) } : {}),
        } as never,
      });
      log.push({
        action: "created",
        slug: article.slug,
        id: created.id,
        mediaId: coverImageId,
        avatarId,
        bodyImageId,
      });
    } catch (err) {
      log.push({ action: "error", slug: article.slug, error: String(err) });
    }
  }

  return NextResponse.json({ ok: true, log });
}

// CI calls POST with Authorization Bearer so the secret never appears in URLs
// or webserver logs. The same handler serves GET for the legacy manual flow.
export async function GET(req: Request) { return run(req); }
export async function POST(req: Request) { return run(req); }
