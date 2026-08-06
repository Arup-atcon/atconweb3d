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
  | "author"
>;

export const INSIGHT_CATEGORIES: { value: InsightCategory; label: string }[] = [
  { value: "ai", label: "AI" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "finance", label: "Finance" },
  { value: "healthcare", label: "Healthcare" },
  { value: "strategy", label: "Strategy" },
  { value: "ecommerce", label: "eCommerce" },
  { value: "engineering", label: "Engineering" },
];

// All reads tolerate DB-unreachable (CI builds, outages) by returning empty
// values — pages render honest empty states, never canned placeholder content.

export async function listInsights(opts?: {
  category?: InsightCategory;
  limit?: number;
  draft?: boolean;
}): Promise<InsightListItem[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const where: Record<string, unknown> = opts?.draft
      ? {}
      : { _status: { equals: "published" } };
    if (opts?.category) {
      where.category = { equals: opts.category };
    }
    const { docs } = await payload.find({
      collection: "insights",
      where: (Object.keys(where).length ? where : undefined) as never,
      sort: "-date",
      limit: opts?.limit ?? 100,
      depth: 1,
      draft: Boolean(opts?.draft),
      overrideAccess: Boolean(opts?.draft),
    });
    return docs as InsightListItem[];
  } catch (err) {
    console.warn("[insights] listInsights failed:", (err as Error).message);
    return [];
  }
}

export async function getFeaturedInsight(opts?: {
  draft?: boolean;
}): Promise<InsightListItem | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return null;
    const draft = Boolean(opts?.draft);
    const publishedClause = draft
      ? null
      : { _status: { equals: "published" as const } };
    // Editor-pinned hero takes precedence; fall back to the newest article.
    const pinnedWhere = publishedClause
      ? {
          and: [publishedClause, { featuredOnInsights: { equals: true } }],
        }
      : { featuredOnInsights: { equals: true } };
    const pinned = await payload.find({
      collection: "insights",
      where: pinnedWhere as never,
      sort: "-date",
      limit: 1,
      depth: 1,
      draft,
      overrideAccess: draft,
    });
    if (pinned.docs[0]) return pinned.docs[0] as InsightListItem;
    const latest = await payload.find({
      collection: "insights",
      where: (publishedClause ?? undefined) as never,
      sort: "-date",
      limit: 1,
      depth: 1,
      draft,
      overrideAccess: draft,
    });
    return (latest.docs[0] as InsightListItem) ?? null;
  } catch (err) {
    console.warn(
      "[insights] getFeaturedInsight failed:",
      (err as Error).message,
    );
    return null;
  }
}

export async function getInsightBySlug(
  slug: string,
  opts?: { draft?: boolean },
): Promise<Insight | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return null;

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
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }],
      },
      limit: 1,
      depth: 2,
    });
    return docs[0] ?? null;
  } catch (err) {
    console.warn("[insights] getInsightBySlug failed:", (err as Error).message);
    return null;
  }
}

/**
 * Published articles as `{ slug, updatedAt }`, newest first — the minimum the
 * sitemap needs. `depth: 0` skips joining media/authors, which the sitemap
 * never reads.
 */
export async function listInsightsForSitemap(): Promise<
  { slug: string; updatedAt: string }[]
> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const { docs } = await payload.find({
      collection: "insights",
      where: { _status: { equals: "published" } },
      sort: "-date",
      limit: 5000,
      depth: 0,
      pagination: false,
    });
    return docs
      .filter((d) => d.slug)
      .map((d) => ({ slug: d.slug, updatedAt: d.updatedAt }));
  } catch (err) {
    console.warn(
      "[insights] listInsightsForSitemap failed:",
      (err as Error).message,
    );
    return [];
  }
}

export async function listInsightSlugs(): Promise<string[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const { docs } = await payload.find({
      collection: "insights",
      where: { _status: { equals: "published" } },
      limit: 1000,
      depth: 0,
      pagination: false,
    });
    return docs.map((d) => d.slug);
  } catch (err) {
    console.warn("[insights] listInsightSlugs failed:", (err as Error).message);
    return [];
  }
}
