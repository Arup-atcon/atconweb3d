"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import { chapter, platform } from "../_ti/content";
import h from "../_ti/hero.module.css";
import { LOGO_A_SLASH, LOGO_A_STROKE, LOGO_GRADIENT, LOGO_NAVY, LOGO_TCON, LOGO_VIEWBOX } from "../_ti/logo-geometry";
import a from "../_apple/apple.module.css";
import { LOGO_BOX } from "../_apple/AppleHero";
import ah from "../_apple/hero.module.css";
import type { OfficeState } from "./Office3D";
import s from "./office.module.css";
import { SURFACES } from "./screens";
import { PROBLEMS, SURFACE_FIXES } from "./story";
import st from "./story.module.css";

const Office3D = dynamic(() => import("./Office3D"), { ssr: false });

/** The hero's last film frame (Hero.tsx: frame 179 of the "lg" set). */
const HERO_END = "/landing/hero/lg/179.webp";

/**
 * One caption per camera stop in Office3D's STOPS. Stop 0 repeats the hero's closing beat word
 * for word, in the same place, so the cut from the film into the room is invisible.
 */
const CAPTIONS = [
  { k: chapter.label, t: chapter.lines[1] ?? "" },
  { k: "The team", t: "One team instead of five vendors." },
  { k: "At the desk", t: "Every screen is a problem being solved. Live." },
  { k: "At the desk", t: "Systems mapped before anything is built." },
  { k: "Where it starts", t: "Two minutes to know where to begin." },
  { k: "How we work", t: "One method. Opinions become decisions." },
  { k: "The proof", t: "Ten years. Fifty projects. Twenty-five partners." },
  { k: platform.label, t: platform.heading },
];
const N = CAPTIONS.length;

/** Share of the walk spent on the match cut before the camera moves. */
const PRE = 0.08;
const smooth = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

/** The official logo, whole, at the hero's end position (the hero's own LOGO_BOX, in the same film box). Geometry and colours are the brand file's. */
function LogoEnd() {
  const g = LOGO_GRADIENT;
  return (
    <svg
      className={st.matchSvg}
      viewBox={LOGO_VIEWBOX}
      aria-hidden
      data-match-logo
      style={{ left: `${LOGO_BOX.left}%`, top: `${LOGO_BOX.top}%`, width: `${LOGO_BOX.width}%` }}
    >
      <defs>
        <linearGradient id="office-a-grad" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} gradientUnits="userSpaceOnUse">
          {g.stops.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <path d={LOGO_A_SLASH} fill={LOGO_NAVY} />
      <path d={LOGO_A_STROKE} fill="url(#office-a-grad)" />
      <path d={LOGO_TCON} fill={LOGO_NAVY} />
    </svg>
  );
}

export function OfficeWalk() {
  const root = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLImageElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const state = useRef<OfficeState>({ focus: 0, hover: null });
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [stop, setStop] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setReduced(prefersReducedMotion());
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setMount(true);
          io.disconnect();
        }
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const heroCam = document.querySelector<HTMLElement>("[data-hero-film]");
    const svg = el.querySelector<SVGElement>("[data-match-logo]");
    const { ScrollTrigger } = motion();

    const apply = (p: number) => {
      // The section sits under the hero's last screen and only shows once its own pin takes over,
      // on the exact frame where the hero's pin lets go.
      el.dataset.live = String(p > 0);
      // 1. The film dissolves around the logo. 2. The official SVG gives way to the 3D logo it covers.
      const filmA = 1 - smooth((p - 0.012) / 0.035);
      const logoA = 1 - smooth((p - 0.05) / 0.025);
      if (film.current) film.current.style.opacity = String(filmA);
      if (svg) svg.style.opacity = String(logoA);
      // Follow the hero camera's cursor drift while its frame is on screen; ease it out after.
      const drift = heroCam?.style.transform ?? "";
      if (cam.current) cam.current.style.transform = drift;
      if (world.current) world.current.style.transform = logoA > 0 ? drift : "";

      const q = Math.max(0, (p - PRE) / (1 - PRE));
      const f = q * (N - 1);
      const i = Math.floor(f);
      const r = f - i;
      const g = Math.min(1, Math.max(0, (r - 0.45) / 0.55));
      const focus = Math.min(N - 1, i + g * g * (3 - 2 * g));
      state.current.focus = focus;
      // Walking out of the arch into daylight: the stage begins in the same light.
      if (day.current) day.current.style.opacity = String(smooth((focus - (N - 1.45)) / 0.45));
      const idx = p < PRE ? 0 : Math.min(N - 1, Math.round(f));
      setStop((prev) => (prev === idx ? prev : idx));
    };

    const trig = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(trig.progress);
    return () => trig.kill();
  }, []);

  const onHover = (n: string | null) => {
    setHover(n);
    document.body.style.cursor = n ? "pointer" : "";
  };
  const cap = CAPTIONS[stop];
  const surf = hover ? SURFACES[hover] : undefined;
  const fixes = hover ? (SURFACE_FIXES[hover] ?? []) : [];

  return (
    <section ref={root} className={s.walk} aria-label="Inside the ATCON office" data-reduced={reduced || undefined}>
      <div className={s.pin}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.poster} src="/world/office/poster.webp" alt="" data-hidden={ready || undefined} />
        <div ref={world} className={s.world}>
          {mount && !reduced && (
            <div className={s.canvas} data-ready={ready || undefined}>
              <Office3D state={state} onHover={onHover} onReady={() => setReady(true)} />
            </div>
          )}
        </div>

        {!reduced && (
          <div className={st.match} aria-hidden>
            <div className={h.frame}>
              <div ref={cam} className={h.cam}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={film} className={h.poster} src={HERO_END} alt="" />
                <LogoEnd />
              </div>
            </div>
          </div>
        )}

        <div ref={day} className={st.daylight} aria-hidden />

        {/* Stop 0 sits exactly where the hero's end line was, so the cut carries the text too. In the
            room the line rides on a frosted card; through the arch it becomes the next chapter's title. */}
        <div
          className={`${ah.end} ${st.endLine}`}
          key={stop}
          data-still={stop === 0 || undefined}
          data-card={stop > 0 || undefined}
          data-final={stop === N - 1 || undefined}
        >
          <p className={a.eyebrow}>{cap?.k}</p>
          <p className={stop === N - 1 ? a.h2 : a.h3}>{cap?.t}</p>
        </div>

        <div className={s.progress} data-on={stop >= 1 || undefined} aria-hidden>
          {CAPTIONS.map((c, i) => (
            <i key={c.t} data-on={i <= stop || undefined} />
          ))}
        </div>
        <div className={s.tip} data-on={surf ? true : undefined} aria-live="polite">
          {surf && (
            <>
              <b>{surf.label}</b>
              {surf.note && <span>{surf.note}</span>}
              {fixes.length > 0 && <em>Stands back up: {fixes.map((i) => PROBLEMS[i]).join(", ")}</em>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
