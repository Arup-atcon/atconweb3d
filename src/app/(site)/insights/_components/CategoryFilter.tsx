import Link from "next/link";

import type { InsightCategory } from "@/lib/insights";

import styles from "./CategoryFilter.module.css";

export function CategoryFilter({
  active,
  categories,
  allLabel = "All",
}: {
  active: InsightCategory | null;
  categories: { value: InsightCategory; label: string }[];
  allLabel?: string;
}) {
  return (
    <nav className={styles.wrap} aria-label="Filter insights by category">
      <ul className={styles.list}>
        <li>
          <Link
            href="/insights/"
            className={styles.chip}
            data-active={active === null ? "true" : undefined}
            aria-current={active === null ? "page" : undefined}
            scroll={false}
          >
            {allLabel}
          </Link>
        </li>
        {categories.map((cat) => {
          const isActive = active === cat.value;
          return (
            <li key={cat.value}>
              <Link
                href={`/insights/?category=${cat.value}`}
                className={styles.chip}
                data-active={isActive ? "true" : undefined}
                aria-current={isActive ? "page" : undefined}
                scroll={false}
              >
                {cat.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
