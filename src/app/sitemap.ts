import type { MetadataRoute } from "next";

import {
  getCareerPage,
  getContactPage,
  getHomePage,
  getInsightsPage,
  getPrivacyPolicy,
} from "@/lib/cms";
import { listInsightsForSitemap } from "@/lib/insights";
import { listPagesForSitemap } from "@/lib/pages";
import { canonicalUrl, readSeoGroup } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * XML sitemap for the public site.
 *
 * Two things this gets right that the previous version did not:
 *
 * 1. Every URL goes through `canonicalUrl`, so it carries the trailing slash
 *    `next.config.ts` enforces and the hostname the pages declare as canonical.
 *    Listing `/insights` when the site serves `/insights/` advertised a URL
 *    that 308-redirects, which wastes crawl budget on every entry.
 * 2. It lists the whole site. Previously only /insights and its articles were
 *    included — the home, career, contact, and privacy pages were absent, as
 *    was every page built with the Pages block builder.
 *
 * Pages an editor has flagged `seo.noIndex` are omitted: a sitemap is a list of
 * URLs we're asking Google to index, so it must agree with the robots meta tag
 * on the page itself.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [home, insightsPage, career, contact, privacy, insights, pages] =
    await Promise.all([
      getHomePage(),
      getInsightsPage(),
      getCareerPage(),
      getContactPage(),
      getPrivacyPolicy(),
      listInsightsForSitemap(),
      listPagesForSitemap(),
    ]);

  const now = new Date();
  const updated = (doc: { updatedAt?: string | null } | null): Date =>
    doc?.updatedAt ? new Date(doc.updatedAt) : now;

  /* Reads the `seo` group structurally, because the globals and the Pages
     collection name their fields differently (title/description vs
     metaTitle/metaDescription). */
  const indexable = (doc: { seo?: unknown } | null) =>
    !readSeoGroup(doc?.seo).noIndex;

  const entries: MetadataRoute.Sitemap = [];

  if (indexable(home)) {
    entries.push({
      url: canonicalUrl("/"),
      lastModified: updated(home),
      changeFrequency: "weekly",
      priority: 1,
    });
  }
  if (indexable(insightsPage)) {
    // The listing changes whenever any article does, not just when an editor
    // touches the Insights Page global.
    const newestArticle = insights.reduce<number>(
      (max, i) =>
        i.updatedAt ? Math.max(max, new Date(i.updatedAt).getTime()) : max,
      0,
    );
    entries.push({
      url: canonicalUrl("/insights"),
      lastModified: newestArticle
        ? new Date(Math.max(newestArticle, updated(insightsPage).getTime()))
        : updated(insightsPage),
      changeFrequency: "daily",
      priority: 0.8,
    });
  }
  if (indexable(career)) {
    entries.push({
      url: canonicalUrl("/career"),
      lastModified: updated(career),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  if (indexable(contact)) {
    entries.push({
      url: canonicalUrl("/contact-us"),
      lastModified: updated(contact),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  // Editor-composed pages from the Pages block builder.
  for (const page of pages) {
    if (!indexable(page)) continue;
    entries.push({
      url: canonicalUrl(`/${page.slug}`),
      lastModified: page.updatedAt ? new Date(page.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  // Articles, newest first — mirrors the order of the listing page.
  for (const insight of insights) {
    entries.push({
      url: canonicalUrl(`/insights/${insight.slug}`),
      lastModified: insight.updatedAt ? new Date(insight.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  // Legal pages last: indexable, but never what we want ranked.
  if (indexable(privacy)) {
    entries.push({
      url: canonicalUrl("/privacy-policy"),
      lastModified: updated(privacy),
      changeFrequency: "yearly",
      priority: 0.3,
    });
  }

  return entries;
}
