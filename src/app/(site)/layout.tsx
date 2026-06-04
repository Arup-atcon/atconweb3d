import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";

import { HeaderScroll } from "@/components/HeaderScroll";
import { MobileMenu } from "@/components/MobileMenu";
import { loadSiteSettings } from "@/lib/static-page-html";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://atcon.io"),
  title: {
    default: "Atcon — A trusted tech partner for business-led innovation",
    template: "%s — Atcon",
  },
  description:
    "Atcon partners with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
  // Match the favicon hardcoded into the static Framer HTML files in public/
  // (index.html, career.html, contact-us.html, privacy-policy.html) so every
  // route — static and Next-rendered — shows the same tab icon.
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    title: "Atcon",
    description:
      "Atcon partners with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Atcon",
  },
};

const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/", label: "HOME" },
  { href: "/insights/", label: "INSIGHTS" },
  { href: "/career/", label: "CAREER" },
  { href: "/contact-us/", label: "CONTACT US" },
];

const FOOTER_LINKS: { href: string; label: string }[] = [
  { href: "/", label: "HOME" },
  { href: "/insights/", label: "INSIGHTS" },
  { href: "/career/", label: "CAREER" },
  { href: "/contact-us/", label: "CONTACT US" },
  { href: "/privacy-policy/", label: "PRIVACY & COOKIES" },
];

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const subs = await loadSiteSettings();
  const headerCta = subs.headerCta ?? "Let’s talk";
  const footerEyebrow = subs.footerEyebrow ?? "Let’s BUILD Your Digital Future";
  const footerCtaButton = subs.footerCtaButton ?? "Coffee’s on us, let’s talk";
  const footerEmail = subs.footerEmail ?? "connect@atconglobal.com";
  const footerAddress = subs.address ?? "Avenue Louise 523, 1050 Brussels, Belgium";
  const footerPrimaryPhone = subs.primaryPhone ?? "+32 470 20 45 12";

  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <HeaderScroll />
        <header className="site-header">
          <div className="site-header__inner">
            <Link href="/" className="site-header__brand" aria-label="Atcon home">
              <Image
                src="/assets/atcon-logo.svg"
                alt="Atcon"
                width={131}
                height={22}
                priority
              />
            </Link>
            <nav className="site-header__nav" aria-label="Primary">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={link.href === "/insights/" ? "active" : ""}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <Link href="/contact-us/" className="site-header__cta">
              {headerCta}
            </Link>
            <MobileMenu />
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="site-footer__inner">
            <div className="site-footer__cta">
              <span className="site-footer__eyebrow">{footerEyebrow}</span>
              <h2 className="site-footer__heading">Do you have<br />any questions?</h2>
              <Link href="/contact-us/" className="site-footer__button">
                {footerCtaButton}
              </Link>
            </div>

            <div className="site-footer__info">
              <div className="site-footer__info-block">
                <div className="site-footer__info-row">
                  <div className="site-footer__info-col site-footer__info-col--full">
                    <span className="site-footer__label">Address</span>
                    <div className="site-footer__address">
                      <p className="site-footer__address-name">Brussels, Belgium</p>
                      <p className="site-footer__address-line">{footerAddress}</p>
                    </div>
                  </div>
                </div>

                <div className="site-footer__info-row">
                  <div className="site-footer__info-col">
                    <span className="site-footer__label">Contact Number</span>
                    <p className="site-footer__value">{footerPrimaryPhone}</p>
                  </div>
                  <div className="site-footer__info-col">
                    <span className="site-footer__label">Email</span>
                    <p className="site-footer__value">{footerEmail}</p>
                  </div>
                </div>
              </div>

              <nav className="site-footer__nav" aria-label="Footer">
                {FOOTER_LINKS.map((link, i) => (
                  <Link 
                    key={`${link.href}-${i}`} 
                    href={link.href}
                    className={link.href === "/insights/" ? "active" : ""}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className="site-footer__wordmark" aria-hidden="true">
            <Image
              src="/assets/atcon-footer-wordmark.png"
              alt=""
              width={2000}
              height={426}
              priority={false}
            />
          </div>
        </footer>

        {/* RAG chatbot widget — same snippet the Framer pages inject via
            static-page-html.ts, so /insights/* gets the assistant too. */}
        <script
          src="https://ragdemostjsk35s.z50.web.core.windows.net/widget.js"
          data-tenant="atconglobal"
          data-api="https://ragdemo-backend.salmonmeadow-58a811a2.francecentral.azurecontainerapps.io"
          async
        />
      </body>
    </html>
  );
}
