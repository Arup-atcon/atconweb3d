import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";

import { JsonLd } from "@/components/JsonLd";
import PreviewListener from "@/components/PreviewListener";
import { getSiteSettings } from "@/lib/cms";
import {
  articleSchema,
  breadcrumbSchema,
  buildPageMetadata,
  canonicalUrl,
  ogImageFrom,
} from "@/lib/seo";
import { shareTargets } from "@/lib/share-links";
import { RichText } from "@/lib/payload-richtext";
import { buildToc } from "@/lib/insights-toc";
import {
  INSIGHT_CATEGORIES,
  getInsightBySlug,
  listInsightSlugs,
} from "@/lib/insights";
import type { Media } from "@/payload-types";

import styles from "./page.module.css";
import { StickyToc } from "./_components/StickyToc";

export const revalidate = 60;

/* KNOWN LIMITATION — unknown /insights/<slug> uses notFound(). Segment
   not-found.tsx is noindex. Prefer hard 404 for SEO when possible; body
   notFound() is the App Router contract for missing CMS docs. */

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await listInsightSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [insight, settings] = await Promise.all([
    getInsightBySlug(slug),
    getSiteSettings(),
  ]);
  // Unknown slug: 404s in the page body, so keep it out of the index.
  if (!insight) {
    return {
      title: "Insight not found",
      robots: { index: false, follow: true },
    };
  }

  const authorName =
    insight.author && typeof insight.author === "object"
      ? (insight.author.name ?? undefined)
      : undefined;

  return buildPageMetadata({
    path: `/insights/${slug}`,
    title: insight.title,
    description: insight.excerpt?.trim() || undefined,
    image: ogImageFrom(insight.coverImage, insight.title),
    settings,
    ogType: "article",
    article: {
      publishedTime: insight.date,
      modifiedTime: insight.updatedAt,
      authors: authorName ? [authorName] : undefined,
      section: categoryLabel(insight.category),
      tags: insight.tags?.map((t) => t.label).filter(Boolean) as
        | string[]
        | undefined,
    },
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function categoryLabel(value: string): string {
  return INSIGHT_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

const SOCIAL_ASSETS: Record<
  "linkedin" | "x" | "instagram" | "facebook",
  string
> = {
  linkedin: "/assets/insights/linkedin.svg",
  x: "/assets/insights/x.svg",
  instagram: "/assets/insights/instagram.svg",
  facebook: "/assets/insights/facebook.svg",
};

function SocialIcon({
  name,
}: {
  name: "linkedin" | "x" | "instagram" | "facebook";
}) {
  return (
    <Image
      src={SOCIAL_ASSETS[name]}
      alt=""
      width={32}
      height={32}
      aria-hidden="true"
    />
  );
}

export default async function InsightDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const insight = await getInsightBySlug(slug, { draft: isDraft });
  if (!insight) notFound();

  const cover =
    insight.coverImage && typeof insight.coverImage === "object"
      ? (insight.coverImage as Media)
      : null;

  const author =
    insight.author && typeof insight.author === "object"
      ? insight.author
      : null;
  const avatar =
    author?.avatar && typeof author.avatar === "object"
      ? (author.avatar as Media)
      : null;

  const toc = buildToc(insight.body);
  const tags = insight.tags ?? [];

  return (
    <article className={styles.article}>
      {/* Article rich result: byline, publish/update dates, and the section
          shown in the SERP. `publisher` and `author` reference the Organization
          node emitted once in the site layout. */}
      <JsonLd
        data={[
          articleSchema({
            path: `/insights/${slug}`,
            headline: insight.title,
            description: insight.excerpt?.trim() || undefined,
            image: cover?.url ?? undefined,
            datePublished: insight.date,
            dateModified: insight.updatedAt,
            authorName: author?.name ?? undefined,
            section: categoryLabel(insight.category),
            keywords: tags.map((t) => t.label).filter(Boolean) as string[],
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
            { name: insight.title, path: `/insights/${slug}` },
          ]),
        ]}
      />
      {isDraft ? <PreviewListener /> : null}
      <header className={styles.hero}>
        {cover?.url ? (
          <div className={styles.heroImage}>
            <Image
              src={cover.url}
              alt={cover.alt || insight.title}
              fill
              priority
              className={styles.image}
              sizes="100vw"
            />
            <div className={styles.heroOverlay} aria-hidden="true" />
          </div>
        ) : (
          <div className={styles.heroFallback} aria-hidden="true" />
        )}
        <div className={styles.heroInner}>
          <Link
            href="/insights/"
            className={styles.heroBadge}
            aria-label="Back to insights"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className={styles.heroText}>
            <p className={`${styles.heroEyebrow} uppercase`}>
              {insight.readTime ? `${insight.readTime} min read` : null}
              {insight.readTime ? <span aria-hidden="true"> • </span> : null}
              {categoryLabel(insight.category)}
            </p>
            <h1 className={styles.heroTitle}>{insight.title}</h1>
          </div>
        </div>
      </header>

      <section className={styles.metaStrip}>
        <div className={styles.metaInner}>
          <div className={styles.author}>
            <div className={styles.avatar}>
              {avatar?.url ? (
                <Image
                  src={avatar.url}
                  alt={avatar.alt || author?.name || "Author"}
                  width={156}
                  height={156}
                  className={styles.avatarImg}
                />
              ) : (
                <div className={styles.avatarFallback}>
                  {(author?.name ?? "A").slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div className={styles.metaBlock}>
              <span className={styles.metaLabel}>
                {author?.name ?? "Atcon Team"}
              </span>
              <span className={styles.metaValue}>
                {author?.role ?? "Author"}
              </span>
            </div>
          </div>

          <div className={styles.metaRight}>
            <div className={styles.metaBlock}>
              <span className={styles.metaLabel}>Published</span>
              <span className={styles.metaValue}>
                {formatDate(insight.date)}
              </span>
            </div>
            <div className={styles.metaBlock}>
              <span className={styles.metaLabel}>Share this on</span>
              <div className={styles.share}>
                {shareTargets(
                  canonicalUrl(`/insights/${insight.slug}/`),
                  insight.title,
                ).map((target) => (
                  <a
                    key={target.name}
                    aria-label={target.label}
                    href={target.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SocialIcon name={target.name} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.body}>
        <div className={styles.bodyInner}>
          {toc.length > 0 ? <StickyToc items={toc} /> : null}

          <main className={styles.content}>
            {tags.length > 0 ? (
              <ul className={styles.tagRow}>
                {tags.map((t, i) => (
                  <li key={i} className={styles.tag}>
                    {t.label}
                  </li>
                ))}
              </ul>
            ) : null}

            {tags.length > 0 ? <hr className={styles.divider} /> : null}

            {insight.excerpt ? (
              <p className={styles.lead}>{insight.excerpt}</p>
            ) : null}

            <div className={styles.richText}>
              <RichText body={insight.body} />
            </div>
          </main>
        </div>
      </div>
    </article>
  );
}
