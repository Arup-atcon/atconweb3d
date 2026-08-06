"use client";

import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";

/* §2a problem-card illustrations.
 *
 * Two layers, so the card is never empty and never depends on JS succeeding:
 *
 *  1. A static SVG (`/home-illos/*.svg`, extracted from the Framer export) is
 *     rendered as a plain <img>. It ships in the server HTML, defines the box,
 *     and is what you see with JS off or if Lottie fails to load.
 *  2. The original Framer Lottie animation is mounted over it with lottie-web
 *     (svg renderer, loop, autoplay — exactly like the live site) and the
 *     static layer is hidden only once Lottie has actually painted.
 *
 * The animation source is `animationUrl` when the CMS has an upload for the
 * card, otherwise the built-in Framer asset for that illustration kind — so
 * the animations play out of the box, before anyone uploads anything.
 *
 * Sizes: tools 221×147 · opinions 218×153 · vendors 234×132 · ownership 223×160.
 */

const ILLOS = {
  tools: {
    src: "/home-illos/tools.svg",
    animation: "/framerusercontent.com/assets/Q0LnOsDYq0IriFSPftmLZDj2c.json",
    w: 221,
    h: 147,
  },
  opinions: {
    src: "/home-illos/opinions.svg",
    animation: "/framerusercontent.com/assets/GaBRloO4gWENUOEVdrxwrg7s.json",
    w: 218,
    h: 153,
  },
  vendors: {
    src: "/home-illos/vendors.svg",
    animation: "/framerusercontent.com/assets/dBBwDT95SZjLVaCOkFmCVW6J2ho.json",
    w: 234,
    h: 132,
  },
  ownership: {
    src: "/home-illos/ownership.svg",
    animation: "/framerusercontent.com/assets/ptoXO8i6oHIwbW19eflrF59SpI.json",
    w: 223,
    h: 160,
  },
} as const;

export type ProblemIlloKind = keyof typeof ILLOS;

export function ProblemIllo({
  kind,
  className,
  animationUrl,
}: {
  kind: ProblemIlloKind;
  className?: string;
  /** Lottie .json URL from the CMS upload. Falls back to the built-in asset. */
  animationUrl?: string | null;
}) {
  // Defensive: the kind comes from a CMS select, so tolerate an unknown value.
  const illo = ILLOS[kind] ?? ILLOS.tools;
  const path = animationUrl || illo.animation;

  const mountRef = useRef<HTMLSpanElement>(null);
  const [lottiePainted, setLottiePainted] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !path) return;

    let disposed = false;
    let anim: AnimationItem | undefined;
    setLottiePainted(false);

    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    import("lottie-web")
      .then((mod) => {
        if (disposed) return;
        anim = mod.default.loadAnimation({
          container: el,
          renderer: "svg",
          loop: true,
          autoplay: !reduce,
          path,
        });
        // Only hand over from the static SVG once Lottie has real DOM.
        anim.addEventListener("DOMLoaded", () => {
          if (disposed) return;
          if (reduce) anim?.goToAndStop(0, true);
          setLottiePainted(true);
        });
        // Bad/missing .json (e.g. a broken CMS upload) — keep the static SVG.
        anim.addEventListener("data_failed", () => {
          if (disposed) return;
          setLottiePainted(false);
        });
      })
      .catch(() => {
        /* chunk failed to load — the static SVG stays visible */
      });

    return () => {
      disposed = true;
      anim?.destroy();
      anim = undefined;
    };
  }, [path]);

  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        position: "relative",
        display: "block",
        aspectRatio: `${illo.w} / ${illo.h}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={illo.src}
        width={illo.w}
        height={illo.h}
        alt=""
        loading="lazy"
        // `visibility` (not `display`) so the box — and the layout — is stable.
        style={lottiePainted ? { visibility: "hidden" } : undefined}
      />
      <span ref={mountRef} style={{ position: "absolute", inset: 0 }} />
    </span>
  );
}
