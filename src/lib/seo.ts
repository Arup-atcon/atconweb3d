import type { Metadata } from "next";

import type { Media, SiteSetting } from "@/payload-types";

import { mediaUrl } from "./media-url";

/**
 * The one place the site's SEO identity lives.
 *
 * Everything that has to agree on a URL — canonical tags, Open Graph, the
 * sitemap, robots.txt, and JSON-LD `@id`s — resolves it through here. Before
 * this module existed the layout defaulted to atconglobal.com while
 * sitemap/robots defaulted to atcon.com, which meant the sitemap advertised a
 * hostname the pages never claimed as canonical.
 */

/** Public production origin. The canonical hostname, not the Azure hostname. */
const PRODUCTION_ORIGIN = "https://atconglobal.com";

export const SITE_NAME = "Atcon";
export const SITE_LOCALE = "en_US";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/**
 * Origin used for every absolute URL we emit.
 *
 * `NEXT_PUBLIC_SITE_URL` wins when set. Otherwise we fall back to the
 * production origin rather than `NEXT_PUBLIC_SERVER_URL`, because in Azure that
 * variable holds the *.azurewebsites.net hostname — emitting it as a canonical
 * would point Google at the infrastructure host instead of the brand domain.
 *
 * The localhost fallback is gated on a non-production build for a concrete
 * reason: `NEXT_PUBLIC_*` is resolved when a page is rendered, so a production
 * build that ran without `NEXT_PUBLIC_SITE_URL` would otherwise bake
 * `http://localhost:3000` into the canonical tag of every statically
 * prerendered page — a self-inflicted de-indexing that no runtime environment
 * variable can undo. In a production build the brand domain is the only
 * possible answer.
 */
function resolveOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return stripTrailingSlash(explicit);

  if (process.env.NODE_ENV !== "production") {
    // Dev only: use the dev server's own origin so canonicals and OG image
    // URLs resolve against the running instance.
    const server = process.env.NEXT_PUBLIC_SERVER_URL?.trim();
    if (
      server &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(server)
    ) {
      return stripTrailingSlash(server);
    }
  }

  return PRODUCTION_ORIGIN;
}

export const SITE_URL = resolveOrigin();

/**
 * Canonical form of an internal path.
 *
 * `next.config.ts` sets `trailingSlash: true`, so every indexable URL ends in a
 * slash. A canonical without one 308-redirects, which wastes crawl budget and
 * makes the canonical disagree with the URL actually served.
 */
export function canonicalPath(path: string): string {
  if (!path || path === "/") return "/";
  const withLeading = path.startsWith("/") ? path : `/${path}`;
  const [pathname, query] = withLeading.split("?");
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return query ? `${normalized}?${query}` : normalized;
}

/**
 * Brand hosts that have appeared as wrong canonicals / OG image origins in
 * prod (sitemap on atcon.com, media on atcon.io). Map them back onto SITE_URL
 * so share cards and Google agree on https://atconglobal.com.
 * External hosts (Azure Blob, LinkedIn, etc.) are left alone.
 */
const LEGACY_BRAND_HOSTS = new Set([
  "atcon.com",
  "www.atcon.com",
  "atcon.io",
  "www.atcon.io",
  "www.atconglobal.com",
  "atconglobal.com",
]);

/** Absolute URL for an internal path or an already-absolute asset URL. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    try {
      const parsed = new URL(path);
      const host = parsed.hostname.toLowerCase();
      // Keep non-brand absolutes (blob.core.windows.net, CDNs).
      if (!LEGACY_BRAND_HOSTS.has(host)) return path;
      // Re-home brand-domain assets onto the single canonical origin.
      return `${SITE_URL}${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return path;
    }
  }
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Absolute canonical URL for an internal path. */
export function canonicalUrl(path: string): string {
  return absoluteUrl(canonicalPath(path));
}

/* ------------------------------------------------------------------ */
/* Open Graph images                                                   */
/* ------------------------------------------------------------------ */

export type OgImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

/**
 * Turn a Payload upload field into an OG image entry.
 *
 * Dimensions matter: crawlers that don't fetch the image (and LinkedIn's
 * cache in particular) rely on the declared width/height to decide whether to
 * render a large card or a thumbnail.
 */
