"use client";

import { useEffect, useRef } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import t from "../_ti/ti.module.css";
import { Timecode } from "../_ti/Timecode";
import type { IntroTag } from "./content";
import p from "./pg.module.css";

type Props = {
  label: string;
  title: string;
  lede: string;
  image: { src: string; sm: string };
  meta: string[];
  tags: IntroTag[];
};

/**
 * Inner-page opening. The image wipes up into a card on the right, the title rises line by line;
 * scrolling expands the card to full bleed, then detection tags lock onto the picture.
 */
export function PageIntro({ label, title, lede, image, meta, tags }: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap, SplitText } = motion();
    const q = gsap.utils.selector(el);
    let split: { revert: () => void; lines: Element[] } | null = null;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ d: "(min-width: 900px)", m: "(max-width: 899.98px)" }, (c) => {
        const desk = Boolean(c.conditions?.d);
        const card = desk ? "inset(16% 5% 16% 52% round 4px)" : "inset(50% 5% 10% 5% round 4px)";

        // Load: wipe the picture up into its card, raise the title.
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro.fromTo(q("[data-media]"), { clipPath: desk ? "inset(100% 5% 16% 52% round 4px)" : "inset(100% 5% 10% 5% round 4px)" }, { clipPath: card, duration: 1.6, ease: "expo.inOut" }, 0);
        intro.fromTo(q("[data-media] img"), { scale: 1.45 }, { scale: 1.15, duration: 2.2 }, 0.1);
        const h1 = q("[data-title]")[0];
        if (h1) {
          split = SplitText.create(h1, { type: "lines", mask: "lines" }) as unknown as typeof split;
          if (split) intro.from(split.lines, { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.35);
        }
        intro.from(q("[data-fade]"), { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.08 }, 0.7);

        // Scroll: card → full bleed, then the tags lock on.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.fromTo(q("[data-media]"), { clipPath: card }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.5, immediateRender: false }, 0);
        tl.to(q("[data-media] img"), { scale: 1, duration: 0.6 }, 0);
        tl.to(q("[data-veil]"), { autoAlpha: 1, duration: 0.3 }, 0.2);
        tl.to(q("[data-copy]"), { y: desk ? -40 : -20, duration: 0.6 }, 0);
        q("[data-tag]").forEach((n, i) => {
          tl.fromTo(n, { autoAlpha: 0, scale: 1.4 }, { autoAlpha: 1, scale: 1, duration: 0.08 }, 0.5 + i * 0.1);
        });
        tl.fromTo(q("[data-scanline]"), { yPercent: -100, autoAlpha: 1 }, { yPercent: 700, autoAlpha: 0, duration: 0.35 }, 0.42);
        tl.set({}, {}, 1);
      });
    }, el);

    return () => {
      ctx.revert();
      split?.revert();
    };
  }, []);

  return (
    <section ref={root} className={p.intro} aria-labelledby="page-title">
      <div className={p.introStage}>
        <div className={p.introMedia} data-media>
          <div className={p.cover}>
            <picture>
              <source media="(max-width: 899.98px)" srcSet={image.sm} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.src} alt="" fetchPriority="high" />
            </picture>
            {tags.map((g) => (
              <div
                key={g.tag}
                className={p.tagBox}
                data-tag
                aria-hidden
                style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.w}%`, height: `${g.h}%` }}
              >
                <span className={p.tagLabel}>
                  <b>{g.tag}</b>
                  {g.label}
                </span>
              </div>
            ))}
          </div>
          <div className={p.scanline} data-scanline aria-hidden />
        </div>
        <div className={p.introVeil} data-veil aria-hidden />

        <div className={p.introCopy} data-copy>
          <span className={t.label} data-fade>
            {label}
          </span>
          <h1 id="page-title" className={`${t.display} ${p.introTitle}`} data-title>
            {title}
          </h1>
          <p className={p.introLede} data-fade>
            {lede}
          </p>
        </div>

        <div className={p.introMeta} data-fade aria-hidden>
          {meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
          <Timecode label="REC" />
        </div>
        <span className={p.cue} data-fade aria-hidden>
          Scroll
        </span>
      </div>
    </section>
  );
}
