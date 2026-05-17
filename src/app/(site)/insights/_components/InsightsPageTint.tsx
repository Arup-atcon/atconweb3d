"use client";

import { useEffect } from "react";

export function InsightsPageTint() {
  useEffect(() => {
    const page = document.querySelector(".insights-page") as HTMLElement | null;
    if (!page) return;
    const anchor = page.querySelector("[data-tint-anchor]") as HTMLElement | null;
    if (!anchor) return;

    let ticking = false;

    const update = () => {
      const rect = anchor.getBoundingClientRect();
      const vh = window.innerHeight;
      // Start tinting as soon as the heading peeks into the viewport bottom,
      // finish quickly so the cards above visibly wash blue together.
      const start = vh * 0.9;
      const end = vh * 0.65;
      const range = start - end;
      const raw = (start - rect.top) / range;
      const progress = Math.max(0, Math.min(1, raw));
      page.style.setProperty("--insights-tint", progress.toFixed(3));
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // bfcache restore: page is restored from cache without re-running
    // useEffect, so refresh the tint value when the page becomes visible.
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  return null;
}
