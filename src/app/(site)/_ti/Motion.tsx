"use client";

import { useEffect } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";

/**
 * Home-page motion layer, declared in markup:
 *   [data-split]     headline lines rise out of a mask, one after another
 *   [data-wipe]      media is uncovered by a clip-path wipe while the image settles from 1.25×
 *   [data-parallax]  image drifts against the scroll (needs an overflow-hidden parent)
 *   [data-expand]    section grows from an inset card to full bleed as it enters
 *   [data-sweep]     ruled grid draws in left to right
 *   [data-stagger]   direct children rise in sequence
 *   [data-fillwords] words go from faint to solid, scrubbed by scroll
 */
export function Motion() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap, ScrollTrigger, SplitText } = motion();
    const splits: { revert: () => void }[] = [];

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "ti-line" });
        splits.push(split);
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.25,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-wipe]").forEach((el) => {
        const img = el.querySelector("img");
        const dir = el.dataset.wipe || "up";
        const from =
          dir === "left" ? "inset(0 100% 0 0)" : dir === "right" ? "inset(0 0 0 100%)" : "inset(100% 0 0 0)";
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        tl.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
        if (img) tl.from(img, { scale: 1.25, duration: 2, ease: "expo.out" }, 0.1);
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = Number(el.dataset.parallax || 10);
        gsap.fromTo(
          el,
          { yPercent: -amt, scale: 1 + amt / 50 },
          {
            yPercent: amt,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-expand]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(7% 5% 0% 5%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 25%", scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-sweep]").forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.6, ease: "expo.inOut" });
        tl.from(el.children, { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.06, ease: "expo.out" }, 0.5);
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.from(el.children, {
          autoAlpha: 0,
          y: 56,
          duration: 1.3,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // Layer band: the slab lifts, the title slides in from both sides.
      gsap.utils.toArray<HTMLElement>("[data-band]").forEach((el) => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
        tl.fromTo(el.querySelector("[data-band-img]"), { scale: 1.18, yPercent: 6 }, { scale: 1, yPercent: -6, duration: 1 }, 0);
        el.querySelectorAll<HTMLElement>("[data-band-word]").forEach((w) => {
          const dir = Number(w.dataset.bandWord);
          tl.fromTo(w, { xPercent: dir * 30, autoAlpha: 0.15 }, { xPercent: 0, autoAlpha: 1, duration: 0.55 }, 0);
        });
        gsap.from(el.querySelectorAll("[data-band-note]"), {
          autoAlpha: 0,
          x: -24,
          duration: 1.1,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 45%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-fillwords]").forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        splits.push(split);
        gsap.fromTo(
          split.words,
          { opacity: 0.18 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  return null;
}
