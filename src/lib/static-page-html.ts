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

// Replace a Framer-original body string with the CMS value, matching both the
// literal text and its HTML-escaped form (Framer usually emits literal UTF-8,
// but some characters may be entity-encoded in the exported static HTML).
function replaceBodyText(html: string, original: string, newValue: string | null): string {
  if (!newValue || newValue === original) return html;
  const safe = htmlTextEscape(newValue);
  let out = replaceAll(html, original, safe);
  const escapedOriginal = htmlTextEscape(original);
  if (escapedOriginal !== original) out = replaceAll(out, escapedOriginal, safe);
  return out;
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

// Mobile burger menu injected into every Framer-rendered page. On mobile we
// overlay a fixed-position bar (dark pill matching the existing header look)
// on top of Framer's own header — same z-index space, opaque background, so
// Framer's mobile bar is fully covered. The hamburger opens a white card
// overlay with HOME / INSIGHTS / CAREER / CONTACT US, identical to the
// React-layout MobileMenu used by /insights/*.
const MOBILE_MENU_BLOCK = `<style data-atcon-mobile-menu="">
@media (max-width: 809.98px) {
  .atcon-mm-bar {
    position: fixed !important;
    top: 16px !important;
    left: 12px !important;
    right: 12px !important;
    z-index: 2147483600 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    height: 70px !important;
    padding: 10px 14px 10px 22px !important;
    background: #050d22 !important;
    border-radius: 20px !important;
    box-shadow: none !important;
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    color: #fff !important;
    isolation: isolate;
    pointer-events: auto !important;
    transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease !important;
    will-change: transform !important;
  }
  .atcon-mm-bar.is-hidden {
    transform: translateY(calc(-100% - 24px)) !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
  .atcon-mm-bar a.atcon-mm-brand { display: inline-flex; align-items: center; }
  .atcon-mm-bar a.atcon-mm-brand svg { height: 22px; width: auto; display: block; }
  .atcon-mm-bar .atcon-mm-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 14px;
    color: #ffffff;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .atcon-mm-bar .atcon-mm-icon {
    display: inline-flex;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    width: 22px;
  }
  .atcon-mm-bar .atcon-mm-icon span {
    display: block;
    height: 2px;
    background: currentColor;
    border-radius: 2px;
  }
}
@media (min-width: 810px) {
  .atcon-mm-bar { display: none !important; }
}
.atcon-mm-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483601;
  background: rgba(2, 12, 32, 0.45);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 16px;
}
.atcon-mm-overlay[hidden] { display: none !important; }
.atcon-mm-card {
  width: min(100%, 560px);
  background: #ffffff;
  color: #0a0a0a;
  border-radius: 22px;
  padding: 22px 28px 12px;
  box-shadow: 0 24px 60px rgba(0, 10, 40, 0.25);
}
.atcon-mm-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
}
.atcon-mm-card-head svg { display: block; }
.atcon-mm-logo svg { height: 22px; width: auto; }
.atcon-mm-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-right: -8px;
  background: transparent;
  border: none;
  border-radius: 10px;
  color: #6b7280;
  cursor: pointer;
}
.atcon-mm-close:hover { color: #0a0a0a; background: rgba(10, 10, 10, 0.06); }
.atcon-mm-list { list-style: none; margin: 8px 0 0; padding: 0; }
.atcon-mm-list li + li { border-top: 1px solid rgba(10, 10, 10, 0.08); }
.atcon-mm-list a {
  display: block;
  padding: 18px 0;
  text-align: center;
  font-family: var(--font-display, "Inter", system-ui, sans-serif);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #0a0a0a;
  text-decoration: none;
}
.atcon-mm-list a:hover { color: #003a96; }
@media (max-width: 809.98px) {
  .atcon-framer-header-hidden,
  .framer-1479vuf,
  .framer-toiizf,
  .framer-14rpgt8,
  .framer-1gpl6ui {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
}
</style>
<div class="atcon-mm-bar" role="banner">
  <a class="atcon-mm-brand" href="/" aria-label="Atcon home">
    <svg width="131" height="22" viewBox="0 0 131 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#ffffff" d="M35.1401 21.7506V4.86624H28.1641V1.57102H46.2408V4.86624H39.1838V21.7506H35.1433H35.1401ZM62.9437 22.0001C60.6173 22.0001 58.6149 21.5756 56.9365 20.7267C55.2581 19.8584 53.9653 18.6498 53.0613 17.101C52.1573 15.5522 51.7037 13.7345 51.7037 11.6478C51.7037 9.5612 52.1573 7.77264 53.0613 6.22386C53.9653 4.67507 55.2581 3.47298 56.9365 2.62407C58.6149 1.75571 60.6173 1.32153 62.9437 1.32153C64.9007 1.32153 66.6148 1.61639 68.0923 2.20609C69.586 2.79579 70.788 3.62851 71.692 4.69775C72.596 5.767 73.1501 7.01445 73.3542 8.43363H69.2587C68.9833 7.27042 68.2607 6.3405 67.1008 5.63739C65.957 4.93752 64.5735 4.58435 62.9502 4.58435C60.7728 4.58435 59.0393 5.20322 57.7465 6.43771C56.4731 7.656 55.8381 9.38947 55.8381 11.6414C55.8381 13.8933 56.4731 15.6656 57.7465 16.9001C59.0393 18.1184 60.7728 18.7275 62.9502 18.7275C64.6124 18.7275 66.0121 18.3776 67.1591 17.6745C68.3223 16.9552 69.0319 16.0058 69.2911 14.8232H73.3607C73.176 16.2812 72.6122 17.5449 71.6726 18.6141C70.733 19.6834 69.5147 20.5161 68.0177 21.1058C66.524 21.6955 64.8359 21.9904 62.9534 21.9904L62.9437 22.0001ZM91.4763 22.0001C89.1337 22.0001 87.1216 21.5756 85.4432 20.7267C83.7648 19.8584 82.472 18.6498 81.568 17.101C80.6834 15.5522 80.2395 13.7345 80.2395 11.6478C80.2395 9.5612 80.6931 7.77264 81.5971 6.22386C82.5011 4.67507 83.7842 3.47298 85.4432 2.62407C87.1216 1.75571 89.1337 1.32153 91.4763 1.32153C93.8189 1.32153 95.7954 1.75571 97.4544 2.62407C99.1328 3.47298 100.416 4.67183 101.3 6.22386C102.204 7.77264 102.658 9.58388 102.658 11.6478C102.658 13.7118 102.208 15.5522 101.3 17.101C100.396 18.6498 99.1036 19.8584 97.4252 20.7267C95.763 21.5756 93.7801 22.0001 91.4731 22.0001H91.4763ZM91.4763 18.734C93.6343 18.734 95.3515 18.1249 96.6249 16.9066C97.8983 15.6689 98.5333 13.9159 98.5333 11.6478C98.5333 9.37975 97.8886 7.66248 96.5957 6.44419C95.3224 5.20646 93.6148 4.59083 91.4763 4.59083C89.3378 4.59083 87.5655 5.2097 86.2727 6.44419C84.9993 7.66248 84.3642 9.39595 84.3642 11.6478C84.3642 13.8997 84.9993 15.6721 86.2727 16.9066C87.5655 18.1249 89.299 18.734 91.4763 18.734ZM110.441 21.7506V1.57102H115.424L126.661 16.5178H126.826L126.687 10.1801V1.57102H130.727V21.7506H125.828L114.617 6.91401H114.397L114.562 13.0022V21.7506H110.438H110.441Z"/><path fill="#ffffff" d="M22.732 21.6735C22.7335 21.6735 22.7345 21.6719 22.7339 21.6705L16.5936 7.69273C16.5256 7.53794 16.3063 7.53708 16.2371 7.69134L14.4145 11.7539C14.3918 11.8044 14.3917 11.8621 14.414 11.9126L18.679 21.5573C18.7103 21.6279 18.7802 21.6735 18.8574 21.6735H22.732Z"/><path fill="#ffffff" d="M0 21.751L9.68477 0H13.6799L4.14089 21.7478H0V21.751Z"/></svg>
  </a>
  <button type="button" class="atcon-mm-trigger" aria-label="Open menu" aria-controls="atcon-mm-panel" aria-expanded="false">
    <span class="atcon-mm-icon" aria-hidden="true"><span></span><span></span></span>
  </button>
</div>
<div class="atcon-mm-overlay" id="atcon-mm-panel" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
  <div class="atcon-mm-card">
    <div class="atcon-mm-card-head">
      <span class="atcon-mm-logo" aria-label="Atcon"><svg width="131" height="22" viewBox="0 0 131 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#0a0a0a" d="M35.1401 21.7506V4.86624H28.1641V1.57102H46.2408V4.86624H39.1838V21.7506H35.1433H35.1401ZM62.9437 22.0001C60.6173 22.0001 58.6149 21.5756 56.9365 20.7267C55.2581 19.8584 53.9653 18.6498 53.0613 17.101C52.1573 15.5522 51.7037 13.7345 51.7037 11.6478C51.7037 9.5612 52.1573 7.77264 53.0613 6.22386C53.9653 4.67507 55.2581 3.47298 56.9365 2.62407C58.6149 1.75571 60.6173 1.32153 62.9437 1.32153C64.9007 1.32153 66.6148 1.61639 68.0923 2.20609C69.586 2.79579 70.788 3.62851 71.692 4.69775C72.596 5.767 73.1501 7.01445 73.3542 8.43363H69.2587C68.9833 7.27042 68.2607 6.3405 67.1008 5.63739C65.957 4.93752 64.5735 4.58435 62.9502 4.58435C60.7728 4.58435 59.0393 5.20322 57.7465 6.43771C56.4731 7.656 55.8381 9.38947 55.8381 11.6414C55.8381 13.8933 56.4731 15.6656 57.7465 16.9001C59.0393 18.1184 60.7728 18.7275 62.9502 18.7275C64.6124 18.7275 66.0121 18.3776 67.1591 17.6745C68.3223 16.9552 69.0319 16.0058 69.2911 14.8232H73.3607C73.176 16.2812 72.6122 17.5449 71.6726 18.6141C70.733 19.6834 69.5147 20.5161 68.0177 21.1058C66.524 21.6955 64.8359 21.9904 62.9534 21.9904L62.9437 22.0001ZM91.4763 22.0001C89.1337 22.0001 87.1216 21.5756 85.4432 20.7267C83.7648 19.8584 82.472 18.6498 81.568 17.101C80.6834 15.5522 80.2395 13.7345 80.2395 11.6478C80.2395 9.5612 80.6931 7.77264 81.5971 6.22386C82.5011 4.67507 83.7842 3.47298 85.4432 2.62407C87.1216 1.75571 89.1337 1.32153 91.4763 1.32153C93.8189 1.32153 95.7954 1.75571 97.4544 2.62407C99.1328 3.47298 100.416 4.67183 101.3 6.22386C102.204 7.77264 102.658 9.58388 102.658 11.6478C102.658 13.7118 102.208 15.5522 101.3 17.101C100.396 18.6498 99.1036 19.8584 97.4252 20.7267C95.763 21.5756 93.7801 22.0001 91.4731 22.0001H91.4763ZM91.4763 18.734C93.6343 18.734 95.3515 18.1249 96.6249 16.9066C97.8983 15.6689 98.5333 13.9159 98.5333 11.6478C98.5333 9.37975 97.8886 7.66248 96.5957 6.44419C95.3224 5.20646 93.6148 4.59083 91.4763 4.59083C89.3378 4.59083 87.5655 5.2097 86.2727 6.44419C84.9993 7.66248 84.3642 9.39595 84.3642 11.6478C84.3642 13.8997 84.9993 15.6721 86.2727 16.9066C87.5655 18.1249 89.299 18.734 91.4763 18.734ZM110.441 21.7506V1.57102H115.424L126.661 16.5178H126.826L126.687 10.1801V1.57102H130.727V21.7506H125.828L114.617 6.91401H114.397L114.562 13.0022V21.7506H110.438H110.441Z"/><path fill="#0a0a0a" d="M22.732 21.6735C22.7335 21.6735 22.7345 21.6719 22.7339 21.6705L16.5936 7.69273C16.5256 7.53794 16.3063 7.53708 16.2371 7.69134L14.4145 11.7539C14.3918 11.8044 14.3917 11.8621 14.414 11.9126L18.679 21.5573C18.7103 21.6279 18.7802 21.6735 18.8574 21.6735H22.732Z"/><path fill="#0a0a0a" d="M0 21.751L9.68477 0H13.6799L4.14089 21.7478H0V21.751Z"/></svg></span>
      <button type="button" class="atcon-mm-close" aria-label="Close menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
    </div>
    <ul class="atcon-mm-list">
      <li><a href="/">HOME</a></li>
      <li><a href="/insights/">INSIGHTS</a></li>
      <li><a href="/career/">CAREER</a></li>
      <li><a href="/contact-us/">CONTACT US</a></li>
    </ul>
  </div>
</div>
<script>
(function(){
  var panel = document.getElementById('atcon-mm-panel');
  var bar = document.querySelector('.atcon-mm-bar');
  var trigger = bar && bar.querySelector('.atcon-mm-trigger');
  var close = panel && panel.querySelector('.atcon-mm-close');
  if (!panel || !bar || !trigger || !close) return;

  function open(){
    panel.hidden = false;
    trigger.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden';
  }
  function shut(){
    panel.hidden = true;
    trigger.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
  }
  trigger.addEventListener('click', open);
  close.addEventListener('click', shut);
  panel.addEventListener('click', function(e){ if (e.target === panel) shut(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) shut(); });
  panel.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', shut); });

  // Hide Framer's underlying mobile header so our translucent bar isn't
  // stacked over a second one. Framer's header has no data-framer-name and
  // its class hash differs per page, so we identify it structurally: any
  // div with computed position:fixed near top:0, spanning most of the
  // viewport, and short enough to be a bar rather than a full-screen
  // overlay. We apply class + inline display:none + visibility:hidden so
  // Framer's re-renders cannot un-hide it. A MutationObserver re-runs the
  // sweep whenever the DOM changes, and several delayed runs cover the
  // gap between SSR and post-hydration mounts.
  function sweepFramerHeader(){
    var nodes = document.body.querySelectorAll('div');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n === bar || bar.contains(n) || n.contains(bar)) continue;
      var cs = window.getComputedStyle(n);
      if (cs.position !== 'fixed') continue;
      var top = parseFloat(cs.top || '999');
      var r = n.getBoundingClientRect();
      if (top < 24 && r.height > 0 && r.height < 200 && r.width > window.innerWidth * 0.5) {
        n.classList.add('atcon-framer-header-hidden');
      }
    }
  }
  function start(){
    sweepFramerHeader();
    [16, 100, 300, 800, 1500, 3000, 6000].forEach(function(t){
      setTimeout(sweepFramerHeader, t);
    });
    var obs = new MutationObserver(sweepFramerHeader);
    obs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  // Scroll-direction hide/show — mirrors the React layout's HeaderScroll.
  var lastY = window.scrollY;
  var ticking = false;
  window.addEventListener('scroll', function(){
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function(){
      var y = window.scrollY;
      var delta = y - lastY;
      if (y < 80) {
        bar.classList.remove('is-hidden');
      } else if (delta > 6) {
        bar.classList.add('is-hidden');
      } else if (delta < -6) {
        bar.classList.remove('is-hidden');
      }
      lastY = y;
      ticking = false;
    });
  }, { passive: true });
})();
</script>`;

// RAG chatbot widget — loaded on every Framer-rendered public page (the same
// snippet also lives in the (site) React layout so /insights/* gets it too).
const RAG_WIDGET_SCRIPT = `<script src="https://ragdemostjsk35s.z50.web.core.windows.net/widget.js" data-tenant="atconglobal" data-api="https://ragdemo-backend.salmonmeadow-58a811a2.francecentral.azurecontainerapps.io" async></script>`;

function applySubstitutions(
  html: string,
  page: PageKey,
  subs: SiteSettingsSubstitutions,
): string {
  let out = html;

  out = out.replace("</head>", `${CURSOR_POINTER_STYLE}</head>`);
  out = out.replace("</body>", `${MOBILE_MENU_BLOCK}${RAG_WIDGET_SCRIPT}</body>`);

  // -------------------------------------------------------------------------
  // SEO substitutions (<head>) — run FIRST and only against head meta tags.
  // <head> is not touched by Framer hydration, so these are plain replaces.
  // Running before the body pass matters: the home hero copy also appears
  // inside <title>, and the body pass below is scoped away from <head>.
  // -------------------------------------------------------------------------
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

  // -------------------------------------------------------------------------
  // BODY TEXT SUBSTITUTIONS — RE-ENABLED, scoped to <body>.
  // -------------------------------------------------------------------------
  // These previously flashed: server-substituted HTML text was reverted to the
  // bundle's original on hydration, because Framer re-renders body text from
  // its JS bundle and that bundle held the ORIGINAL value. Now the matching
  // framer-bundle/* routes patch the SAME CMS value into the .mjs bundles, so
  // the static HTML and the hydrated bundle agree — no flash. Scoped to the
  // <body> region so copy that also appears in <head> (e.g. the home hero
  // title inside <title>) cannot leak into the SEO tags above.
  // NOTE: only CONTIGUOUS text is patchable here. Framer fragments some
  // headline copy (career/contact hero) across multiple spans, so those are
  // patched via the .mjs bundle only and may briefly flash if customized.
  // Keep these originals in sync with the framer-bundle/* route ORIGINALS.
  const headEnd = out.indexOf("</head>");
  const head = headEnd === -1 ? "" : out.slice(0, headEnd);
  let body = headEnd === -1 ? out : out.slice(headEnd);

  // Shared header/footer — present on every Framer page.
  body = replaceBodyText(body, ORIGINALS.footerEmail, subs.footerEmail);
  body = replaceBodyText(body, ORIGINALS.address, subs.address);
  body = replaceBodyText(body, ORIGINALS.primaryPhone, subs.primaryPhone);
  body = replaceBodyText(body, ORIGINALS.secondaryPhone, subs.secondaryPhone);
  body = replaceBodyText(body, ORIGINALS.headerCta, subs.headerCta);
  body = replaceBodyText(body, ORIGINALS.footerEyebrow, subs.footerEyebrow);
  body = replaceBodyText(body, ORIGINALS.footerCtaButton, subs.footerCtaButton);

  // Home-page hero / services / process / pillars — only present in index.html.
  if (page === "home") {
    const h = subs.home;
    body = replaceBodyText(body, ORIGINALS.home.heroTitle, h.heroTitle);
    body = replaceBodyText(body, ORIGINALS.home.heroSubtitle1, h.heroSubtitle1);
    body = replaceBodyText(body, ORIGINALS.home.heroSubtitle2, h.heroSubtitle2);
    body = replaceBodyText(body, ORIGINALS.home.ctaPrimaryLabel, h.ctaPrimaryLabel);
    body = replaceBodyText(body, ORIGINALS.home.ctaSecondaryLabel, h.ctaSecondaryLabel);
    body = replaceBodyText(body, ORIGINALS.home.service4Title, h.service4Title);
    body = replaceBodyText(body, ORIGINALS.home.service5Title, h.service5Title);
    body = replaceBodyText(body, ORIGINALS.home.processStep1, h.processStep1);
    body = replaceBodyText(body, ORIGINALS.home.processStep2, h.processStep2);
    body = replaceBodyText(body, ORIGINALS.home.processStep3, h.processStep3);
    body = replaceBodyText(body, ORIGINALS.home.pillarDeepPartnerships, h.pillarDeepPartnerships);
    body = replaceBodyText(body, ORIGINALS.home.testimonialsHeading, h.testimonialsHeading);
  }

  out = head + body;

  return out;
}

// Memo of the fully-patched HTML, keyed per file on the substitution values.
// Re-patching only happens when CMS settings change; otherwise the patched
// page is reused instead of re-running ~20 string replaces over a large file.
const htmlOutputMemo = new Map<string, { key: string; html: string }>();

export async function renderStaticPage(
  fileName: string,
  page: PageKey,
): Promise<string> {
  const [raw, subs] = await Promise.all([
    readStaticHtml(fileName),
    loadSiteSettings(),
  ]);
  // Key on the page + substitution values + raw length: any CMS change or a
  // re-deployed HTML file (different length, or new process) busts the memo.
  const key = `${page}|${raw.length}|${JSON.stringify(subs)}`;
  const hit = htmlOutputMemo.get(fileName);
  if (hit && hit.key === key) return hit.html;
  const html = applySubstitutions(raw, page, subs);
  htmlOutputMemo.set(fileName, { key, html });
  return html;
}

export function staticHtmlResponse(html: string): Response {
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      // Edits must surface immediately: no shared cache may hold a stale page.
      // The route is dynamic + memoized, so serving fresh is cheap.
      "cache-control":
        "public, max-age=0, s-maxage=0, stale-while-revalidate=30",
    },
  });
}
