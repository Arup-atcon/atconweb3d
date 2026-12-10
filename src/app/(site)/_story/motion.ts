"use client";

import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let registered = false;

/** Register GSAP plugins once per page lifetime (client only). */
export function motion() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
    gsap.defaults({ ease: "expo.out", duration: 1.2 });
    registered = true;
  }
  return { gsap, ScrollTrigger, SplitText };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Desktop gets the pinned / horizontal choreography; phones get a vertical cut. */
export const MQ_DESKTOP =
  "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
export const MQ_MOBILE =
  "(max-width: 899.98px) and (prefers-reduced-motion: no-preference)";
export const MQ_REDUCED = "(prefers-reduced-motion: reduce)";
