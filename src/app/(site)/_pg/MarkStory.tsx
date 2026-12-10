"use client";

import { useEffect, useRef } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import {
  LOGO_A_SLASH,
  LOGO_A_STROKE,
  LOGO_GRADIENT,
  LOGO_NAVY,
  LOGO_TCON,
  LOGO_VIEWBOX,
} from "../_ti/logo-geometry";
import t from "../_ti/ti.module.css";
import p from "./pg.module.css";

type Props = {
  label: string;
  left: { k: string; d: string };
  right: { k: string; d: string };
  together: string;
};

/**
 * The idea in the name: the A's two official strokes start apart (direction | delivery),
 * slide together into the A, then the rest of the logo appears. Shapes and colours are the
 * brand file's, untouched; only their position animates.
 */
export function MarkStory({ label, left, right, together }: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = motion();
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      // The A starts centred on screen (the logo shifted right by the TCON width), strokes apart.
      tl.fromTo(q("[data-logo-svg]"), { xPercent: 41 }, { xPercent: 41, duration: 0.01 }, 0);
      tl.fromTo(q("[data-part='slash']"), { x: -150 }, { x: 0, duration: 0.42, ease: "power2.inOut" }, 0.08);
      tl.fromTo(q("[data-part='stroke']"), { x: 150 }, { x: 0, duration: 0.42, ease: "power2.inOut" }, 0.08);
      tl.fromTo(q("[data-side]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1 }, 0.42);
      // Then the logo slides into its centred position as TCON is revealed.
      tl.to(q("[data-logo-svg]"), { xPercent: 0, duration: 0.22, ease: "power2.inOut" }, 0.56);
      tl.fromTo(q("[data-mclip]"), { attr: { width: 0 } }, { attr: { width: 560 }, duration: 0.22, ease: "power2.inOut" }, 0.56);
      tl.fromTo(q("[data-together]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.78);
      tl.set({}, {}, 1);
    }, el);
    return () => ctx.revert();
  }, []);

  const g = LOGO_GRADIENT;
  return (
    <section ref={root} className={p.mark} aria-labelledby="mark-h">
      <div className={p.markStage}>
        <span className={`${t.label} ${p.markHead}`} id="mark-h">
          {label}
        </span>
        <div className={`${p.markSide} ${p.markLeft}`} data-side>
          <b>{left.k}</b>
          <span>{left.d}</span>
        </div>
        <svg className={p.markLogo} data-logo-svg viewBox={LOGO_VIEWBOX} role="img" aria-label="ATCON">
          <defs>
            <linearGradient id="mark-a-grad" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} gradientUnits="userSpaceOnUse">
              {g.stops.map(([o, c]) => (
                <stop key={o} offset={o} stopColor={c} />
              ))}
            </linearGradient>
            <clipPath id="mark-tcon-clip">
              <rect data-mclip x="130" y="-10" width="560" height="134" />
            </clipPath>
          </defs>
          <path data-part="slash" d={LOGO_A_SLASH} fill={LOGO_NAVY} />
          <path data-part="stroke" d={LOGO_A_STROKE} fill="url(#mark-a-grad)" />
          <g clipPath="url(#mark-tcon-clip)">
            <path d={LOGO_TCON} fill={LOGO_NAVY} />
          </g>
        </svg>
        <div className={`${p.markSide} ${p.markRight}`} data-side>
          <b>{right.k}</b>
          <span>{right.d}</span>
        </div>
        <p className={p.markLine} data-together>
          {together}
        </p>
      </div>
    </section>
  );
}
