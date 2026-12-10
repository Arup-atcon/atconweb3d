"use client";

import { useEffect, useRef, useState } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import s from "./office.module.css";

export type Step = { title: string; description: string };

const PLACES = ["At the café", "At your table", "Inside your team", "Week after week"];
const PHOTOS = ["o1", "o2", "o3", "o4"];
const ALTS = [
  "Two people in conversation at a café table, one taking notes",
  "A team workshop around a table covered in sketches and sticky notes",
  "Engineers pair-programming in a bright open-plan office",
  "A leadership team reviewing results on a wall screen",
];

/**
 * "How we work" as places, not a diagram: one European workplace per step,
 * crossfading as the steps scroll by.
 */
export function OfficeSection({ eyebrow, heading, steps }: { eyebrow: string; heading: string; steps: Step[] }) {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const list = steps.slice(0, 4);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = motion();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setStep(Math.min(list.length - 1, Math.floor(self.progress * list.length))),
      });
      // Slow push-in on every photo while the section is pinned.
      gsap.fromTo(
        el.querySelectorAll("[data-photo] img"),
        { scale: 1.08 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [list.length]);

  return (
    <section ref={root} className={s.office} id="how-we-work" aria-labelledby="office-h">
      <div className={s.stage}>
        <div className={s.photos}>
          {list.map((_, i) => (
            <picture key={i} className={s.photo} data-photo data-active={i === step}>
              <source media="(max-width: 899.98px)" srcSet={`/landing/img/${PHOTOS[i]}-sm.webp`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/landing/img/${PHOTOS[i]}.webp`}
                alt={ALTS[i]}
                width={2400}
                height={1340}
                loading={i === 0 ? "eager" : "lazy"}
              />
            </picture>
          ))}
        </div>
        <div className={s.copy}>
          <span className={s.eyebrow}>{eyebrow}</span>
          <h2 id="office-h" className={s.heading}>
            {heading}
          </h2>
          <ol className={s.steps}>
            {list.map((st, i) => (
              <li key={i} className={s.step} data-active={i === step}>
                <span className={s.place}>
                  {String(i + 1).padStart(2, "0")} · {PLACES[i]}
                </span>
                <h3 className={s.stepTitle}>{st.title}</h3>
                <p className={s.stepDesc}>{st.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
