"use client";

import { useEffect, useRef, useState } from "react";

import { MQ_DESKTOP, MQ_MOBILE, motion, prefersReducedMotion } from "../_story/motion";
import { chapter, hero } from "./content";
import {
  LOGO_A_SLASH,
  LOGO_A_STROKE,
  LOGO_GRADIENT,
  LOGO_NAVY,
  LOGO_TCON,
  LOGO_VIEWBOX,
} from "./logo-geometry";
import { REVEALED } from "./Preloader";
import h from "./hero.module.css";
import t from "./ti.module.css";
import { Timecode } from "./Timecode";

/**
 * Hero film (Blender, motion/blender/domino-v2.blend): eleven company problems, each bigger than
 * the last, fall as a chain. The largest is stopped by the navy stroke of the A, the gradient
 * stroke slides in from the right, and the camera pulls back to a front-on view where the official
 * SVG logo lands exactly on the 3D A. Rendered at 30 fps, every second frame kept (180 frames).
 */
const FRAMES = 180;
const LAST = FRAMES - 1;
/** The film plays over this share of the section; the rest holds on the end frame for the logo. */
const FILM_END = 0.8;
const atF = (f: number) => (f / LAST) * FILM_END;
/** Render frame (1–360) to film frame (0–179). */
const fi = (renderFrame: number) => (renderFrame - 1) / 2;

/** Film frame at which each of the eleven problem pillars tips over (from the simulation). */
const FALLS = [8, 22, 41, 59, 70, 83, 100, 122, 149, 182, 222].map(fi);
/** Beats, by film frame. */
const F = { caught: fi(228), slide: fi(245), joined: fi(285) };

const frameSrc = (set: "lg" | "sm", i: number) => `/landing/hero/${set}/${String(i).padStart(3, "0")}.webp`;

/** Frame at which each listed problem falls: tools (pillar 3), opinions (9), vendors (4), ownership (10). */
const STRUCK = [FALLS[2], FALLS[8], FALLS[3], FALLS[9]].map((v) => v ?? Infinity);

/**
 * The whole official logo on the last frame, in % of the film frame, projected from the Blender
 * camera so the SVG's A sits exactly on the rendered A.
 */
const LOGO_BOX = { left: 8.954, top: 49.783, width: 82.092 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Resolves once the opening curtain has lifted (or straight away without it). */
function onRevealed(fn: () => void) {
  if ((window as unknown as { __tiRevealed?: boolean }).__tiRevealed) {
    fn();
    return () => {};
  }
  const timer = window.setTimeout(fn, 9000);
  const handler = () => {
    window.clearTimeout(timer);
    fn();
  };
  window.addEventListener(REVEALED, handler, { once: true });
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener(REVEALED, handler);
  };
}

/** Types the headline once on load; a lime block caret rides the last letter. */
function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(text.length);
      return;
    }
    let i = 0;
    let timer = 0;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) timer = window.setTimeout(tick, text[i - 1] === " " ? 90 : 46);
    };
    const off = onRevealed(() => (timer = window.setTimeout(tick, 250)));
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, [text]);

  return (
    <h1 className={t.display} aria-label={text} style={{ display: "grid" }}>
      {/* Sizing ghost: holds the final layout so typing never shifts the page. Visible without JS. */}
      <span aria-hidden data-reveal style={{ gridArea: "1/1", opacity: 0 }}>
        {text}
      </span>
      <span aria-hidden style={{ gridArea: "1/1" }}>
        {text.slice(0, n)}
        <span className={h.caret} />
      </span>
    </h1>
  );
}

