import fs from "node:fs/promises";
import path from "node:path";
import { getPayloadSafe } from "@/lib/payload-safe";

type CachedHtml = { mtimeMs: number; raw: string };
const htmlCache = new Map<string, CachedHtml>();

export type PageKey = "home" | "career" | "contact" | "privacy-policy";

type Seo = { title: string | null; description: string | null };

export type SiteSettingsSubstitutions = {
  footerEmail: string | null;
  address: string | null;
  primaryPhone: string | null;
  secondaryPhone: string | null;
  headerCta: string | null;
  footerEyebrow: string | null;
  footerCtaButton: string | null;
  home: {
    heroTitle: string | null;
    heroSubtitle1: string | null;
    heroSubtitle2: string | null;
    ctaPrimaryLabel: string | null;
    ctaSecondaryLabel: string | null;
    service4Title: string | null;
    service5Title: string | null;
    processStep1: string | null;
    processStep2: string | null;
    processStep3: string | null;
    pillarDeepPartnerships: string | null;
    testimonialsHeading: string | null;
  };
  seo: Record<PageKey, Seo>;
};

const ORIGINALS = {
  footerEmail: "connect@atconglobal.com",
  address: "Avenue Louise 523, 1050 Brussels, Belgium",
  primaryPhone: "+32 470 20 45 12",
  secondaryPhone: "+1 890 123-52-61",
  headerCta: "Let’s talk",
  footerEyebrow: "Let's BUILD Your Digital Future",
  footerCtaButton: "Coffee’s on us, let’s talk",
  home: {
    heroTitle: "A trusted tech partner for business-led innovation.",
    heroSubtitle1: "We partner with ambitious businesses to remove complexity, automate intelligently,",
    heroSubtitle2: "and build scalable digital systems that support long-term growth.",
    ctaPrimaryLabel: "Start a Conversation",
    ctaSecondaryLabel: "See How We Work",
    service4Title: "Build an app",
    service5Title: "Automate Operations",
    processStep1: "Co-create solutions that align with your strategic goals",
    processStep2: "Build and deploy with transparent milestones and accountability",
    processStep3: "Continuously improve and scale based on real-world results",
    pillarDeepPartnerships: "Deep Partnerships",
    testimonialsHeading: "What people have to say",
  },
  metaDescription:
    "Atcon partners with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
  titleByPage: {
    home: "ATCON — A trusted tech partner for business-led innovation.",
    career: "ATCON — A trusted tech partner for business-led innovation.",
    contact: "ATCON — A trusted tech partner for business-led innovation.",
    "privacy-policy": "Privacy Policy — ATCON",
  } as Record<PageKey, string>,
};

async function readStaticHtml(fileName: string): Promise<string> {
  const filePath = path.join(process.cwd(), "public", fileName);
  const stat = await fs.stat(filePath);
  const cached = htmlCache.get(fileName);
  if (cached && cached.mtimeMs === stat.mtimeMs) return cached.raw;
  const raw = await fs.readFile(filePath, "utf8");
  htmlCache.set(fileName, { mtimeMs: stat.mtimeMs, raw });
  return raw;
}

function trimOrNull(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export async function loadSiteSettings(): Promise<SiteSettingsSubstitutions> {
  const empty: SiteSettingsSubstitutions = {
    footerEmail: null,
    address: null,
    primaryPhone: null,
    secondaryPhone: null,
    headerCta: null,
    footerEyebrow: null,
    footerCtaButton: null,
    home: {
      heroTitle: null,
      heroSubtitle1: null,
      heroSubtitle2: null,
      ctaPrimaryLabel: null,
      ctaSecondaryLabel: null,
      service4Title: null,
      service5Title: null,
      processStep1: null,
      processStep2: null,
      processStep3: null,
      pillarDeepPartnerships: null,
      testimonialsHeading: null,
    },
    seo: {
      home: { title: null, description: null },
      career: { title: null, description: null },
      contact: { title: null, description: null },
      "privacy-policy": { title: null, description: null },
    },
  };
  try {
    const payload = await getPayloadSafe();
    if (!payload) return empty;
    const s = (await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
    })) as unknown as Record<string, unknown>;

    const contact = (s.contact ?? {}) as Record<string, unknown>;
    const branding = (s.branding ?? {}) as Record<string, unknown>;
    const home = (s.home ?? {}) as Record<string, unknown>;
    const pickSeo = (key: string): Seo => {
      const g = (s[key] ?? {}) as Record<string, unknown>;
      return { title: trimOrNull(g.title), description: trimOrNull(g.description) };
    };

    return {
      footerEmail: trimOrNull(s.footerEmail),
      address: trimOrNull(contact.address),
      primaryPhone: trimOrNull(contact.primaryPhone),
      secondaryPhone: trimOrNull(contact.secondaryPhone),
      headerCta: trimOrNull(branding.headerCta),
      footerEyebrow: trimOrNull(branding.footerEyebrow),
      footerCtaButton: trimOrNull(branding.footerCtaButton),
      home: {
        heroTitle: trimOrNull(home.heroTitle),
        heroSubtitle1: trimOrNull(home.heroSubtitle1),
        heroSubtitle2: trimOrNull(home.heroSubtitle2),
        ctaPrimaryLabel: trimOrNull(home.ctaPrimaryLabel),
        ctaSecondaryLabel: trimOrNull(home.ctaSecondaryLabel),
        service4Title: trimOrNull(home.service4Title),
        service5Title: trimOrNull(home.service5Title),
        processStep1: trimOrNull(home.processStep1),
        processStep2: trimOrNull(home.processStep2),
        processStep3: trimOrNull(home.processStep3),
        pillarDeepPartnerships: trimOrNull(home.pillarDeepPartnerships),
        testimonialsHeading: trimOrNull(home.testimonialsHeading),
      },
      seo: {
        home: pickSeo("homeSeo"),
        career: pickSeo("careerSeo"),
        contact: pickSeo("contactSeo"),
        "privacy-policy": pickSeo("privacyPolicySeo"),
      },
    };
  } catch {
    return empty;
  }
}

function htmlAttrEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function htmlTextEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function replaceAll(haystack: string, needle: string, replacement: string): string {
  if (!needle || haystack.indexOf(needle) === -1) return haystack;
  return haystack.split(needle).join(replacement);
}

const CURSOR_POINTER_STYLE = `<style data-cursor-overrides="atcon">
a[href], button, [role="button"], [tabindex="0"],
[data-framer-name*="Apply" i], [data-framer-name*="More Detail" i],
[data-framer-name*="Details" i], [data-framer-name*="Talk" i],
[data-framer-name*="Button" i], [data-framer-name*="CTA" i],
[data-framer-name="Frame 295"], [data-framer-name="Frame 294"], [data-framer-name="Frame 299"]
{ cursor: pointer !important; }
a[href] *, button *, [role="button"] *, [tabindex="0"] *,
[data-framer-name*="Apply" i] *, [data-framer-name*="More Detail" i] *,
[data-framer-name*="Details" i] *, [data-framer-name*="Talk" i] *,
[data-framer-name*="Button" i] *, [data-framer-name*="CTA" i] *
{ cursor: pointer !important; }
</style>`;

function applySubstitutions(
  html: string,
  page: PageKey,
  subs: SiteSettingsSubstitutions,
): string {
  let out = html;

  out = out.replace("</head>", `${CURSOR_POINTER_STYLE}</head>`);

  // -------------------------------------------------------------------------
  // STATIC HTML BODY TEXT SUBSTITUTIONS — PERMANENTLY DISABLED.
  // -------------------------------------------------------------------------
  // Every string we tried (footer email/address/phones, header/footer CTAs,
  // home services/process/pillars/testimonials heading, hero title/subtitle/
  // CTAs) appears inside Framer's JS bundles (shared-lib.h-DFGwMv.mjs and the
  // home page bundle). Framer's hydration re-renders these from its config on
  // the client and overwrites any server-side substitution after a brief
  // flash. We also tried full server-side splicing of the hero/footer DOM
  // with React components — same result: Framer's client-side React
  // reconciliation overwrites our DOM on hydration.
  //
  // The only paths known to work for editing Framer-page body content are:
  //   1. Patching Framer's JS bundles directly (per-field surgery in the
  //      minified .mjs files), same pattern as the existing form-submission
  //      patches documented in CMS_UI_HANDOFF.md.
  //   2. Re-publishing the page in Framer with new copy.
  //   3. Replacing the page entirely with a native Next.js React page.
  //
  // The non-functional fields remain in SiteSettings (marked ⚠ in admin) so
  // they're available for future bundle-patching work without a schema
  // migration. For now, edits there have no visible effect on Framer pages
  // (they DO drive /insights/* where the layout is React-rendered).
  // -------------------------------------------------------------------------

  // SEO substitutions stay enabled — <head> tags are not touched by Framer
  // hydration, so these continue to work as text replacements.
  const seo = subs.seo[page];
  const originalTitle = ORIGINALS.titleByPage[page];
  if (seo.title && seo.title !== originalTitle) {
    const from = `<title>${originalTitle}</title>`;
    const to = `<title>${htmlTextEscape(seo.title)}</title>`;
    out = replaceAll(out, from, to);
  }
  if (seo.description && seo.description !== ORIGINALS.metaDescription) {
    const safe = htmlAttrEscape(seo.description);
    out = replaceAll(
      out,
      `<meta name="description" content="${ORIGINALS.metaDescription}"`,
      `<meta name="description" content="${safe}"`,
    );
    out = replaceAll(
      out,
      `<meta property="og:description" content="${ORIGINALS.metaDescription}"`,
      `<meta property="og:description" content="${safe}"`,
    );
    out = replaceAll(
      out,
      `<meta name="twitter:description" content="${ORIGINALS.metaDescription}"`,
      `<meta name="twitter:description" content="${safe}"`,
    );
  }

  return out;
}

export async function renderStaticPage(
  fileName: string,
  page: PageKey,
): Promise<string> {
  const [raw, subs] = await Promise.all([
    readStaticHtml(fileName),
    loadSiteSettings(),
  ]);
  return applySubstitutions(raw, page, subs);
}

export function staticHtmlResponse(html: string): Response {
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control":
        "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
