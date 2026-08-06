import { getPayloadSafe } from "@/lib/payload-safe";
import type { Page } from "@/payload-types";

// Mirrors the Insights fetchers: published-only by default, full latest draft
// when `draft` is set (Live Preview). Tolerates a missing DB at build time.

export async function getPageBySlug(
  slug: string,
  opts?: { draft?: boolean },
): Promise<Page | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return null;

    if (opts?.draft) {
      const draftRes = await payload.find({
        collection: "pages",
        draft: true,
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
      });
      if (draftRes.docs[0]) return draftRes.docs[0] as Page;
      // No version yet — fall back to the saved doc so preview isn't a 404.
      const savedRes = await payload.find({
        collection: "pages",
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
      });
      return (savedRes.docs[0] as Page) ?? null;
    }

    const { docs } = await payload.find({
      collection: "pages",
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }],
      },
      limit: 1,
      depth: 2,
    });
    return (docs[0] as Page) ?? null;
  } catch (err) {
    console.warn("[pages] getPageBySlug failed:", (err as Error).message);
    return null;
  }
}

/**
 * Published pages as `{ slug, updatedAt, seo }` for the sitemap. `seo` comes
 * along so the sitemap can skip pages an editor marked noIndex without a second
 * query per page.
 */
export async function listPagesForSitemap(): Promise<
  { slug: string; updatedAt: string; seo?: Page["seo"] }[]
> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const { docs } = await payload.find({
      collection: "pages",
      where: { _status: { equals: "published" } },
      sort: "slug",
      limit: 5000,
      depth: 0,
      pagination: false,
    });
    return (docs as Page[])
      .filter((d) => d.slug)
      .map((d) => ({
        slug: d.slug as string,
        updatedAt: d.updatedAt,
        seo: d.seo,
      }));
  } catch (err) {
    console.warn("[pages] listPagesForSitemap failed:", (err as Error).message);
    return [];
  }
}

export async function listPageSlugs(): Promise<string[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const { docs } = await payload.find({
      collection: "pages",
      where: { _status: { equals: "published" } },
      limit: 1000,
      depth: 0,
      pagination: false,
    });
    return docs.map((d) => d.slug).filter(Boolean) as string[];
  } catch (err) {
    console.warn("[pages] listPageSlugs failed:", (err as Error).message);
    return [];
  }
}
