"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./WordRevealStatement.module.css";

/**
 * Framer-parity scroll-pinned statement.
 *
 * Live DOM (atconglobal.com):
 *  - section height 300vh
 *  - sticky child: top: calc(50px + 50vh); transform: translateY(-50%)
 *  - max-width 900px, Geist 56px / line-height 1, center
 *  - ghost layer: full text, color #0065ED @ opacity 0.1
 *  - word spans on top: opacity 0 → 1 (black) left-to-right as you scroll
 */
export function WordRevealStatement({
  lead,
  text,
}: {
  lead?: string;
  text: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = Math.max(rect.height - vh, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      setProgress(scrolled / total);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Finish the reveal ~15% before unpin so the full line is readable while pinned.
  const lit = (progress / 0.85) * words.length;

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <div className={styles.sticky}>
        <div className={styles.inner}>
          {lead ? <span className={styles.lead}>{lead}</span> : null}
          <div className={styles.statement} aria-label={text}>
            {/* Ghost: always-present blue wash under the words (live opacity 0.1). */}
            <div className={styles.ghost} aria-hidden="true">
              {text}
            </div>
            <p className={styles.words} aria-hidden="true">
              {words.map((w, i) => {
                // Word fully lit once scroll has passed its index.
                const opacity = Math.max(0, Math.min(1, lit - i));
                return (
                  <span
                    key={`${i}-${w}`}
                    className={styles.word}
                    style={{ opacity }}
                  >
                    {w}
                    {i < words.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
