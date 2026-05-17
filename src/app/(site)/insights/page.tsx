import type { Metadata } from "next";

import { INSIGHT_CATEGORIES, listInsights, type InsightCategory } from "@/lib/insights";

import { InsightsHero } from "./_components/InsightsHero";
import { CategoryFilter } from "./_components/CategoryFilter";
import { InsightCard } from "./_components/InsightCard";
import { InsightGrid } from "./_components/InsightGrid";
import { ResourcesSection } from "./_components/ResourcesSection";
import { NewsletterSection } from "./_components/NewsletterSection";
import { InsightsPageTint } from "./_components/InsightsPageTint";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Sharper thinking for the AI-native enterprise. Articles, guides, and tools on AI, digital transformation, and technology strategy from Atcon.",
};

const VALID_CATEGORIES = new Set<InsightCategory>(
  INSIGHT_CATEGORIES.map((c) => c.value),
);

function parseCategory(value: string | string[] | undefined): InsightCategory | null {
  if (!value) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  return VALID_CATEGORIES.has(raw as InsightCategory) ? (raw as InsightCategory) : null;
}

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const activeCategory = parseCategory(params.category);

  const [latestForFeatured, filteredInsights] = await Promise.all([
    listInsights({ limit: 1 }),
    listInsights(
      activeCategory ? { category: activeCategory, limit: 100 } : { limit: 100 },
    ),
  ]);

  const featured = latestForFeatured[0] ?? null;
  const rest = featured
    ? filteredInsights.filter((i) => i.id !== featured.id)
    : filteredInsights;

  return (
    <div className="insights-page">
      <div className="insights-page__tint" aria-hidden="true" />
      <InsightsPageTint />
      <InsightsHero />
      <div className="site-container insights-page__body">
        {featured ? <InsightCard insight={featured} featured /> : null}
        <CategoryFilter active={activeCategory} />
        <InsightGrid insights={rest} />
      </div>
      <div className="insights-page-end" />
      <ResourcesSection />
      <NewsletterSection />
    </div>
  );
}
