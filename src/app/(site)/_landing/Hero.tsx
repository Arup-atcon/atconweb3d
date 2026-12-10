"use client";

import { useEffect, useRef, useState } from "react";

import { MQ_DESKTOP, MQ_MOBILE, motion, prefersReducedMotion } from "../_story/motion";
import s from "./landing.module.css";

const FRAMES = 120;
/** Where the frame's centre (the object) sits, as a share of stage height. */
const OBJECT_Y = 0.6;
const src = (set: "hero" | "hero-sm", i: number) =>
  `/landing/${set}/${String(i).padStart(3, "0")}.webp`;

/** Coarse-to-fine load order: every 16th frame first, then 8th, 4th… */
function loadOrder(n: number) {
  const seen = new Set<number>();
  const order: number[] = [];
  for (let step = 16; step >= 1; step /= 2)
    for (let i = 0; i < n; i += step)
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
  if (!seen.has(n - 1)) order.push(n - 1);
  return order;
}

export type HeroProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  problems: string[];
  orderLead: string;
  orderLine: string;
};

/**
 * Apple-style scroll film: a Remotion-rendered sequence of ATCON's lattice
 * assembling from chaos, drawn to a canvas frame by frame as you scroll,
 * while the headline lands in three beats (promise → problem → order).
 */
export function Hero(p: HeroProps) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    if (!el || !cv || prefersReducedMotion()) return;
    const ctx2d = cv.getContext("2d");
    if (!ctx2d) return;

    const set = window.innerWidth < 900 ? "hero-sm" : "hero";
    const images: (HTMLImageElement | null)[] = Array(FRAMES).fill(null);
    let target = 0;
    let shown = -1;
    let alive = true;

    const nearestLoaded = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (images[i - d]) return i - d;
        if (images[i + d]) return i + d;
      }
      return -1;
    };

    const draw = () => {
      const i = nearestLoaded(target);
      if (i < 0 || i === shown) return;
      const img = images[i]!;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      // Fit by height so the finished lattice is always whole; the frame's
      // edges are the page grey, so any side gap is invisible.
      const scale = (cv.height / img.naturalHeight) * 0.94;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx2d.fillStyle = "#f5f5f7";
      ctx2d.fillRect(0, 0, cv.width, cv.height);
      ctx2d.drawImage(img, (cv.width - dw) / 2, cv.height * OBJECT_Y - dh / 2, dw, dh);
      shown = i;
      if (!ready) setReady(true);
    };

    // Progressive loading, a few requests at a time.
    const queue = loadOrder(FRAMES);
    const pump = () => {
      const i = queue.shift();
      if (i === undefined || !alive) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        images[i] = img;
        shown = -1; // a closer frame may now exist
        draw();
        pump();
      };
      img.onerror = pump;
      img.src = src(set, i);
    };
    for (let k = 0; k < 4; k++) pump();

    const onResize = () => {
      shown = -1;
      draw();
    };
    window.addEventListener("resize", onResize);

    const { gsap, ScrollTrigger } = motion();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          // The film finishes at 85% so the final lattice holds under beat 3.
          target = Math.min(FRAMES - 1, Math.round((self.progress / 0.85) * (FRAMES - 1)));
          draw();
        },
      });

      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add({ d: MQ_DESKTOP, m: MQ_MOBILE }, () => {
        gsap.from(q("[data-beat='1'] > *"), {
          y: 30,
          autoAlpha: 0,
          duration: 1.2,
          stagger: 0.08,
          ease: "expo.out",
          delay: 0.1,
        });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.to(q("[data-beat='1']"), { autoAlpha: 0, y: -40, duration: 0.08 }, 0.2)
          .fromTo(q("[data-beat='2']"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.3)
          .to(q("[data-beat='2']"), { autoAlpha: 0, y: -40, duration: 0.08 }, 0.56)
          .fromTo(q("[data-beat='3']"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.68)
          .to(q("[data-cue]"), { autoAlpha: 0, duration: 0.05 }, 0.05)
          .set({}, {}, 1);
      });
    }, el);

    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={section} className={s.hero} aria-label="Introduction">
      <div className={s.heroStage}>
        <div className={s.heroCopy}>
          <div className={s.beat} data-beat="1">
            <span className={s.eyebrow}>{p.eyebrow}</span>
            <h1 className={s.heroTitle}>{p.title}</h1>
            <p className={s.heroSub}>{p.subtitle}</p>
            <div className={s.ctaRow}>
              <a className={s.btn} href={p.primary.href}>
                {p.primary.label}
              </a>
              <a className={s.btnLink} href={p.secondary.href}>
                {p.secondary.label} <span aria-hidden>›</span>
              </a>
            </div>
          </div>

          <div className={s.beat} data-beat="2" style={{ visibility: "hidden" }}>
            <span className={s.eyebrow}>The problem</span>
            <p className={s.beatTitle}>{p.problems.join(". ")}.</p>
          </div>

          <div className={s.beat} data-beat="3" style={{ visibility: "hidden" }}>
            <span className={s.eyebrow}>{p.orderLead}</span>
            <p className={s.beatTitle}>
              {p.orderLine.split("ATCON").map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 ? <span className={s.blue}>ATCON</span> : null}
                </span>
              ))}
            </p>
          </div>
        </div>

        <div className={s.heroCanvasWrap} data-ready={ready}>
          {/* First frame = LCP image and the no-JS / reduced-motion view. */}
          <picture>
            {/* Reduced motion shows the finished system instead of the chaos. */}
            <source srcSet={src("hero", FRAMES - 1)} media="(prefers-reduced-motion: reduce)" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={s.heroPoster}
              src={src("hero", 0)}
              alt=""
              fetchPriority="high"
              width={1600}
              height={900}
            />
          </picture>
          <canvas ref={canvas} className={s.heroCanvas} aria-hidden="true" />
        </div>

        <span className={s.scrollCue} data-cue aria-hidden="true">
          Scroll
        </span>
      </div>
    </section>
  );
}
