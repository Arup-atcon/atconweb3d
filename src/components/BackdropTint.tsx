"use client";

import { useEffect } from "react";

/**
 * Home-page scroll backdrop (gradual wash).
 * Sets a `--scroll-tint` variable (0→1) on the tint root element based on how
 * far the triggers have risen into the viewport. The fixed `.backdrop` layer
 * reads it via `.backdrop::after { opacity: var(--scroll-tint) }`.
 *
 * trg-1: Light -> Dark
 * trg-2: Dark -> Light
 * trg-3: Light -> Dark
 *
 * Tint root resolution: prefer an explicit `[data-tint-root]`, else fall back
 * to the `[data-backdrop]` layer's parent. The fallback matters because the
 * page shell declares `--scroll-tint: 0` on itself, so writing the variable any
 * higher up (e.g. on <html>) would be shadowed by that declaration and the wash
 * would never apply.
 */
export function BackdropTint({ triggers }: { triggers: string[] }) {
  // Depend on a primitive so a fresh array literal from the parent on each
  // render doesn't tear down and re-create the listeners.
  const triggerKey = triggers.join(",");

  useEffect(() => {
    const ids = triggerKey.split(",").filter(Boolean);
    const backdrop = document.querySelector<HTMLElement>("[data-backdrop]");
    const root =
      document.querySelector<HTMLElement>("[data-tint-root]") ??
      backdrop?.parentElement ??
      null;
    if (!root) return;

    let els: HTMLElement[] = [];
    const collect = () => {
      els = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);
    };
    collect();

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;

      let currentTint = 0;

      for (let i = 0; i < els.length; i++) {
        const rect = els[i].getBoundingClientRect();
        // Progress for this specific trigger (0 to 1)
        const start = vh * 0.9;
        const end = vh * 0.65;
        const progress = Math.max(
          0,
          Math.min(1, (start - rect.top) / (start - end)),
        );

        // trg-1 (i=0) washes 0 -> 1
        // trg-2 (i=1) washes 1 -> 0
        // trg-3 (i=2) washes 0 -> 1
        if (progress > 0) {
          if (i % 2 === 0) {
            currentTint = progress;
          } else {
            currentTint = 1 - progress;
          }
        }
      }

      root.style.setProperty("--scroll-tint", currentTint.toFixed(3));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("pageshow", update);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pageshow", update);
    };
  }, [triggerKey]);

  return null;
}
