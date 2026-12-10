"use client";

import { useEffect, useRef, useState } from "react";

import { MQ_DESKTOP, MQ_MOBILE, motion, prefersReducedMotion } from "../_story/motion";
import s from "./fall.module.css";

/** Shot A (Runway · Veo 3.1): five pillars standing, then falling one by one. */
const FRAMES = 106;
const FILM_SECONDS = 4.4;
/** When each of the first four pillars falls, in film seconds. */
const FALLS = [2.0, 2.55, 3.1, 3.65];
/** Scroll window (section progress) the film is scrubbed across. */
const FILM_START = 0.06;
const FILM_END = 0.5;
const atFilm = (sec: number) => FILM_START + (sec / FILM_SECONDS) * (FILM_END - FILM_START);

const src = (set: "story" | "story-sm", i: number) =>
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
  return order;
}

export type FallSectionProps = {
  hook: string;
  hookSub: string;
  problems: string[];
  catchLine: string;
  title: string;
  subtitle: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

/**
 * Opening film, scrubbed by scroll:
 *   five pillars stand → the problems fall one by one → "your business" is next
 *   → Here comes ATCON (official logo) → the promise.
 */
export function FallSection(p: FallSectionProps) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const problems = p.problems.slice(0, 4);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || prefersReducedMotion()) return;
    const ctx2d = cv.getContext("2d");
    if (!ctx2d) return;

    const mobile = window.innerWidth < 900;
    const set = mobile ? "story-sm" : "story";
    /** Horizontal focus when the frame is cropped (the pillars sit right of centre). */
    const focusX = mobile ? 0.62 : 0.5;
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
      const img = images[i];
      if (!img) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(cv.clientWidth * dpr);
      const h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      // Cover the stage, cropping around the focus point.
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx2d.drawImage(img, (w - dw) * focusX, (h - dh) / 2, dw, dh);
      shown = i;
      setReady(true);
    };

    const queue = loadOrder(FRAMES);
    const pump = () => {
      const i = queue.shift();
      if (i === undefined || !alive) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        images[i] = img;
        shown = -1;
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
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const f = (self.progress - FILM_START) / (FILM_END - FILM_START);
          target = Math.round(Math.min(1, Math.max(0, f)) * (FRAMES - 1));
          draw();
        },
      });

      const mm = gsap.matchMedia();
      mm.add({ d: MQ_DESKTOP, m: MQ_MOBILE }, () => {
        gsap.from(q("[data-beat='hook'] > *"), {
          y: 28,
          autoAlpha: 0,
          duration: 1.2,
          stagger: 0.08,
          delay: 0.15,
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5 },
        });
        const show = (sel: string, at: number, until?: number) => {
          tl.fromTo(q(sel), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.03 }, at);
          if (until !== undefined) tl.to(q(sel), { autoAlpha: 0, y: -24, duration: 0.03 }, until);
        };

        tl.to(q("[data-cue]"), { autoAlpha: 0, duration: 0.03 }, 0.02);
        // Hook holds while the pillars stand, then gives way to the chain.
        tl.to(q("[data-beat='hook']"), { autoAlpha: 0, y: -24, duration: 0.03 }, atFilm(1.6));
        show("[data-beat='chain']", atFilm(1.8), FILM_END + 0.01);
        tl.fromTo(q("[data-beat='problems']"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, atFilm(1.8));
        // Each problem lights up as its pillar falls.
        FALLS.slice(0, problems.length).forEach((sec, i) => {
          tl.fromTo(
            q(`[data-problem='${i}']`),
            { autoAlpha: 0.28 },
            { autoAlpha: 1, duration: 0.012 },
            atFilm(sec),
          );
          tl.fromTo(
            q(`[data-problem='${i}'] [data-strike]`),
            { scaleX: 0 },
            { scaleX: 1, duration: 0.03 },
            atFilm(sec),
          );
        });
        tl.to(q("[data-beat='problems']"), { autoAlpha: 0, duration: 0.03 }, FILM_END + 0.04);
        show("[data-beat='next']", FILM_END + 0.03, 0.62);

        // Here comes ATCON: the film steps back, the official logo arrives.
        tl.to(q("[data-film]"), { opacity: 0.14, scale: 1.04, duration: 0.06 }, 0.62);
        show("[data-beat='atcon']", 0.65, 0.8);
        tl.fromTo(
          q("[data-logo]"),
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.06, ease: "power2.out" },
          0.67,
        );
        show("[data-beat='promise']", 0.83);
        tl.set({}, {}, 1);
      });
    }, el);

    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, [problems.length]);

  return (
    <section ref={root} className={s.fall} aria-label="Introduction">
      <div className={s.stage}>
        <div className={s.film} data-film data-ready={ready}>
          {/* First frame: LCP image, no-JS view. Reduced motion shows the last frame instead (CSS). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.poster} src={src("story", 0)} alt="" fetchPriority="high" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.posterEnd} src={src("story", FRAMES - 1)} alt="" loading="lazy" />
          <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
        </div>

        <div className={s.copy}>
          <div className={s.beat} data-beat="hook">
            <span className={s.eyebrow}>ATCON Global · Brussels</span>
            <h1 className={s.hook}>{p.hook}</h1>
            <p className={s.sub}>{p.hookSub}</p>
          </div>

          <div className={s.beat} data-beat="chain" style={{ visibility: "hidden" }}>
            <span className={s.eyebrow}>Every growing company knows this</span>
            <p className={s.line}>One problem knocks over the next.</p>
          </div>

          <div className={s.beat} data-beat="next" style={{ visibility: "hidden" }}>
            <span className={s.eyebrow}>05 · Your business</span>
            <p className={s.line}>And your business is next.</p>
          </div>

          <div className={s.beat} data-beat="atcon" style={{ visibility: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={s.logo}
              data-logo
              src="/brand/atcon-logo-dark.svg"
              alt="ATCON"
              width={673}
              height={114}
            />
            <p className={s.line}>{p.catchLine}</p>
          </div>

          <div className={`${s.beat} ${s.promise}`} data-beat="promise" style={{ visibility: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.logoSm} src="/brand/atcon-logo-dark.svg" alt="" width={673} height={114} />
            <p className={s.title}>{p.title}</p>
            <p className={s.sub}>{p.subtitle}</p>
            <div className={s.ctas}>
              <a className={s.btn} href={p.primary.href}>
                {p.primary.label}
              </a>
              <a className={s.link} href={p.secondary.href}>
                {p.secondary.label} <span aria-hidden>›</span>
              </a>
            </div>
          </div>
        </div>

        {problems.length ? (
          <ol className={s.problems} data-beat="problems" aria-label="Common problems" style={{ visibility: "hidden" }}>
            {problems.map((t, i) => (
              <li key={t} className={s.problem} data-problem={i}>
                <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                <span className={s.pText}>
                  {t}
                  <span className={s.strike} data-strike aria-hidden />
                </span>
              </li>
            ))}
          </ol>
        ) : null}

        <span className={s.cue} data-cue aria-hidden="true">
          Scroll
        </span>
      </div>
    </section>
  );
}
