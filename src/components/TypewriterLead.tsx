"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./TypewriterLead.module.css";

/**
 * Framer-parity typewriter for "THIS IS WHERE ATCON COMES IN".
 * Live (data-framer-name="animation1"): types char-by-char into view with a
 * 2px #111 caret, and paints the highlight (ATCON) with the brand gradient
 * as those letters appear.
 */
export function TypewriterLead({
  text,
  highlight = "ATCON",
  msPerChar = 48,
}: {
  text: string;
  highlight?: string;
  /** Milliseconds between characters — ~48ms matches a snappy Framer pace. */
  msPerChar?: number;
}) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setCount(text.length);
      setDone(true);
      return;
    }

    const el = rootRef.current;
    if (!el) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let typing = false;

    const clearTimer = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const typeFromStart = () => {
      clearTimer();
      typing = true;
      setDone(false);
      let i = 0;
      setCount(0);
      const step = () => {
        if (cancelled) return;
        i += 1;
        if (i >= text.length) {
          setCount(text.length);
          setDone(true);
          typing = false;
          return;
        }
        setCount(i);
        timer = setTimeout(step, msPerChar);
      };
      // Small beat before the first glyph, like Framer’s appear delay.
      timer = setTimeout(step, 120);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!typing) typeFromStart();
        } else {
          clearTimer();
          typing = false;
          setCount(0);
          setDone(false);
        }
      },
      { threshold: 0.35, rootMargin: "0px 0px -8% 0px" },
    );

    io.observe(el);
    return () => {
      cancelled = true;
      clearTimer();
      io.disconnect();
    };
  }, [text, msPerChar, reduceMotion]);

  const shown = text.slice(0, count);

  return (
    <p ref={rootRef} className={styles.lead} aria-label={text}>
      <span className={styles.srOnly}>{text}</span>
      <span className={styles.typed} aria-hidden="true">
        {renderTyped(text, shown, highlight, styles.grad)}
        {!reduceMotion ? (
          <span
            className={styles.caret}
            data-blink={done ? "true" : "false"}
            data-visible={count > 0 || done ? "true" : "false"}
          />
        ) : null}
      </span>
    </p>
  );
}

/** Gradient-highlight `highlight` inside the fully typed `full` string, for
 *  the currently revealed prefix `shown` (including partial mid-word). */
function renderTyped(
  full: string,
  shown: string,
  highlight: string,
  gradClass: string,
) {
  if (!shown) return null;
  if (!highlight) return shown;

  const hiStart = full.toUpperCase().indexOf(highlight.toUpperCase());
  if (hiStart < 0) return shown;

  const hiEnd = hiStart + highlight.length;
  const n = shown.length;

  if (n <= hiStart) return shown;

  const before = shown.slice(0, hiStart);
  if (n <= hiEnd) {
    return (
      <>
        {before}
        <span className={gradClass}>{shown.slice(hiStart)}</span>
      </>
    );
  }

  return (
    <>
      {before}
      <span className={gradClass}>{shown.slice(hiStart, hiEnd)}</span>
      {shown.slice(hiEnd)}
    </>
  );
}
