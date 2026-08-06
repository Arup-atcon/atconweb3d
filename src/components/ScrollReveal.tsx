"use client";

import { useEffect } from "react";

/**
 * One observer for the whole page. Any element tagged `data-reveal` starts
 * hidden (see globals.css) and animates in — opacity + rise + slight scale,
 * the Framer appear-animation — when it scrolls into view. Add
 * `style={{ "--reveal-delay": "120ms" }}` to stagger siblings.
 *
 * Elements tagged `data-pop` get the same observer treatment (data-revealed
 * set on entry) but style themselves — used for the Framer scale(.5) spring
 * pop-ins (home §4 process steps, §7 case-study rows).
 *
 * Attribute-based (no wrapper elements) so it never disturbs grid/flex layout.
 * Mount once near the top of a page.
 */
const OBSERVED = "[data-reveal], [data-pop]";

export function ScrollReveal() {
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const revealAll = () => {
      document
        .querySelectorAll(OBSERVED)
        .forEach((el) => el.setAttribute("data-revealed", "true"));
    };

    if (reduce || typeof IntersectionObserver === "undefined") {
      revealAll();
      return;
    }

    const io = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true");
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );

    const els = Array.from(
      document.querySelectorAll(
        "[data-reveal]:not([data-revealed]), [data-pop]:not([data-revealed])",
      ),
    );
    for (const el of els) {
      // Already in view on mount → reveal immediately (no wait, no stuck-hidden).
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.setAttribute("data-revealed", "true");
      } else {
        io.observe(el);
      }
    }

    // bfcache restore: re-check on return navigation.
    const onPageShow = () => {
      document
        .querySelectorAll(
          "[data-reveal]:not([data-revealed]), [data-pop]:not([data-revealed])",
        )
        .forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
            el.setAttribute("data-revealed", "true");
            io.unobserve(el);
          }
        });
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      io.disconnect();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return null;
}
