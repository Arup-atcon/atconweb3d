import type { Metadata } from "next";
import Link from "next/link";

import { getSiteSettings, pick } from "@/lib/cms";
import styles from "./not-found.module.css";

/**
 * Branded 404 for the public site. Renders inside (site)/layout.tsx so it keeps
 * the real header and footer instead of Next's bare default page.
 *
 * Copy is editable in Site Settings → General → 404 page.
 */

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const DEFAULTS = {
  heading: "We couldn’t find that page",
  body: "The link may be out of date, or the page may have moved. Here are some places that might help.",
  primaryLabel: "Back to home",
  primaryHref: "/",
  secondaryLabel: "Talk to us",
  secondaryHref: "/contact-us/",
};

const SUGGESTED = [
  { label: "Home", href: "/" },
  { label: "Insights", href: "/insights" },
  { label: "Career", href: "/career" },
  { label: "Contact us", href: "/contact-us/" },
  { label: "Privacy & cookies", href: "/privacy-policy" },
];

export default async function NotFound() {
  const s = await getSiteSettings();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nf = ((s as any)?.notFound ?? {}) as {
    heading?: string | null;
    body?: string | null;
    primaryLabel?: string | null;
    primaryHref?: string | null;
    secondaryLabel?: string | null;
    secondaryHref?: string | null;
    suggestedLinks?: { label?: string | null; href?: string | null }[] | null;
  };

  const suggested =
    nf.suggestedLinks?.length &&
    nf.suggestedLinks.every((l) => l?.label && l?.href)
      ? nf.suggestedLinks.map((l) => ({
          label: String(l.label),
          href: String(l.href),
        }))
      : SUGGESTED;

  return (
    <div className={styles.wrap}>
      <p className={styles.code}>404</p>
      <h1 className={styles.heading}>{pick(nf.heading, DEFAULTS.heading)}</h1>
      <p className={styles.body}>{pick(nf.body, DEFAULTS.body)}</p>

      <div className={styles.actions}>
        <Link
          className={styles.primary}
          href={pick(nf.primaryHref, DEFAULTS.primaryHref)}
        >
          {pick(nf.primaryLabel, DEFAULTS.primaryLabel)}
        </Link>
        <Link
          className={styles.secondary}
          href={pick(nf.secondaryHref, DEFAULTS.secondaryHref)}
        >
          {pick(nf.secondaryLabel, DEFAULTS.secondaryLabel)}
        </Link>
      </div>

      <div className={styles.links}>
        <p className={styles.linksLabel}>Popular pages</p>
        {suggested.map((l) => (
          <Link
            key={`${l.href}-${l.label}`}
            className={styles.link}
            href={l.href}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
