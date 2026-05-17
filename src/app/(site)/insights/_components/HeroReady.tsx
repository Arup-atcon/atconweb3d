"use client";

import { useEffect } from "react";

export function HeroReady() {
  useEffect(() => {
    const hero = document.querySelector(
      '[data-hero="insights"]',
    ) as HTMLElement | null;
    if (!hero) return;
    if (hero.dataset.ready === "true") return;
    requestAnimationFrame(() => {
      hero.setAttribute("data-ready", "true");
    });
  }, []);
  return null;
}
