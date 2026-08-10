"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { BrandLockup } from "./BrandLockup";

type NavLink = { href: string; label: string };

/** Header logo aspect (131:22) — matches public/assets/atcon-logo.svg. */
const LOGO_RATIO = 22 / 131;

const FALLBACK_NAV: NavLink[] = [
  { href: "/", label: "HOME" },
  { href: "/insights/", label: "INSIGHTS" },
  { href: "/career/", label: "CAREER" },
  { href: "/contact-us/", label: "CONTACT US" },
];

/**
 * Mobile drawer. Links + CTA must come from Site Settings (header nav) so the
 * menu stays fully CMS-driven and never drifts from the desktop SiteNav.
 *
 * `logoSrc` is the editor's uploaded header logo, or empty when none is set —
 * NOT the layout's already-defaulted value. The bundled fallback that the dark
 * header uses is a white-filled SVG, and this drawer is a white card, so an
 * unset logo has to fall back to the ink-coloured lockup instead.
 */
export function MobileMenu({
  links,
  ctaLabel = "Let's talk",
  ctaHref = "/contact-us/",
  logoSrc,
  logoAlt = "Atcon",
  logoWidth = 131,
}: {
  links?: NavLink[] | null;
  ctaLabel?: string;
  ctaHref?: string;
  logoSrc?: string;
  logoAlt?: string;
  logoWidth?: number;
}) {
  const [open, setOpen] = useState(false);
  const nav = links?.length ? links : FALLBACK_NAV;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prev = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="atcon-mm-trigger"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="atcon-mm-panel"
        onClick={() => setOpen(true)}
      >
        <span className="atcon-mm-icon" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>

      {open ? (
        <div
          className="atcon-mm-overlay"
          id="atcon-mm-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="atcon-mm-card">
            <div className="atcon-mm-card-head">
              <span className="atcon-mm-logo">
                {logoSrc ? (
                  <Image
                    src={logoSrc}
                    alt={logoAlt}
                    width={logoWidth}
                    height={Math.round(logoWidth * LOGO_RATIO)}
                    unoptimized={
                      logoSrc.startsWith("/api/") || logoSrc.includes("://")
                    }
                  />
                ) : (
                  <BrandLockup height={22} label={logoAlt} />
                )}
              </span>
              <button
                type="button"
                className="atcon-mm-close"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ul className="atcon-mm-list">
              {nav.map((n) => (
                <li key={`${n.href}-${n.label}`}>
                  <Link href={n.href} onClick={() => setOpen(false)}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={ctaHref}
              className="atcon-mm-cta"
              onClick={() => setOpen(false)}
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