export function ogImageFrom(
  upload: unknown,
  alt?: string,
): OgImage | undefined {
  const url = mediaUrl(upload);
  if (!url) return undefined;
  const m = upload as Partial<Media>;
  return {
    url: absoluteUrl(url),
    width: typeof m?.width === "number" ? m.width : undefined,
    height: typeof m?.height === "number" ? m.height : undefined,
    alt: alt ?? (typeof m?.alt === "string" && m.alt ? m.alt : undefined),
  };
}

type SeoDefaults = NonNullable<SiteSetting["seoDefaults"]>;

/**
 * The short brand name for `og:site_name`, `WebSite.name` and share-card alt
 * text. Editors set it in Site Settings → SEO; `SITE_NAME` is the fallback for
 * a cold DB, not the source of truth.
 */
export function siteName(settings: SiteSetting | null): string {
  const seo = (settings?.seoDefaults ?? {}) as SeoDefaults;
  return seo.siteName?.trim() || SITE_NAME;
}

/** Site-wide fallback share image, if an editor uploaded one. */
export function defaultOgImage(
  settings: SiteSetting | null,
): OgImage | undefined {
  const seo = (settings?.seoDefaults ?? {}) as SeoDefaults;
  return ogImageFrom(
    seo.ogImage,
    `${siteName(settings)} — ${seo.defaultTitle ?? ""}`.trim(),
  );
}

/* ------------------------------------------------------------------ */
/* Per-page SEO group                                                  */
/* ------------------------------------------------------------------ */

/**
 * Shape of the `seo` group every page global and the Pages collection carries.
 *
 * Declared structurally rather than pulled from `payload-types` because the
 * groups are not identical: Pages uses `metaTitle`/`metaDescription` (its
 * fields predate the page globals) while the globals use `title`/`description`.
 * One reader over both keeps the call sites uniform.
 */
export type SeoGroup = {
  title?: string | null;
  description?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImage?: unknown;
  noIndex?: boolean | null;
};

/** Normalize either naming convention into `{ title, description }`. */
export function readSeoGroup(value: unknown): {
  title?: string;
  description?: string;
  ogImage?: unknown;
  noIndex: boolean;
} {
  const seo = (value ?? {}) as SeoGroup;
  const title = (seo.title ?? seo.metaTitle ?? "").trim();
  const description = (seo.description ?? seo.metaDescription ?? "").trim();
  return {
    title: title || undefined,
    description: description || undefined,
    ogImage: seo.ogImage,
    noIndex: Boolean(seo.noIndex),
  };
}

/* ------------------------------------------------------------------ */
/* Metadata builder                                                    */
/* ------------------------------------------------------------------ */

export type PageMetadataInput = {
  /** Internal path of the page, e.g. "/career" — normalized for you. */
  path: string;
  /** Page title. Runs through the layout's "%s — Atcon" template. */
  title?: string;
  /**
   * Use the title verbatim instead of through the template. For titles that
   * already carry the brand, so we never ship "Careers — ATCON — Atcon".
   */
  titleAbsolute?: boolean;
  description?: string;
  /** Page-specific share image; falls back to the site default card. */
  image?: OgImage;
  /** Site Settings, used for the default share image. Optional. */
  settings?: SiteSetting | null;
  /** Keep the page out of search results (still crawled for links). */
  noIndex?: boolean;
  /** "website" for pages, "article" for insights. */
  ogType?: "website" | "article";
  /** Extra Open Graph fields for articles. */
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
    section?: string;
    tags?: string[];
  };
};

