"use client";

import { useEffect, useRef } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import { chapter, hero } from "../_ti/content";
import h from "../_ti/hero.module.css";
import { LOGO_A_SLASH, LOGO_A_STROKE, LOGO_GRADIENT, LOGO_NAVY, LOGO_TCON, LOGO_VIEWBOX } from "../_ti/logo-geometry";
import a from "./apple.module.css";
import s from "./hero.module.css";

/**
 * Hero, Apple grammar: a centred headline with two actions above a film card. Scrolling opens the
 * card to full bleed and plays the Blender domino film (daylight render, domino-v3-light.blend);
 * the chain falls, the A catches it, and the official SVG logo lands on the rendered A.
 * The frame box is hero.module.css .frame/.cam, so the office's match cut lines up exactly.
 */
const FRAMES = 180;
const LAST = FRAMES - 1;
const frameSrc = (set: "lg" | "sm", i: number) => `/landing/hero/${set}/${String(i).padStart(3, "0")}.webp`;
/** The whole official logo on the last frame, in % of the film box (projected from the final camera, lens 42.5 mm). */
export const LOGO_BOX = { left: 29.478, top: 49.896, width: 41.046 };

/** Scroll shares. */
const OPEN = [0.0, 0.14] as const; // card opens to full bleed
const FILM = [0.1, 0.8] as const; // film plays
const LINES = [
  { from: 0.2, to: 0.42, text: "One small problem knocks over a bigger one." },
  { from: 0.5, to: 0.7, text: "Until someone owns the chain." },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const x = clamp01(v);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
/** 0 → 1 → 0 window with soft edges. */
const pulse = (p: number, from: number, to: number, edge = 0.04) =>
  Math.min(clamp01((p - from) / edge), clamp01((to - p) / edge));

export function AppleHero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || prefersReducedMotion()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    // Frame player: coarse-to-fine loading; the nearest loaded frame is drawn.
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
      ctx.drawImage(img, 0, 0, w, hh);
      shown = i;
    };
    const order: number[] = [];
    const seen = new Set<number>();
    for (let st = 16; st >= 1; st /= 2)
      for (let i = 0; i < FRAMES; i += st)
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

    const intro = el.querySelector<HTMLElement>("[data-intro]");
    const win = el.querySelector<HTMLElement>("[data-window]");
    const lines = Array.from(el.querySelectorAll<HTMLElement>("[data-line]"));
    const end = el.querySelector<HTMLElement>("[data-end]");
    const scrim = el.querySelector<HTMLElement>("[data-scrim]");
    const cue = el.querySelector<HTMLElement>("[data-cue]");
    const slash = el.querySelectorAll<SVGPathElement>("[data-logo='a']");
    const tcon = el.querySelector<SVGPathElement>("[data-logo='tcon']");
    const clip = el.querySelector<SVGRectElement>("[data-tcon-clip]");

    const apply = (p: number) => {
      const o = ease((p - OPEN[0]) / (OPEN[1] - OPEN[0]));
      if (win) {
        win.style.setProperty("--t", `${46 * (1 - o)}svh`);
        win.style.setProperty("--s", `${6 * (1 - o)}vw`);
        win.style.setProperty("--b", `${4 * (1 - o)}svh`);
        win.style.setProperty("--r", `${28 * (1 - o)}px`);
      }
      if (intro) {
        intro.style.opacity = String(1 - clamp01(o * 1.6));
        intro.style.transform = `translateY(${-60 * o}px) scale(${1 - 0.04 * o})`;
      }
      if (cue) cue.style.opacity = String(1 - clamp01(p * 30));
      target = Math.round(clamp01((p - FILM[0]) / (FILM[1] - FILM[0])) * LAST);
      draw();
      let lit = 0;
      lines.forEach((ln, i) => {
        const L = LINES[i];
        if (!L) return;
        const v = pulse(p, L.from, L.to);
        lit = Math.max(lit, v);
        ln.style.opacity = String(v);
        ln.style.transform = `translateY(${(1 - v) * 16}px)`;
      });
      // A soft sky behind the line, only while a line is showing: text never sits on the objects.
      if (scrim) scrim.style.opacity = String(lit);
      // The official A lands on the rendered A, then TCON is revealed, then the end line.
      const aIn = clamp01((p - 0.81) / 0.03);
      slash.forEach((s2) => (s2.style.opacity = String(aIn)));
      const t = ease((p - 0.85) / 0.06);
      if (tcon) tcon.style.opacity = t > 0 ? "1" : "0";
      clip?.setAttribute("width", String(560 * t));
      if (end) {
        const e = clamp01((p - 0.91) / 0.04);
        end.style.opacity = String(e);
        end.style.transform = `translateY(${(1 - e) * 24}px)`;
      }
    };

    const { ScrollTrigger } = motion();
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(st.progress);
    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      st.kill();
    };
  }, []);

  const g = LOGO_GRADIENT;
  return (
    <section ref={root} className={s.hero} aria-label="Introduction">
      <div className={s.stage}>
        <div className={s.intro} data-intro>
          <p className={a.eyebrow}>{hero.label}</p>
          <h1 className={a.title}>{hero.hook}</h1>
          <p className={a.lede}>{hero.sub}</p>
          <div className={a.actions}>
            <a className={a.pill} href="/contact-us/">
              Book a 30-minute call
            </a>
            <a className={a.link} href="#capabilities">
              See what we do
            </a>
          </div>
        </div>

        <div className={s.window} data-window>
          <div className={h.frame}>
            <div className={h.cam} data-hero-film>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={h.poster} src={frameSrc("lg", 0)} alt="" fetchPriority="high" />
              <canvas ref={canvas} className={h.canvas} aria-hidden="true" />
              <svg
                className={s.logo}
                viewBox={LOGO_VIEWBOX}
                role="img"
                aria-label="ATCON"
                style={{ top: `${LOGO_BOX.top}%`, ["--l" as string]: `${LOGO_BOX.left}%`, ["--w" as string]: `${LOGO_BOX.width}%` }}
              >
                <defs>
                  <linearGradient id="a6-grad" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} gradientUnits="userSpaceOnUse">
                    {g.stops.map(([o, c]) => (
                      <stop key={o} offset={o} stopColor={c} />
                    ))}
                  </linearGradient>
                  <clipPath id="a6-tcon">
                    <rect data-tcon-clip x="130" y="-10" width="0" height="134" />
                  </clipPath>
                </defs>
                <path data-logo="a" d={LOGO_A_SLASH} fill={LOGO_NAVY} />
                <path data-logo="a" d={LOGO_A_STROKE} fill="url(#a6-grad)" />
                <g clipPath="url(#a6-tcon)">
                  <path data-logo="tcon" d={LOGO_TCON} fill={LOGO_NAVY} />
                </g>
              </svg>
            </div>
          </div>
        </div>

        <div className={s.scrim} data-scrim aria-hidden />
        {LINES.map((l) => (
          <p key={l.text} className={`${a.h2} ${s.line}`} data-line>
            {l.text}
          </p>
        ))}

        <div className={s.end} data-end>
          <p className={a.eyebrow}>{chapter.label}</p>
          <p className={a.h3}>{chapter.lines[1]}</p>
        </div>

        <span className={s.cue} data-cue aria-hidden>
          Scroll
        </span>
      </div>
    </section>
  );
}
