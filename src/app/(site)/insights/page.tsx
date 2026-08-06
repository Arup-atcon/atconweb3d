import type { Metadata } from "next";
import { draftMode } from "next/headers";

import {
  INSIGHT_CATEGORIES,
  getFeaturedInsight,
  listInsights,
  type InsightCategory,
} from "@/lib/insights";
import { getInsightsPage, getSiteSettings, mediaUrl } from "@/lib/cms";
import { getInsightsCopy } from "@/lib/site-settings";
import PreviewListener from "@/components/PreviewListener";
import { JsonLd } from "@/components/JsonLd";
import {
  breadcrumbSchema,
  buildPageMetadata,
  canonicalUrl,
  ogImageFrom,
  readSeoGroup,
  webPageSchema,
} from "@/lib/seo";

import { InsightsHero } from "./_components/InsightsHero";
import { CategoryFilter } from "./_components/CategoryFilter";
import { InsightCard } from "./_components/InsightCard";
import { InsightGrid } from "./_components/InsightGrid";
import { ResourcesSection } from "./_components/ResourcesSection";
import { NewsletterSection } from "./_components/NewsletterSection";
import { InsightsPageTint } from "./_components/InsightsPageTint";

export const revalidate = 60;

const DEFAULT_DESC =
  "Sharper thinking for the AI-native enterprise. Articles, guides, and tools on AI, digital transformation, and technology strategy from Atcon.";

/**
 * The category filter is a query string on this same route, which would give
 * Google seven near-duplicate listing pages. Filtered views therefore point
 * their canonical at the unfiltered page and drop out of the index, while the
 * articles themselves stay indexable on their own URLs.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}): Promise<Metadata> {
  const { isEnabled: isDraft } = await draftMode();
  const [page, settings, params, copy] = await Promise.all([
    getInsightsPage({ draft: isDraft }),
    getSiteSettings(),
    searchParams,
    getInsightsCopy(),
  ]);
  const seo = readSeoGroup(page?.seo);
  const activeCategory = parseCategory(params.category);
  const categoryLabel = activeCategory
    ? copy.categories.find((c) => c.value === activeCategory)?.label
    : null;

  return buildPageMetadata({
    path: "/insights",
    title: categoryLabel
      ? `${categoryLabel} insights`
      : (seo.title ?? "Insights"),
    description: seo.description ?? DEFAULT_DESC,
    image: ogImageFrom(seo.ogImage),
    noIndex: seo.noIndex || Boolean(activeCategory),
    settings,
  });
}

const VALID_CATEGORIES = new Set<InsightCategory>(
  INSIGHT_CATEGORIES.map((c) => c.value),
);

function parseCategory(
  value: string | string[] | undefined,
): InsightCategory | null {
  if (!value) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  return VALID_CATEGORIES.has(raw as InsightCategory)
    ? (raw as InsightCategory)
    : null;
}

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { isEnabled: isDraft } = await draftMode();
  const params = await searchParams;
  const activeCategory = parseCategory(params.category);

  const [featured, filteredInsights, page, copy] = await Promise.all([
    getFeaturedInsight({ draft: isDraft }),
    listInsights(
      activeCategory
        ? { category: activeCategory, limit: 100, draft: isDraft }
        : { limit: 100, draft: isDraft },
    ),
    getInsightsPage({ draft: isDraft }),
    getInsightsCopy(),
  ]);

  const rest = featured
    ? filteredInsights.filter((i) => i.id !== featured.id)
    : filteredInsights;

  /* Ordered list of the articles on this page, so crawlers can see the
     collection's members and their order without parsing the card markup.
     Emitted only for the unfiltered view — the filtered ones are noindex. */
  const listed = featured ? [featured, ...rest] : rest;
  const itemList = activeCategory
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "@id": `${canonicalUrl("/insights")}#articles`,
        itemListOrder: "https://schema.org/ItemListOrderDescending",
        numberOfItems: listed.length,
        itemListElement: listed.map((insight, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: canonicalUrl(`/insights/${insight.slug}`),
          name: insight.title,
        })),
      };

  return (
    <div className="insights-page">
      {isDraft ? <PreviewListener /> : null}
      <JsonLd
        data={[
          webPageSchema({
            path: "/insights",
            name: page?.seo?.title?.trim() || "Insights",
            description: page?.seo?.description?.trim() || DEFAULT_DESC,
            type: "CollectionPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
          ]),
          ...(itemList ? [itemList] : []),
        ]}
      />
      <div className="insights-page__tint" aria-hidden="true" />
      <InsightsPageTint />
      <InsightsHero
        title={page?.hero?.title?.trim() || undefined}
        subtitle={page?.hero?.subtitle?.trim() || undefined}
        videoUrl={
          mediaUrl((page?.hero as { video?: unknown } | undefined)?.video) ||
          undefined
        }
      />
      <div className="site-container insights-page__body">
        {featured ? <InsightCard insight={featured} featured /> : null}
        <CategoryFilter
          active={activeCategory}
          categories={copy.categories}
          allLabel={copy.allCategoriesLabel}
        />
        <InsightGrid insights={rest} />
      </div>
      <div className="insights-page-end" />
      <ResourcesSection draft={isDraft} />
      <NewsletterSection draft={isDraft} />
    </div>
  );
}