/**
 * Build a page's Metadata with the pieces that are easy to forget: a canonical
 * URL, an absolute `og:url`, a share image, and explicit robots directives.
 *
 * Anything omitted here is inherited from the root layout, which is why this
 * never spells out siteName/locale/twitter card.
 */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const {
    path,
    title,
    titleAbsolute,
    description,
    image,
    settings,
    noIndex,
    ogType = "website",
    article,
  } = input;

  const url = canonicalUrl(path);
  const share = image ?? defaultOgImage(settings ?? null);
  const twitterHandle = (
    (settings?.seoDefaults ?? {}) as { twitterHandle?: string | null }
  ).twitterHandle?.trim();

  /* `siteName`, `locale`, and the Twitter handle are repeated here even though
     the root layout already declares them. Next.js merges metadata shallowly:
     an `openGraph` (or `twitter`) object on a page REPLACES the layout's
     wholesale rather than merging field by field, so anything not restated here
     silently disappears from that page's tags. */
  const metadata: Metadata = {
    alternates: { canonical: canonicalPath(path) },
    openGraph: {
      type: ogType,
      siteName: siteName(settings ?? null),
      locale: SITE_LOCALE,
      url,
      title,
      description,
      ...(share ? { images: [share] } : {}),
      ...(ogType === "article" && article
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.authors,
            section: article.section,
            tags: article.tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(share ? { images: [share.url] } : {}),
      ...(twitterHandle ? { site: twitterHandle, creator: twitterHandle } : {}),
    },
  };

  if (title) {
    metadata.title = titleAbsolute ? { absolute: title } : title;
  }
  if (description) metadata.description = description;

  if (noIndex) {
    // Still `follow`: we want link equity to flow out of an unlisted page.
    metadata.robots = { index: false, follow: true };
  }

  // Absolute title/description already restated on openGraph/twitter for
  // crawlers that only read those tags.
  return metadata;
}

/* ------------------------------------------------------------------ */
/* JSON-LD                                                             */
/* ------------------------------------------------------------------ */

export type JsonLdGraph = Record<string, unknown>;

/**
 * Stable `@id`s so separate JSON-LD blocks describe one entity instead of
 * several. Google merges nodes across a page by `@id`.
 */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Non-empty social profile URLs an editor configured, for `sameAs`. */
function socialProfiles(settings: SiteSetting | null): string[] {
  const seo = (settings?.seoDefaults ?? {}) as SeoDefaults & {
    linkedinUrl?: string | null;
    xUrl?: string | null;
  };
  return [seo.linkedinUrl, seo.xUrl]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((v): v is string => Boolean(v));
}

/**
 * The company. Contact details are read from the footer fields rather than
 * duplicated into an SEO-only group — editors keep one address, and structured
 * data can never drift from what the page shows.
 */
function footerContact(settings: SiteSetting | null): {
  email?: string;
  telephone?: string;
  streetAddress?: string;
  addressLocality?: string;
} {
  const footer = settings?.footer ?? {};
  return {
    email: footer.email?.trim() || undefined,
    telephone: footer.primaryPhone?.trim() || undefined,
    streetAddress: footer.address?.trim() || undefined,
    addressLocality: footer.addressLabel?.trim() || undefined,
  };
}

/**
 * The logo Google may show for the brand in Search and the knowledge panel.
 *
 * Google renders it on a purely white background and wants at least 112x112,
 * square for the knowledge panel. The bundled `/assets/atcon-logo.svg` is a
 * white-filled 131x22 lockup built for the site's dark header — invisible on
 * white and under the size floor — so it is only a last resort here. Editors
 * should upload a dark, square mark in Site Settings → SEO.
 *
 * Declaring width/height when the upload has them lets Google check the size
 * floor without fetching the file.
 */
export function organizationLogo(settings: SiteSetting | null): JsonLdGraph {
  const seo = (settings?.seoDefaults ?? {}) as SeoDefaults;
  const header = settings?.header ?? {};
  const upload = seo.organizationLogo ?? header.logo;

  const url = mediaUrl(upload);
  if (!url) {
    return {
      "@type": "ImageObject",
      url: absoluteUrl("/assets/atcon-logo.svg"),
    };
  }

  const media = upload as Partial<Media>;
  return {
    "@type": "ImageObject",
    url: absoluteUrl(url),
    contentUrl: absoluteUrl(url),
    ...(typeof media?.width === "number" ? { width: media.width } : {}),
    ...(typeof media?.height === "number" ? { height: media.height } : {}),
  };
}

