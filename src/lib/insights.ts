import { getPayload } from "payload";
import config from "@payload-config";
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

export async function listInsights(opts?: {
  category?: InsightCategory;
  limit?: number;
}): Promise<InsightListItem[]> {
  const payload = await getPayload({ config });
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
}

export async function getInsightBySlug(slug: string): Promise<Insight | null> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "insights",
    where: {
      and: [{ slug: { equals: slug } }, { published: { equals: true } }],
    },
    limit: 1,
    depth: 2,
  });
  return docs[0] ?? null;
}

export async function listInsightSlugs(): Promise<string[]> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "insights",
    where: { published: { equals: true } },
    limit: 1000,
    depth: 0,
    pagination: false,
  });
  return docs.map((d) => d.slug);
}
