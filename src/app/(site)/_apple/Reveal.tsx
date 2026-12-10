"use client";

import { useEffect } from "react";

/** Fades blocks marked data-reveal in once as they enter, Apple-style. Content is visible without JS. */
export function Reveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-a-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((e) => e.setAttribute("data-in", ""));
      return;
    }
    els.forEach((e) => e.setAttribute("data-armed", ""));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.setAttribute("data-in", "");
          io.unobserve(en.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return null;
}
