import { getPayloadSafe } from "@/lib/payload-safe";
import type { Insight } from "@/payload-types";

export type InsightCategory = NonNullable<Insight["category"]>;

export type InsightListItem = Pick<
  Insight,
  | "id"
  | "slug"
  | "title"
  | "date"
  | "category"
  | "tags"
  | "coverImage"
  | "excerpt"
  | "readTime"
  | "authorName"
>;

// Card-only placeholder shown while the CMS is still empty. Lives in its own
// file (insights-fallback.ts) so it's easy to delete once an editor reseeds.
import {
  FALLBACK_INSIGHTS,
  buildFallbackArticle,
} from "@/lib/insights-fallback";

function filterFallback(category?: InsightCategory, limit?: number): InsightListItem[] {
  const filtered = category
    ? FALLBACK_INSIGHTS.filter((i) => i.category === category)
    : FALLBACK_INSIGHTS;
  return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
}

export const INSIGHT_CATEGORIES: { value: InsightCategory; label: string }[] = [
  { value: "ai", label: "AI" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "finance", label: "Finance" },
  { value: "healthcare", label: "Healthcare" },
  { value: "strategy", label: "Strategy" },
  { value: "ecommerce", label: "eCommerce" },
  { value: "engineering", label: "Engineering" },
];

// All three reads tolerate DB-unreachable at build time by returning
// safe empty values. In CI the Postgres URL is a placeholder; pages that
// would have been pre-rendered fall back to on-demand rendering at
// request time when the runtime DB IS reachable. At runtime, a thrown
// error here would mask the real cause — better to log + return empty.

export async function listInsights(opts?: {
  category?: InsightCategory;
  limit?: number;
}): Promise<InsightListItem[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const where: Record<string, unknown> = { _status: { equals: "published" } };
    if (opts?.category) {
      where.category = { equals: opts.category };
    }
    // Manual `order` ascending wins (NULLs land last in Postgres by default
    // on ASC), so anything with an explicit slot rises to the top; the rest
    // falls back to newest-first by date.
    const { docs } = await payload.find({
      collection: "insights",
      where: where as never,
      sort: ["order", "-date"] as never,
      limit: opts?.limit ?? 100,
      depth: 1,
    });
    if (docs.length === 0) return filterFallback(opts?.category, opts?.limit);
    return docs as InsightListItem[];
  } catch (err) {
    console.warn("[insights] listInsights failed:", (err as Error).message);
    return filterFallback(opts?.category, opts?.limit);
  }
}

export async function getFeaturedInsight(): Promise<InsightListItem | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return null;
    // Editor-pinned hero takes precedence; fall back to the newest article.
    const pinned = await payload.find({
      collection: "insights",
      where: {
        and: [
          { _status: { equals: "published" } },
          { featuredOnInsights: { equals: true } },
        ],
      } as never,
      sort: "-date",
      limit: 1,
      depth: 1,
    });
    if (pinned.docs[0]) return pinned.docs[0] as InsightListItem;
    const latest = await payload.find({
      collection: "insights",
      where: { _status: { equals: "published" } },
      sort: "-date",
      limit: 1,
      depth: 1,
    });
    return (latest.docs[0] as InsightListItem) ?? FALLBACK_INSIGHTS[0] ?? null;
  } catch (err) {
    console.warn("[insights] getFeaturedInsight failed:", (err as Error).message);
    return FALLBACK_INSIGHTS[0] ?? null;
  }
}

export async function getInsightBySlug(
  slug: string,
  opts?: { draft?: boolean },
): Promise<Insight | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return opts?.draft ? null : buildFallbackArticle(slug);

    if (opts?.draft) {
      // Preview: return the latest version (draft included).
      const draftRes = await payload.find({
        collection: "insights",
        draft: true,
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
      });
      if (draftRes.docs[0]) return draftRes.docs[0];
      // No version row yet (content migrated before drafts existed, not yet
      // re-saved) — fall back to the current saved doc so preview isn't a 404.
      // Never the canned placeholder: the editor must see their real content.
      const savedRes = await payload.find({
        collection: "insights",
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
      });
      return savedRes.docs[0] ?? null;
    }

    // Public: published-only.
    const { docs } = await payload.find({
      collection: "insights",
      where: { and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }] },
      limit: 1,
      depth: 2,
    });
    return docs[0] ?? buildFallbackArticle(slug);
  } catch (err) {
    console.warn("[insights] getInsightBySlug failed:", (err as Error).message);
    return opts?.draft ? null : buildFallbackArticle(slug);
  }
}

export async function listInsightSlugs(): Promise<string[]> {
  const fallbackSlugs = FALLBACK_INSIGHTS.map((i) => i.slug);
  try {
    const payload = await getPayloadSafe();
    if (!payload) return fallbackSlugs;
    const { docs } = await payload.find({
      collection: "insights",
      where: { _status: { equals: "published" } },
      limit: 1000,
      depth: 0,
      pagination: false,
    });
    const dbSlugs = docs.map((d) => d.slug);
    // Union DB + fallback so detail routes exist for both real articles and
    // the placeholder ones surfaced on /insights when the CMS is sparse.
    const seen = new Set(dbSlugs);
    return [...dbSlugs, ...fallbackSlugs.filter((s) => !seen.has(s))];
  } catch (err) {
    console.warn("[insights] listInsightSlugs failed:", (err as Error).message);
    return fallbackSlugs;
  }
}