export function organizationSchema(settings: SiteSetting | null): JsonLdGraph {
  const seo = (settings?.seoDefaults ?? {}) as SeoDefaults & {
    organizationName?: string | null;
  };
  const contact = footerContact(settings);
  const sameAs = socialProfiles(settings);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: seo.organizationName?.trim() || "Atcon Global",
    alternateName: siteName(settings),
    url: `${SITE_URL}/`,
    logo: organizationLogo(settings),
    ...(seo.defaultDescription?.trim()
      ? { description: seo.defaultDescription.trim() }
      : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.telephone ? { telephone: contact.telephone } : {}),
    ...(contact.streetAddress
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: contact.streetAddress,
            ...(contact.addressLocality
              ? { addressLocality: contact.addressLocality }
              : {}),
          },
        }
      : {}),
    ...(contact.email || contact.telephone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            ...(contact.email ? { email: contact.email } : {}),
            ...(contact.telephone ? { telephone: contact.telephone } : {}),
            availableLanguage: ["English"],
          },
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** The site itself, tying every page back to the publisher. */
export function websiteSchema(settings: SiteSetting | null): JsonLdGraph {
  const seo = (settings?.seoDefaults ?? {}) as SeoDefaults;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: siteName(settings),
    ...(seo.defaultDescription?.trim()
      ? { description: seo.defaultDescription.trim() }
      : {}),
    inLanguage: "en",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export type Breadcrumb = { name: string; path: string };

/**
 * Breadcrumb trail. Google renders this as the path shown under a result
 * instead of a bare URL, and it's the only way a nested article shows its
 * section in the SERP.
 */
export function breadcrumbSchema(items: Breadcrumb[]): JsonLdGraph {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export type ArticleSchemaInput = {
  path: string;
  headline: string;
  description?: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  section?: string;
  keywords?: string[];
  wordCount?: number;
};

export function articleSchema(input: ArticleSchemaInput): JsonLdGraph {
  const url = canonicalUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: input.headline,
    ...(input.description ? { description: input.description } : {}),
    ...(input.image ? { image: [absoluteUrl(input.image)] } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.authorName
      ? { author: { "@type": "Person", name: input.authorName } }
      : { author: { "@id": ORGANIZATION_ID } }),
    publisher: { "@id": ORGANIZATION_ID },
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    ...(input.wordCount ? { wordCount: input.wordCount } : {}),
    isAccessibleForFree: true,
    inLanguage: "en",
  };
}

/** Generic page node, used where no richer type applies. */
export function webPageSchema(input: {
  path: string;
  name: string;
  description?: string;
  type?: "WebPage" | "CollectionPage" | "ContactPage" | "AboutPage";
}): JsonLdGraph {
  const url = canonicalUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": input.type ?? "WebPage",
    "@id": url,
    url,
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    inLanguage: "en",
  };
}

export type FaqEntry = { question: string; answer: string };

/**
 * FAQ rich result. Only emit this when the questions and answers are visible
 * on the page — Google treats hidden FAQ markup as a structured-data
 * violation, and the answers here come from the rendered FAQ block.
 */
export function faqSchema(entries: FaqEntry[]): JsonLdGraph {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((e) => ({
      "@type": "Question",
      name: e.question,
      acceptedAnswer: { "@type": "Answer", text: e.answer },
    })),
  };
}

export type JobPostingInput = {
  id: string | number;
  title: string;
  description: string;
  department?: string;
  location?: string;
  datePosted?: string;
};

/**
 * `JobPosting` for Google Jobs. Deliberately conservative: we emit only fields
 * the CMS actually holds. Google requires `datePosted` and `description`, and
 * warns on a missing `validThrough`, so postings without a real date are
 * filtered out by the caller rather than given an invented one.
 *
 * A location string of "Remote" maps to `TELECOMMUTE` + a country-level
 * applicantLocationRequirement, which is what Google's remote-job guidance
 * asks for; anything else is treated as a physical address.
 */
export function jobPostingSchema(
  job: JobPostingInput,
  settings: SiteSetting | null,
): JsonLdGraph {
  const isRemote = /remote/i.test(job.location ?? "");
  const contact = footerContact(settings);

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "@id": `${canonicalUrl("/career")}#job-${job.id}`,
    title: job.title,
    description: job.description,
    ...(job.datePosted ? { datePosted: job.datePosted } : {}),
    ...(job.department ? { occupationalCategory: job.department } : {}),
    employmentType: "FULL_TIME",
    hiringOrganization: { "@id": ORGANIZATION_ID },
    directApply: true,
    ...(isRemote
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: {
            "@type": "Country",
            name: "Worldwide",
          },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.location || contact.addressLocality || "",
              ...(contact.streetAddress
                ? { streetAddress: contact.streetAddress }
                : {}),
            },
          },
        }),
  };
}
