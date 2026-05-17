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
    const where: Record<string, unknown> = { published: { equals: true } };
    if (opts?.category) {
      where.category = { equals: opts.category };
    }
    const { docs } = await payload.find({
      collection: "insights",
      where: where as never,
      sort: "-date",
      limit: opts?.limit ?? 100,
      depth: 1,
    });
    return docs as InsightListItem[];
  } catch (err) {
    console.warn("[insights] listInsights failed:", (err as Error).message);
    return [];
  }
}

export async function getInsightBySlug(slug: string): Promise<Insight | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return null;
    const { docs } = await payload.find({
      collection: "insights",
      where: {
        and: [{ slug: { equals: slug } }, { published: { equals: true } }],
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

export async function listInsightSlugs(): Promise<string[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const { docs } = await payload.find({
      collection: "insights",
      where: { published: { equals: true } },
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
