"use client";

import { useEffect } from "react";

/**
 * Scroll-driven light→dark wash, mirroring the insights page. Sets a
 * `--scroll-tint` variable (0→1) on the `[data-tint-root]` element based on how
 * far a `[data-tint-anchor]` element has risen into the viewport. A fixed dark
 * overlay reads that variable as its opacity, so the page progressively washes
 * to dark navy as you scroll toward the dark section — no hard color seam.
 */
export function ScrollTint() {
  useEffect(() => {
    const root = document.querySelector(
      "[data-tint-root]",
    ) as HTMLElement | null;
    if (!root) return;
    const anchor = root.querySelector(
      "[data-tint-anchor]",
    ) as HTMLElement | null;
    if (!anchor) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = anchor.getBoundingClientRect();
      const vh = window.innerHeight;
      // Wash in as the anchor rises from just below the fold to the upper third.
      const start = vh * 0.95;
      const end = vh * 0.55;
      const progress = Math.max(
        0,
        Math.min(1, (start - rect.top) / (start - end)),
      );
      root.style.setProperty("--scroll-tint", progress.toFixed(3));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  return null;
}
