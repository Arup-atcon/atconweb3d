"use client";

import { useEffect, useRef } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import t from "../_ti/ti.module.css";
import p from "./pg.module.css";

type Step = { tag: string; title: string; body: string; img: string };

/** Pinned section: the engagement steps travel sideways as you scroll down. */
export function HSteps({ label, heading, steps }: { label: string; heading: string; steps: Step[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = motion();
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const track = q("[data-track]")[0] as HTMLElement | undefined;
      if (!track) return;
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${dist() + window.innerHeight * 0.5}`,
          pin: q("[data-pin]")[0],
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      tl.to(track, { x: () => -dist(), duration: 1 }, 0);
      tl.fromTo(q("[data-progress]"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      q("[data-step-img]").forEach((img) => tl.fromTo(img, { xPercent: 8 }, { xPercent: -8, duration: 1 }, 0));
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={`${p.hsteps} ${t.onDark}`} aria-labelledby="hsteps-h">
      <div className={p.hstepsPin} data-pin>
        <div className={p.hstepsHead}>
          <div style={{ display: "grid", gap: 18 }}>
            <span className={t.label}>{label}</span>
            <h2 id="hsteps-h">{heading}</h2>
          </div>
        </div>
        <div style={{ overflow: "hidden", display: "grid", alignItems: "center" }}>
          <ol className={p.track} data-track style={{ margin: 0, listStyle: "none" }}>
            {steps.map((s, i) => (
              <li key={s.title} className={p.step}>
                <div className={p.stepMedia}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt="" loading="lazy" data-step-img />
                </div>
                <div className={p.stepBody}>
                  <span className={p.stepNum} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={p.stepTitle}>{s.title}</h3>
                  <p className={p.stepText}>{s.body}</p>
                </div>
                <span className={p.stepTag}>{s.tag}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={p.progress} aria-hidden>
          <span data-progress />
        </div>
      </div>
    </section>
  );
}
