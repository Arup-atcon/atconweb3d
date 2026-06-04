import type { Insight, Media } from "@/payload-types";
import type { InsightListItem } from "@/lib/insights";

// Temporary content fallback used until the CMS is reseeded in prod (the
// seed route uploads cover images to Azure Blob, which requires the storage
// env vars to be set first). Once an editor runs Reset & Reseed from /admin,
// real CMS docs override these entries and this file becomes dead weight —
// safe to delete then.
//
// Both list cards and detail pages are covered: list shows the cards,
// clicking a card lands on a minimal article rendered from FALLBACK_BODY.

function fakeMedia(filename: string): Media {
  return {
    id: -1,
    url: `/assets/insights/covers/${filename}`,
    alt: "",
    filename,
    mimeType: filename.endsWith(".png") ? "image/png" : "image/jpeg",
    filesize: 0,
    width: 1200,
    height: 800,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

// Minimal Lexical paragraph for the fallback body. Real articles use the
// CMS-managed blocks; this just makes the detail page render readable text.
function lexParagraph(text: string): unknown {
  return {
    blockType: "paragraph",
    text: {
      root: {
        type: "root",
        children: [
          {
            type: "paragraph",
            version: 1,
            children: [
              {
                type: "text",
                text,
                format: 0,
                detail: 0,
                mode: "normal",
                style: "",
                version: 1,
              },
            ],
            direction: "ltr",
            format: "",
            indent: 0,
            textFormat: 0,
          },
        ],
        direction: "ltr",
        format: "",
        indent: 0,
        version: 1,
      },
    },
  };
}

function lexHeading(text: string, level: "h2" | "h3" = "h2"): unknown {
  return { blockType: "heading", level, text };
}

// Build a minimal detail-page article from a fallback list item.
export function buildFallbackArticle(slug: string): Insight | null {
  const item = FALLBACK_INSIGHTS.find((i) => i.slug === slug);
  if (!item) return null;
  const body = [
    lexParagraph(item.excerpt ?? ""),
    lexHeading("Coming soon"),
    lexParagraph(
      "This article is still being written. Check back shortly — or browse the rest of the index for what we've already published.",
    ),
  ];
  return {
    ...item,
    body,
    authorRole: "Author",
    authorAvatar: null,
    featuredOnInsights: false,
    order: null,
    _status: "published",
    updatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
  } as unknown as Insight;
}

export const FALLBACK_INSIGHTS: InsightListItem[] = [
  {
    id: -1,
    slug: "climate-ready-data-stack",
    title: "How to Build a Climate-Ready Data Stack",
    date: "2028-05-07T00:00:00.000Z",
    category: "ai",
    tags: [
      { label: "Business process analysis" },
      { label: "Workflow redesign" },
      { label: "Automation roadmap" },
    ],
    excerpt:
      "Climate action is only as strong as the data that informs it. But most data stacks weren’t designed with emissions, supply chains, or climate modeling in mind. Teams are often stuck retrofitting existing systems or relying on brittle workarounds to generate insights.",
    readTime: 4,
    authorName: "Lana Terra",
    coverImage: fakeMedia("showcase/hero-bg.png"),
  },
  {
    id: -2,
    slug: "specialized-medical-ai",
    title: "Inside the Black Coat: Why Specialized Medical AI Is Winning",
    date: "2026-04-30T00:00:00.000Z",
    category: "healthcare",
    tags: [{ label: "AI" }],
    excerpt:
      "General-purpose AI models are losing ground to domain-specific systems trained on clinical data. Here’s why specialized medical AI is outperforming the generalists.",
    readTime: 6,
    authorName: "Atcon Research",
    coverImage: fakeMedia("specialized-medical-ai.jpg"),
  },
  {
    id: -3,
    slug: "agentic-ai-healthcare",
    title: "Beyond the Chatbot: Agentic AI in Healthcare’s Critical Workflows",
    date: "2026-04-29T06:00:00.000Z",
    category: "healthcare",
    tags: [{ label: "AI" }],
    excerpt:
      "The next wave of AI in healthcare isn’t answering questions — it’s taking actions. Agentic AI is beginning to manage triage, scheduling, and clinical decision support autonomously.",
    readTime: 7,
    authorName: "Atcon Research",
    coverImage: fakeMedia("agentic-ai-healthcare.jpg"),
  },
  {
    id: -4,
    slug: "ai-cybersecurity-defending",
    title: "Defending Against the Machine: AI Cybersecurity in 2026",
    date: "2026-04-29T04:00:00.000Z",
    category: "cybersecurity",
    tags: [{ label: "AI" }],
    excerpt:
      "As attackers automate reconnaissance, phishing, and exploit development with AI, defenders are being forced to match pace. We break down the new threat landscape.",
    readTime: 8,
    authorName: "Atcon Research",
    coverImage: fakeMedia("ai-cybersecurity.jpg"),
  },
  {
    id: -5,
    slug: "ai-roi-question",
    title: "The ROI Question Nobody Wants to Answer: Measuring AI Impact",
    date: "2026-04-29T02:00:00.000Z",
    category: "strategy",
    tags: [{ label: "AI" }],
    excerpt:
      "Most AI projects fail not because the technology doesn’t work — but because no one agreed upfront on what success looks like. A practical framework for measuring real returns.",
    readTime: 5,
    authorName: "Atcon Research",
    coverImage: fakeMedia("ai-roi-question.jpg"),
  },
  {
    id: -6,
    slug: "ai-inference-cost",
    title: "The Real AI Inference Cost Behind Your AI-Native Applications",
    date: "2026-04-28T08:00:00.000Z",
    category: "engineering",
    tags: [{ label: "AI" }],
    excerpt:
      "Cloud inference bills are shocking teams that didn’t model their token economics upfront. How to architect AI-native apps that stay profitable as you scale.",
    readTime: 6,
    authorName: "Atcon Research",
    coverImage: fakeMedia("ai-inference-cost.jpg"),
  },
  {
    id: -7,
    slug: "agentic-ecommerce-cart",
    title: "When the Cart Buys Itself: The Rise of Agentic eCommerce",
    date: "2026-04-28T06:00:00.000Z",
    category: "ecommerce",
    tags: [{ label: "AI" }],
    excerpt:
      "AI agents are starting to complete purchases autonomously on behalf of users. What this means for conversion funnels, merchandising, and the future of the buyer journey.",
    readTime: 5,
    authorName: "Atcon Research",
    coverImage: fakeMedia("agentic-ecommerce.jpg"),
  },
  {
    id: -8,
    slug: "foundation-models-risk",
    title: "The New Math of Risk: Foundation Models and Enterprise Liability",
    date: "2026-04-28T04:00:00.000Z",
    category: "cybersecurity",
    tags: [{ label: "AI" }],
    excerpt:
      "Using a foundation model in a regulated environment introduces legal and operational risks most legal teams haven’t caught up to. A clear-eyed look at what enterprises need to know.",
    readTime: 7,
    authorName: "Atcon Research",
    coverImage: fakeMedia("foundation-models-risk.jpg"),
  },
];