/** The official logo, as separate parts so the A can be assembled. Geometry is the brand file's. */
function LogoBuild() {
  const g = LOGO_GRADIENT;
  return (
    <svg
      className={h.logo}
      viewBox={LOGO_VIEWBOX}
      role="img"
      aria-label="ATCON"
      style={{ top: `${LOGO_BOX.top}%`, ["--l" as string]: `${LOGO_BOX.left}%`, ["--w" as string]: `${LOGO_BOX.width}%` }}
    >
      <defs>
        <linearGradient id="hero-a-grad" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} gradientUnits="userSpaceOnUse">
          {g.stops.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
        {/* Reveal mask for "TCON": the rect's width is animated; the letters themselves are untouched. */}
        <clipPath id="hero-tcon-clip">
          <rect data-tcon-clip x="130" y="-10" width="0" height="134" />
        </clipPath>
      </defs>
      <path data-logo="slash" d={LOGO_A_SLASH} fill={LOGO_NAVY} />
      <path data-logo="stroke" d={LOGO_A_STROKE} fill="url(#hero-a-grad)" />
      <g clipPath="url(#hero-tcon-clip)">
        <path data-logo="tcon" d={LOGO_TCON} fill={LOGO_NAVY} />
      </g>
    </svg>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const down = useRef<HTMLSpanElement>(null);
  const owner = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const index = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || prefersReducedMotion()) return;
    const ctx2d = cv.getContext("2d");
    if (!ctx2d) return;

    // Frame player: coarse-to-fine loading, nearest loaded frame is drawn into the cover box.
    const set = window.innerWidth < 900 ? "sm" : "lg";
    const images: (HTMLImageElement | null)[] = Array(FRAMES).fill(null);
    let target = 0;
    let shown = -1;
    let alive = true;
    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (images[i - d]) return i - d;
        if (images[i + d]) return i + d;
      }
      return -1;
    };
    const draw = () => {
      const i = nearest(target);
      const img = i >= 0 ? images[i] : null;
      if (!img || i === shown) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(cv.clientWidth * dpr);
      const hh = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== hh) {
        cv.width = w;
        cv.height = hh;
      }
      ctx2d.drawImage(img, 0, 0, w, hh);
      shown = i;
      setReady(true);
    };
    const order: number[] = [];
    const seen = new Set<number>();
    for (let s = 16; s >= 1; s /= 2)
      for (let i = 0; i < FRAMES; i += s)
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
    const pump = () => {
      const i = order.shift();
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
      img.src = frameSrc(set, i);
    };
    for (let k = 0; k < 4; k++) pump();

    const onResize = () => {
      shown = -1;
      draw();
    };
    window.addEventListener("resize", onResize);

    // Per-frame overlays, written straight to the DOM (no React render per scroll tick).
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-problem]"));
    const you = el.querySelector<HTMLElement>("[data-you]");
    const overlays = (f: number, p: number) => {
      const fallen = FALLS.filter((at) => f >= at).length;
      if (down.current) down.current.textContent = String(fallen).padStart(2, "0");
      const owned = f >= F.caught;
      if (owner.current) owner.current.textContent = owned ? "ATCON" : "None";
      el.dataset.owned = String(owned);
      // Complexity climbs with every pillar that falls, then drops once the A is complete.
      const settle = clamp01((f - F.slide) / (F.joined - F.slide));
      const complexity = Math.round((12 + (80 * fallen) / FALLS.length) * (1 - settle) + 12 * settle);
      if (meter.current) meter.current.style.transform = `scaleX(${complexity / 100})`;
      if (index.current) index.current.textContent = String(complexity);
      items.forEach((it, i) => (it.dataset.solved = String(f >= (STRUCK[i] ?? Infinity))));
      if (you) you.dataset.state = p >= 0.9 ? "done" : owned ? "now" : "next";
    };

    const { gsap, ScrollTrigger } = motion();
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          const f = clamp01(p / FILM_END) * LAST;
          target = Math.round(f);
          draw();
          overlays(f, p);
        },
      });

      const mm = gsap.matchMedia();
      mm.add({ d: MQ_DESKTOP, m: MQ_MOBILE }, () => {
        gsap.set(q("[data-intro]"), { y: 24, autoAlpha: 0 });
        const off = onRevealed(() =>
          gsap.to(q("[data-intro]"), { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.12, delay: 0.1 }),
        );
        // The camera drifts slightly with the cursor.
        const cam = q("[data-cam]")[0];
        const mx = cam ? gsap.quickTo(cam, "x", { duration: 1.2, ease: "power3.out" }) : null;
        const my = cam ? gsap.quickTo(cam, "y", { duration: 1.2, ease: "power3.out" }) : null;
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          mx?.((e.clientX / window.innerWidth - 0.5) * -22);
          my?.((e.clientY / window.innerHeight - 0.5) * -14);
        };
        window.addEventListener("pointermove", onMove);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5 },
        });
        const beat = (sel: string, from: number, to?: number) => {
          tl.fromTo(q(sel), { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.03 }, from);
          if (to !== undefined) tl.to(q(sel), { autoAlpha: 0, y: -32, duration: 0.03 }, to);
        };
        tl.to(q("[data-copy]"), { autoAlpha: 0, y: -32, duration: 0.03 }, atF(fi(30)));
        beat("[data-beat='chain']", atF(fi(40)), atF(fi(200)));
        beat("[data-beat='order']", atF(F.caught), atF(fi(300)));
        tl.fromTo(q("[data-hud]"), { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.03 }, atF(4));

        // End frame: the official A lands exactly on the rendered A, then "TCON" is revealed.
        tl.to(q("[data-hud], [data-bar]"), { autoAlpha: 0, duration: 0.03 }, FILM_END - 0.02);
        tl.to(q("[data-grade]"), { autoAlpha: 0, duration: 0.04 }, FILM_END - 0.02);
        tl.fromTo(q("[data-logo='slash'], [data-logo='stroke']"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, FILM_END + 0.01);
        tl.set(q("[data-logo='tcon']"), { autoAlpha: 1 }, FILM_END + 0.05);
        tl.fromTo(q("[data-tcon-clip]"), { attr: { width: 0 } }, { attr: { width: 560 }, duration: 0.06, ease: "power2.out" }, FILM_END + 0.05);
        beat("[data-beat='atcon']", 0.92);
        tl.set({}, {}, 1);
        return () => {
          off();
          window.removeEventListener("pointermove", onMove);
        };
      });
    }, el);

    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className={h.hero} aria-label="Introduction" data-owned="false">
      <div className={h.stage}>
        <div className={h.frame}>
          <div className={h.cam} data-cam data-hero-film>
            <div className={h.film} data-ready={ready}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={h.poster} src={frameSrc("lg", 0)} alt="" fetchPriority="high" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={h.posterEnd} src={frameSrc("lg", LAST)} alt="" loading="lazy" />
              <canvas ref={canvas} className={h.canvas} aria-hidden="true" />
            </div>
            <LogoBuild />
          </div>
        </div>
        <div className={h.grade} data-grade aria-hidden />
        <div className={h.rules} aria-hidden />

        <div className={h.copy} data-copy>
          <span className={t.label} data-intro>
            {hero.label}
          </span>
          <Typed text={hero.hook} />
          <p className={h.sub} data-intro>
            {hero.sub}
          </p>
        </div>

        <div className={h.beat} data-beat="chain">
          <span className={t.label}>How it starts</span>
          <p className={h.line}>One small problem knocks over a bigger one.</p>
        </div>
        <div className={h.beat} data-beat="order">
          <span className={t.label}>Then someone takes ownership</span>
          <p className={h.line}>The chain stops here.</p>
        </div>
        <div className={`${h.beat} ${h.beatEnd}`} data-beat="atcon">
          <span className={t.label}>{chapter.label}</span>
          <p className={h.line}>{chapter.lines[1]}</p>
        </div>

        <div className={h.hud} data-hud aria-hidden>
          <div className={h.hudHead}>
            <span className={h.live}>
              <i /> Live
            </span>
            <Timecode label="TC" />
          </div>
          <div className={h.hudRow}>
            <span>Problems down</span>
            <span ref={down} className={h.hudVal}>
              00
            </span>
          </div>
          <div className={h.hudRow}>
            <span>Owner</span>
            <span ref={owner} className={`${h.hudVal} ${h.owner}`}>
              None
            </span>
          </div>
        </div>

        <div className={h.bar} data-bar>
          <ol className={h.index} aria-label="What slows growing companies down">
            {hero.problems.map((p, i) => (
              <li key={p} className={h.item} data-problem={i} data-solved="false">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className={h.itemText}>
                  {p}
                  <span className={h.strike} aria-hidden />
                </span>
                <span className={h.state} aria-hidden />
              </li>
            ))}
            <li className={h.itemYou} data-you data-state="next">
              <span>05</span>
              <span className={h.itemText}>Your business</span>
              <span className={h.state} aria-hidden />
            </li>
          </ol>
          <div className={h.counter} aria-hidden>
            <span>Complexity index</span>
            <span className={h.count} ref={index}>
              12
            </span>
            <span className={h.meter}>
              <span ref={meter} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
