"use client";

import { Fragment, useEffect, useState, type CSSProperties } from "react";

import styles from "./PageHero.module.css";

/** Word-by-word blur/rise reveal, staggered — the same entrance the insights
 *  hero uses. Explicit line breaks (\n) are preserved as <br>; each word carries
 *  its running index so CSS can compute its stagger delay. */
function SplitWords({
  text,
  baseDelayMs = 0,
  perWordMs = 60,
}: {
  text: string;
  baseDelayMs?: number;
  perWordMs?: number;
}) {
  const lines = text.split("\n");
  let wordIndex = 0;
  return (
    <>
      {lines.map((line, li) => {
        const words = line.split(/\s+/).filter(Boolean);
        return (
          <Fragment key={`line-${li}`}>
            {li > 0 && <br />}
            {words.map((w, wi) => {
              const i = wordIndex++;
              const style = {
                "--word-i": i,
                "--word-base": `${baseDelayMs}ms`,
                "--word-step": `${perWordMs}ms`,
              } as CSSProperties;
              return (
                <Fragment key={`${li}-${wi}-${w}`}>
                  <span className={styles.word} data-hero-word style={style}>
                    {w}
                  </span>
                  {wi < words.length - 1 && " "}
                </Fragment>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
}

export type HeroCta = { label: string; href: string; primary?: boolean };

/**
 * Shared marketing-page hero: full-bleed background video (a global CMS asset)
 * under a gradient fade, vertically-centered content, and a staggered
 * word-by-word title/subtitle reveal + fading CTAs — mirrors the Framer motion
 * and reuses the insights hero recipe so every page hero feels identical.
 */
export function PageHero({
  videoUrl,
  title,
  subtitle,
  ctas = [],
  titlePx = 62,
  bottomSlot,
  fadeClassName,
  showFade = true,
  homeHero = false,
}: {
  videoUrl: string;
  title: string;
  subtitle: string;
  ctas?: HeroCta[];
  /** Max title size in px (Framer: career 64, home 54). Scales down responsively. */
  titlePx?: number;
  /** Optional content pinned to the hero's bottom edge (home: client-logo
      ticker). Fades in after the CTAs. */
  bottomSlot?: React.ReactNode;
  /** Optional override for the background gradient fade layer. */
  fadeClassName?: string;
  /** When false, no built-in fade — the page supplies one (home). */
  showFade?: boolean;
  /** Home: transparent shell so the page-level Framer gradient shows through. */
  homeHero?: boolean;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // CTAs fade in after the title + subtitle words have staggered in.
  // ~7 title words @55ms + base 90 ≈ 475ms, subtitle starts 380; CTAs after that.
  const ctaBaseDelay = 780;

  return (
    <section
      className={styles.hero}
      data-ready={ready ? "true" : "false"}
      data-home-hero={homeHero ? "true" : undefined}
      style={{ "--title-px": `${titlePx}px` } as CSSProperties}
    >
      {/* No-JS / hydration-failure fallback: reveal the words so the hero is
          never permanently blank for sighted users. */}
      <noscript>
        <style>{`[data-hero-word]{opacity:1!important;filter:none!important;transform:none!important}`}</style>
      </noscript>
      {videoUrl ? (
        <video
          className={styles.bgVideo}
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      ) : null}
      {showFade ? (
        <div className={fadeClassName || styles.fade} aria-hidden="true" />
      ) : null}
      <div className={styles.inner}>
        <h1 className={styles.title}>
          {/* Plain copy for assistive tech; animated words are aria-hidden. */}
          <span className={styles.srOnly}>{title}</span>
          <span aria-hidden="true">
            <SplitWords text={title} baseDelayMs={80} perWordMs={50} />
          </span>
        </h1>
        <p className={styles.subtitle}>
          <span className={styles.srOnly}>{subtitle}</span>
          <span aria-hidden="true">
            <SplitWords text={subtitle} baseDelayMs={380} perWordMs={28} />
          </span>
        </p>
        {ctas.length > 0 && (
          <div className={styles.ctas}>
            {ctas.map((c, i) => (
              <a
                key={`${c.href}-${i}`}
                href={c.href}
                className={c.primary ? styles.ctaPrimary : styles.ctaSecondary}
                style={
                  {
                    "--cta-delay": `${ctaBaseDelay + i * 90}ms`,
                  } as CSSProperties
                }
              >
                <span className={styles.ctaLabel}>{c.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
      {bottomSlot ? (
        <div className={styles.bottomSlot}>{bottomSlot}</div>
      ) : null}
    </section>
  );
}
