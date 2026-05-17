"use client";

import { useEffect, useState } from "react";
import styles from "../page.module.css";

const ACTIVE_OFFSET_PX = 150;

export function StickyToc({ items }: { items: { id: string; text: string }[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (items.length === 0) return;

    let raf = 0;
    const compute = () => {
      let current = 0;
      for (let i = 0; i < items.length; i++) {
        const el = document.getElementById(items[i].id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) current = i;
      }
      setActiveIndex(current);
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        compute();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    compute();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <aside className={styles.tocWrap}>
      <nav className={styles.toc} aria-label="Table of contents">
        <ol className={styles.tocList}>
          {items.map((item, i) => {
            const isActive = i === activeIndex;
            return (
              <li
                key={`${item.id}-${i}`}
                className={isActive ? styles.tocActive : undefined}
              >
                <a href={`#${item.id}`} className={styles.tocLink}>
                  <span
                    className={styles.tocDot}
                    data-active={isActive ? "true" : "false"}
                    aria-hidden="true"
                  />
                  <span className={styles.tocText}>{item.text}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}
