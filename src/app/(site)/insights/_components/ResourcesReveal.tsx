"use client";

import { useEffect } from "react";

export function ResourcesReveal() {
  useEffect(() => {
    const section = document.querySelector("[data-resources-section]") as HTMLElement | null;
    if (!section) return;

    // If the section is already above the bottom 20% of the viewport when
    // we mount (typical after a hash navigation, bfcache restore, or a
    // back-nav from a download link), reveal immediately so the cards never
    // appear missing.
    const revealIfInView = () => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.8) {
        section.setAttribute("data-revealed", "true");
        return true;
      }
      return false;
    };

    if (revealIfInView()) return;

    if (typeof IntersectionObserver === "undefined") {
      section.setAttribute("data-revealed", "true");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            section.setAttribute("data-revealed", "true");
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0 },
    );

    io.observe(section);

    // bfcache: on back/forward navigation the page is restored from cache
    // and useEffect does NOT re-run, but the IntersectionObserver above was
    // disconnected the first time around. Re-check on pageshow.
    const onPageShow = () => {
      if (revealIfInView()) io.disconnect();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      io.disconnect();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return null;
}
