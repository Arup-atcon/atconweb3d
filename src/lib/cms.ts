import { cache } from "react";

import type {
  CareerPage,
  CaseStudy,
  ContactPage,
  HomePage,
  InsightsPage,
  Job,
  PrivacyPolicy,
  Resource,
  SiteSetting,
  Testimonial,
} from "@/payload-types";

import { getPayloadSafe } from "./payload-safe";

/**
 * Typed CMS data layer — the single place the frontend reads Payload from.
 *
 * Rules:
 * - Pages call these helpers; they never call payload.findGlobal/find with
 *   ad-hoc `as any` casts.
 * - Every helper tolerates the DB being unreachable (CI builds, outages) by
 *   returning null/[] — pages then render honest empty states or the minimal
 *   chrome FALLBACKS below. No fake content.
 */

type GlobalSlug =
  | "site-settings"
  | "home-page"
  | "career-page"
  | "contact-page"
  | "insights-page"
  | "privacy-policy";

async function findGlobalSafe<T>(
  slug: GlobalSlug,
  { draft = false, depth = 1 }: { draft?: boolean; depth?: number } = {},
): Promise<T | null> {
  const payload = await getPayloadSafe();
  if (!payload) return null;
  try {
    return (await payload.findGlobal({ slug, draft, depth })) as T;
  } catch (err) {
    console.warn(`[cms] findGlobal(${slug}) failed:`, (err as Error).message);
    return null;
  }
}

/* Wrapped in React.cache so `generateMetadata` and the page body — two render
   passes of the same request — share one query instead of hitting Postgres
   twice for identical data. Keyed on the draft flag, so preview reads stay
   separate from published ones. */
export const getSiteSettings = cache((opts?: { draft?: boolean }) =>
  findGlobalSafe<SiteSetting>("site-settings", opts),
);
export const getHomePage = cache((opts?: { draft?: boolean }) =>
  findGlobalSafe<HomePage>("home-page", opts),
);
export const getCareerPage = cache((opts?: { draft?: boolean }) =>
  findGlobalSafe<CareerPage>("career-page", { depth: 2, ...opts }),
);
export const getContactPage = cache((opts?: { draft?: boolean }) =>
  findGlobalSafe<ContactPage>("contact-page", opts),
);
export const getInsightsPage = cache((opts?: { draft?: boolean }) =>
  findGlobalSafe<InsightsPage>("insights-page", { depth: 2, ...opts }),
);
export const getPrivacyPolicy = cache((opts?: { draft?: boolean }) =>
  findGlobalSafe<PrivacyPolicy>("privacy-policy", opts),
);

type PublishedSlug = "testimonials" | "case-studies" | "jobs" | "resources";
type PublishedDoc = {
  testimonials: Testimonial;
  "case-studies": CaseStudy;
  jobs: Job;
  resources: Resource;
};

/** Published docs of an orderable collection, in editor drag-order. */
export async function getPublished<S extends PublishedSlug>(
  collection: S,
  { depth = 1, limit = 100 }: { depth?: number; limit?: number } = {},
): Promise<PublishedDoc[S][]> {
  const payload = await getPayloadSafe();
  if (!payload) return [];
  try {
    const { docs } = await payload.find({
      collection,
      where: { _status: { equals: "published" } },
      sort: "_order",
      depth,
      limit,
      pagination: false,
    });
    return docs as PublishedDoc[S][];
  } catch (err) {
    console.warn(`[cms] find(${collection}) failed:`, (err as Error).message);
    return [];
  }
}

/* Re-exported from a pure module so `lib/seo.ts` can read upload fields without
   importing this file (and with it @payload-config). Call sites are unchanged:
   `import { mediaUrl } from "@/lib/cms"` still works.

   Imported as well as re-exported: `export { x } from "./y"` forwards the name
   without binding it locally, and heroVideoUrl below calls mediaUrl directly. */
import { mediaUrl } from "./media-url";

export { mediaUrl };

/** First non-empty string wins — CMS value over fallback. */
export function pick(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim() ? v : fallback;
}

/**
 * Minimal chrome fallbacks — used ONLY when the DB is unreachable so the
 * shell still renders. Page copy is seeded in the CMS; it is NOT mirrored
 * here. This is the one and only place these strings exist in the frontend.
 */
export const FALLBACKS = {
  header: { ctaLabel: "Let’s talk" },
  footer: {
    eyebrow: "Let’s BUILD Your Digital Future",
    heading: "Do you have\nany questions?",
    ctaButton: "Coffee’s on us, let’s talk",
    ctaHref: "/contact-us/",
    email: "connect@atconglobal.com",
    addressLabel: "Brussels, Belgium",
    address: "Avenue Louise 523, 1050 Brussels, Belgium",
    primaryPhone: "+32 470 20 45 12",
  },
  navLinks: [
    { label: "HOME", href: "/" },
    { label: "INSIGHTS", href: "/insights/" },
    { label: "CAREER", href: "/career/" },
    { label: "CONTACT US", href: "/contact-us/" },
  ],
  footerNavLinks: [
    { label: "HOME", href: "/" },
    { label: "INSIGHTS", href: "/insights/" },
    { label: "CAREER", href: "/career/" },
    { label: "CONTACT US", href: "/contact-us/" },
    { label: "PRIVACY & COOKIES", href: "/privacy-policy/" },
  ],
  heroVideo: "/framerusercontent.com/assets/QzBU7pm6G0WYWuULxKcm522qCrU.webm",
} as const;

/** Shared page-hero video: page override → site setting → bundled default. */
export function heroVideoUrl(
  settings: SiteSetting | null,
  pageOverride?: unknown,
): string {
  const override = mediaUrl(pageOverride);
  if (override) return override;
  return mediaUrl(settings?.heroBackgroundVideo, FALLBACKS.heroVideo);
}
