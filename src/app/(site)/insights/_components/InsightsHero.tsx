import { Fragment, type CSSProperties } from "react";

import styles from "./InsightsHero.module.css";
import { HeroReady } from "./HeroReady";

const HERO_VIDEO_FALLBACK = "/assets/insights/hero.webm";

const TITLE = "Expert Insights That Drive Innovation and Progress";
const SUBTITLE =
  "Discover expert perspectives to spark ideas and strengthen your expertise";

function SplitWords({
  text,
  baseDelayMs = 0,
  perWordMs = 60,
}: {
  text: string;
  baseDelayMs?: number;
  perWordMs?: number;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => {
        const style = {
          "--word-i": i,
          "--word-base": `${baseDelayMs}ms`,
          "--word-step": `${perWordMs}ms`,
        } as CSSProperties;
        return (
          <Fragment key={`${i}-${w}`}>
            <span className={styles.word} style={style}>
              {w}
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        );
      })}
    </>
  );
}

export function InsightsHero({
  title = TITLE,
  subtitle = SUBTITLE,
  videoUrl = HERO_VIDEO_FALLBACK,
}: {
  title?: string;
  subtitle?: string;
  /** CMS-editable hero background; bundled webm is the resilience default. */
  videoUrl?: string;
}) {
  return (
    <section
      className={styles.hero}
      aria-labelledby="insights-hero-title"
      data-hero="insights"
    >
      <video
        className={styles.bgVideo}
        src={videoUrl || HERO_VIDEO_FALLBACK}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div className={styles.fade} aria-hidden="true" />
      <HeroReady />
      <div className={styles.inner}>
        <h1
          id="insights-hero-title"
          className={styles.title}
          aria-label={title}
        >
          <span aria-hidden="true">
            <SplitWords text={title} baseDelayMs={90} perWordMs={60} />
          </span>
        </h1>
        <p className={styles.subtitle} aria-label={subtitle}>
          <span aria-hidden="true">
            <SplitWords text={subtitle} baseDelayMs={380} perWordMs={50} />
          </span>
        </p>
      </div>
    </section>
  );
}
