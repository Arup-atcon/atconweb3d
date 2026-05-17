import { Fragment, type CSSProperties } from "react";

import styles from "./InsightsHero.module.css";
import { HeroReady } from "./HeroReady";

const HERO_VIDEO = "/assets/insights/hero.webm";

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

export function InsightsHero() {
  return (
    <section
      className={styles.hero}
      aria-labelledby="insights-hero-title"
      data-hero="insights"
    >
      <video
        className={styles.bgVideo}
        src={HERO_VIDEO}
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
        <h1 id="insights-hero-title" className={styles.title} aria-label={TITLE}>
          <span aria-hidden="true">
            <SplitWords text={TITLE} baseDelayMs={90} perWordMs={60} />
          </span>
        </h1>
        <p className={styles.subtitle} aria-label={SUBTITLE}>
          <span aria-hidden="true">
            <SplitWords text={SUBTITLE} baseDelayMs={380} perWordMs={50} />
          </span>
        </p>
      </div>
    </section>
  );
}
