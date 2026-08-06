import type { Metadata } from "next";
import Link from "next/link";

import styles from "./page.module.css";

/** Segment 404 for unknown insight slugs — must stay noindex. */
export const metadata: Metadata = {
  title: "Insight not found",
  robots: { index: false, follow: true },
};

export default function InsightNotFound() {
  return (
    <article className={styles.article}>
      <div className={styles.container}>
        <div className={styles.meta}>
          <span className={styles.category}>404</span>
          <span>Insight not found</span>
        </div>
        <h1 className={styles.title}>This story isn&rsquo;t here.</h1>
        <p className={styles.excerpt}>
          The article you&rsquo;re looking for has moved or no longer exists.
          Head back to the index for the latest writing from the Atcon team.
        </p>
        <div className={styles.footerNav}>
          <Link href="/insights/" className={styles.backLink}>
            <span aria-hidden="true">&larr;</span>
            All insights
          </Link>
        </div>
      </div>
    </article>
  );
}
