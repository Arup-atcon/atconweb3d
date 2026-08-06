import { InsightsHero } from "./_components/InsightsHero";
import { CategoryFilter } from "./_components/CategoryFilter";
import { INSIGHT_CATEGORIES } from "@/lib/insights";
import styles from "./loading.module.css";

const SKELETON_COUNT = 6;

export default function InsightsLoading() {
  return (
    <>
      <InsightsHero />
      <div className="site-container">
        <CategoryFilter active={null} categories={INSIGHT_CATEGORIES} />
        <section
          className={styles.grid}
          aria-busy="true"
          aria-label="Loading insights"
        >
          <article className={`${styles.card} ${styles.cardFeatured}`}>
            <div className={`${styles.media} ${styles.shimmer}`} />
            <div className={styles.body}>
              <div
                className={`${styles.line} ${styles.lineMeta} ${styles.shimmer}`}
              />
              <div
                className={`${styles.line} ${styles.lineTitle} ${styles.shimmer}`}
              />
              <div
                className={`${styles.line} ${styles.lineTitleShort} ${styles.shimmer}`}
              />
              <div
                className={`${styles.line} ${styles.lineText} ${styles.shimmer}`}
              />
              <div
                className={`${styles.line} ${styles.lineText} ${styles.shimmer}`}
              />
              <div
                className={`${styles.line} ${styles.lineTextShort} ${styles.shimmer}`}
              />
            </div>
          </article>
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <article key={i} className={styles.card}>
              <div className={`${styles.media} ${styles.shimmer}`} />
              <div className={styles.body}>
                <div
                  className={`${styles.line} ${styles.lineMeta} ${styles.shimmer}`}
                />
                <div
                  className={`${styles.line} ${styles.lineTitle} ${styles.shimmer}`}
                />
                <div
                  className={`${styles.line} ${styles.lineTitleShort} ${styles.shimmer}`}
                />
                <div
                  className={`${styles.line} ${styles.lineText} ${styles.shimmer}`}
                />
                <div
                  className={`${styles.line} ${styles.lineTextShort} ${styles.shimmer}`}
                />
              </div>
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
