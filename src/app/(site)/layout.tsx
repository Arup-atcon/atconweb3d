import type { Metadata } from "next";
import { FooterClock } from "@/components/FooterClock";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Script from "next/script";

import { HeaderScroll } from "@/components/HeaderScroll";
import { MobileMenu } from "@/components/MobileMenu";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { SiteNav } from "@/components/SiteNav";
import { SiteFx } from "./_fx/SiteFx";
import { FALLBACKS, getSiteSettings, mediaUrl, pick } from "@/lib/cms";
import { faviconFrom } from "@/lib/favicon";
import { JsonLd } from "@/components/JsonLd";
import {
  SITE_LOCALE,
  SITE_URL,
  ogImageFrom,
  organizationSchema,
  siteName,
  websiteSchema,
} from "@/lib/seo";

import "../globals.css";

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  variable: "--font-geist-mono",
});

/* Editorial serif for emphasised words in story headlines (italic only). */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});

/** Design-phase navigation (the CMS header links come back with the CMS wiring). */
const DESIGN_NAV = [
  { label: "Capabilities", href: "/services/" },
  { label: "Company", href: "/about/" },
  { label: "Insights", href: "/insights/" },
  { label: "Career", href: "/career/" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const seo = s?.seoDefaults ?? {};
  const defaultTitle = pick(
    seo?.defaultTitle,
    "Atcon — A trusted tech partner for business-led innovation",
  );
  const description = pick(
    seo?.defaultDescription,
    "Atcon partners with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
  );
  const image = ogImageFrom(seo?.ogImage);
  const imageUrl = image?.url;
  const twitterHandle = (
    seo as { twitterHandle?: string | null }
  )?.twitterHandle?.trim();
  const googleVerification = (
    seo as { googleSiteVerification?: string | null }
  )?.googleSiteVerification?.trim();

  return {
    // Same origin as canonicals / sitemap / robots (lib/seo.ts SITE_URL).
    metadataBase: new URL(SITE_URL),
    title: {
      default: defaultTitle,
      template: pick(seo?.titleTemplate, "%s — Atcon"),
    },
    description,
    ...(googleVerification
      ? { verification: { google: googleVerification } }
      : {}),
    icons: {
      // Site Settings → General → Favicon; bundled SVG when empty.
      icon: [faviconFrom(s?.favicon)],
    },
    openGraph: {
      type: "website",
      siteName: siteName(s),
      locale: SITE_LOCALE,
      url: `${SITE_URL}/`,
      title: defaultTitle,
      description,
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                width: image?.width,
                height: image?.height,
                alt: image?.alt ?? siteName(s),
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      ...(twitterHandle ? { site: twitterHandle, creator: twitterHandle } : {}),
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const s = await getSiteSettings();
  const header = s?.header ?? {};
  const footer = s?.footer ?? {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chatbot = ((s as any)?.chatbot ?? {}) as {
    enabled?: boolean | null;
    scriptSrc?: string | null;
    tenant?: string | null;
    apiUrl?: string | null;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const analytics = ((s as any)?.analytics ?? null) as Parameters<
    typeof SiteAnalytics
  >[0]["config"];

  // Design phase: the redesigned page set drives the nav. Restore the CMS links when it is re-wired.
  const cmsNavLinks = header?.navLinks?.length
    ? header.navLinks.map((l) => ({ label: l.label, href: l.href }))
    : [...FALLBACKS.navLinks];
  const navLinks = DESIGN_NAV.length ? [...DESIGN_NAV] : cmsNavLinks;
  const footerLinks = footer?.navLinks?.length
    ? footer.navLinks.map((l) => ({ label: l.label, href: l.href }))
    : [...FALLBACKS.footerNavLinks];

  const headerCta = pick(header?.ctaLabel, FALLBACKS.header.ctaLabel);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const headerCtaHref = pick((header as any)?.ctaHref, "/contact-us/");
  const footerEyebrow = pick(footer?.eyebrow, FALLBACKS.footer.eyebrow);
  const footerHeading = pick(footer?.heading, FALLBACKS.footer.heading);
  const footerCtaButton = pick(footer?.ctaButton, FALLBACKS.footer.ctaButton);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const footerCtaHref = pick((footer as any)?.ctaHref, "/contact-us/");
  const footerEmail = pick(footer?.email, FALLBACKS.footer.email);
  const addressLabel = pick(
    footer?.addressLabel,
    FALLBACKS.footer.addressLabel,
  );
  const footerAddress = pick(footer?.address, FALLBACKS.footer.address);
  const footerPrimaryPhone = pick(
    footer?.primaryPhone,
    FALLBACKS.footer.primaryPhone,
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const footerSecondaryPhone = pick((footer as any)?.secondaryPhone, "");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const addressFieldLabel = pick((footer as any)?.addressFieldLabel, "Address");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const phoneFieldLabel = pick(
    (footer as any)?.phoneFieldLabel,
    "Contact Number",
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const emailFieldLabel = pick((footer as any)?.emailFieldLabel, "Email");

  /* Split so the mobile drawer can tell "editor uploaded a logo" from "using the
     bundled default": that default is white-filled for the dark header and would
     vanish on the drawer's white card. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cmsLogoSrc = mediaUrl((header as any)?.logo);
  // v6 (Apple light): the official navy logo on the light bar.
  const logoSrc = cmsLogoSrc || "/brand/atcon-logo-dark.svg";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const logoAlt = pick((header as any)?.logoAlt, "Atcon");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const logoWidth =
    typeof (header as any)?.logoWidth === "number" &&
    (header as any).logoWidth > 0
      ? (header as any).logoWidth
      : 131;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wordmarkSrc = mediaUrl(
    (footer as any)?.wordmark,
    "/brand/atcon-logo-dark.svg",
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wordmarkAlt = pick((footer as any)?.wordmarkAlt, "");

  // Chatbot is CMS-only: load a script solely when an editor enables it AND
  // fills scriptSrc. No hard-coded demo URLs — empty CMS means no widget.
  const chatbotScriptSrc = (chatbot.scriptSrc ?? "").trim();
  const loadChatbot = chatbot.enabled === true && chatbotScriptSrc.length > 0;
  const chatbotTenant = (chatbot.tenant ?? "").trim();
  const chatbotApi = (chatbot.apiUrl ?? "").trim();

  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}>
      <body id="top">
        {/* Site-wide Organization + WebSite graph for every public page */}
        <JsonLd data={[organizationSchema(s), websiteSchema(s)]} />
        {/* No-JS / hydration-failure fallback so scroll-reveal content is never
            left permanently invisible for sighted users. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <HeaderScroll />
        <SiteAnalytics config={analytics} />
        <header className="site-header">
          <div className="site-header__inner">
            <Link
              href="/"
              className="site-header__brand"
              aria-label={`${logoAlt} home`}
            >
              <Image
                src={logoSrc}
                alt={logoAlt}
                width={logoWidth}
                height={Math.round((logoWidth * 22) / 131)}
                priority
                unoptimized={
                  logoSrc.startsWith("/api/") || logoSrc.includes("://")
                }
              />
            </Link>
            <nav className="site-header__nav" aria-label="Primary">
              <SiteNav links={navLinks} />
            </nav>
            <Link href={headerCtaHref} className="site-header__cta">
              <span>{headerCta}</span>
            </Link>
            <MobileMenu
              links={navLinks}
              ctaLabel={headerCta}
              ctaHref={headerCtaHref}
              logoSrc={cmsLogoSrc}
              logoAlt={logoAlt}
              logoWidth={logoWidth}
            />
          </div>
        </header>

        <main>{children}</main>
        <SiteFx />

        <footer className="site-footer">
          <div className="site-footer__inner">
            <div className="site-footer__cta">
              <span className="site-footer__eyebrow">{footerEyebrow}</span>
              <h2 className="site-footer__heading">
                {footerHeading.split("\n").map((line, i, arr) => (
                  <span key={i}>
                    {line}
                    {i < arr.length - 1 ? <br /> : null}
                  </span>
                ))}
              </h2>
              <Link href={footerCtaHref} className="site-footer__button">
                {footerCtaButton}
              </Link>
            </div>

            <div className="site-footer__info">
              <div className="site-footer__info-block">
                <div className="site-footer__info-row">
                  <div className="site-footer__info-col site-footer__info-col--full">
                    <span className="site-footer__label">
                      {addressFieldLabel}
                    </span>
                    <div className="site-footer__address">
                      <p className="site-footer__address-name">
                        {addressLabel}
                      </p>
                      <p className="site-footer__address-line">
                        {footerAddress}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="site-footer__info-row">
                  <div className="site-footer__info-col">
                    <span className="site-footer__label">
                      {phoneFieldLabel}
                    </span>
                    <p className="site-footer__value">{footerPrimaryPhone}</p>
                    {footerSecondaryPhone ? (
                      <p className="site-footer__value">
                        {footerSecondaryPhone}
                      </p>
                    ) : null}
                  </div>
                  <div className="site-footer__info-col">
                    <span className="site-footer__label">
                      {emailFieldLabel}
                    </span>
                    <p className="site-footer__value">{footerEmail}</p>
                  </div>
                </div>
              </div>

              <nav className="site-footer__nav" aria-label="Footer">
                <SiteNav links={footerLinks} />
              </nav>
            </div>
          </div>

          <div
            className="site-footer__wordmark"
            aria-hidden={wordmarkAlt ? undefined : true}
          >
            <Image
              src={wordmarkSrc}
              alt={wordmarkAlt}
              width={673}
              height={114}
              priority={false}
              unoptimized={
                wordmarkSrc.startsWith("/api/") || wordmarkSrc.includes("://")
              }
            />
          </div>

          <div className="site-footer__bar">
            <span>© {new Date().getFullYear()} ATCON Global</span>
            <FooterClock />
            <a href="#top" className="site-footer__top">
              Back to top ↑
            </a>
          </div>
        </footer>

        {loadChatbot ? (
          <Script
            src={chatbotScriptSrc}
            data-tenant={chatbotTenant || undefined}
            data-api={chatbotApi || undefined}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
