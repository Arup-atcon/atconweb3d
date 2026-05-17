import type { InsightListItem } from "@/lib/insights";

import { InsightCard } from "./InsightCard";
import styles from "./InsightGrid.module.css";

export function InsightGrid({ insights, featureFirst = false }: { insights: InsightListItem[]; featureFirst?: boolean }) {
  if (insights.length === 0) {
    return (
      <div className={styles.empty}>
        <h3>No insights yet in this category.</h3>
        <p>Check back soon — we publish new articles every month.</p>
      </div>
    );
  }

  const [first, ...rest] = insights;
  const showFeatured = featureFirst && first;

  return (
    <section className={styles.grid} aria-label="Insights">
      {showFeatured ? (
        <>
          <InsightCard insight={first} featured />
          {rest.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </>
      ) : (
        insights.map((insight) => <InsightCard key={insight.id} insight={insight} />)
      )}
    </section>
  );
}
