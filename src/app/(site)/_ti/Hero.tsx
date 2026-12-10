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
 * Hero film (Kling 4.0): a camera flight through a white architectural model of a busy company.
 * Street level under tangled threads → up through them → over the mess → everything snaps into
 * order and an empty plaza opens, where the official ATCON A is built from its two strokes.
 * Frames are motion-equalised by motion/flow-pack/office.py (FILM=hero).
 */
const FRAMES = 159;
const LAST = FRAMES - 1;
/** The film plays over this share of the section; the rest holds on the plaza for the logo. */
const FILM_END = 0.72;
const atF = (f: number) => (f / LAST) * FILM_END;

/** Film beats, by frame. */
const F = { street: 0, threads: 24, mess: 90, order: 134, done: 152 };

const frameSrc = (set: "lg" | "sm", i: number) => `/landing/hero/${set}/${String(i).padStart(3, "0")}.webp`;

/** Detection boxes that follow things in the film: [frame, x%, y%, w%, h%] of the film frame. */
type Key = [number, number, number, number, number];
const TRACKS: { tag: string; label: string; keys: Key[] }[] = [
  {
    tag: "Opinion",
    label: "×12 · unresolved",
    keys: [
      [0, 37.5, 64, 12, 40],
      [12, 38, 70, 14, 46],
      [21, 37, 84, 16, 40],
    ],
  },
  {
    tag: "Opinion",
    label: "×9 · conflicting",
    keys: [
      [0, 60.5, 64, 11, 40],
      [12, 62.5, 70, 13, 46],
      [21, 64, 84, 15, 40],
    ],
  },
  {
    tag: "Tools",
    label: "27 integrations · no owner",
    keys: [
      [24, 52, 22, 58, 34],
      [40, 50, 28, 70, 36],
      [56, 50, 40, 88, 40],
      [72, 50, 46, 90, 44],
    ],
  },
];

/** Short-lived detection pings over the messy model while the camera is overhead. */
const PINGS: { f: number; x: number; y: number; tag: string }[] = [
  { f: 92, x: 30, y: 38, tag: "Tool" },
  { f: 97, x: 62, y: 30, tag: "Vendor" },
  { f: 102, x: 46, y: 62, tag: "Workaround" },
  { f: 107, x: 72, y: 56, tag: "Tool" },
  { f: 112, x: 24, y: 70, tag: "Spreadsheet" },
  { f: 117, x: 55, y: 44, tag: "Vendor" },
  { f: 122, x: 38, y: 26, tag: "Opinion" },
  { f: 127, x: 66, y: 72, tag: "Tool" },
];
const PING_LIFE = 9;

/** Live counters: value while messy → value once ordered. */
const COUNTERS = [
  { k: "Tools", from: 27, to: 6 },
  { k: "Vendors", from: 14, to: 1 },
  { k: "Open opinions", from: 21, to: 0 },
];
/** Frame at which each problem resolves during the tidy-up. */
const SOLVED = [137, 141, 145, 149];

/** Empty plaza on the last frame (% of the film frame). The A is built on it. */
const PLAZA = { x: 49.9, y: 52.5, w: 13.75, h: 23.5 };
/** Logo box: the A (0–117 of 673 units) is centred on the plaza at 40% of its width. */
const A_UNITS = 117;
const A_SHARE = 0.4;
const LOGO_W = ((PLAZA.w * A_SHARE) / A_UNITS) * 673;
const LOGO_LEFT = PLAZA.x - (PLAZA.w * A_SHARE) / 2;

function trackAt(keys: Key[], f: number) {
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last || f < first[0] || f > last[0]) return null;
  let i = 0;
  while (i < keys.length - 2 && f > (keys[i + 1]?.[0] ?? 0)) i++;
  const a = keys[i];
  const b = keys[i + 1] ?? a;
  if (!a || !b) return null;
  const k = b[0] === a[0] ? 0 : (f - a[0]) / (b[0] - a[0]);
  const lerp = (n: 1 | 2 | 3 | 4) => a[n] + (b[n] - a[n]) * k;
  const alpha = Math.min(1, (f - first[0]) / 4 + (first[0] === 0 ? 1 : 0), (last[0] - f) / 4);
  return { x: lerp(1), y: lerp(2), w: lerp(3), h: lerp(4), alpha };
}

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
      style={{ top: `${PLAZA.y}%`, ["--l" as string]: `${LOGO_LEFT}%`, ["--w" as string]: `${LOGO_W}%` }}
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
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const pings = useRef<(HTMLDivElement | null)[]>([]);
  const counters = useRef<(HTMLSpanElement | null)[]>([]);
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
      TRACKS.forEach((tr, i) => {
        const n = tracks.current[i];
        if (!n) return;
        const at = trackAt(tr.keys, f);
        n.style.opacity = at ? String(clamp01(at.alpha)) : "0";
        if (!at) return;
        n.style.left = `${at.x}%`;
        n.style.top = `${at.y}%`;
        n.style.width = `${at.w}%`;
        n.style.height = `${at.h}%`;
      });
      PINGS.forEach((pg, i) => {
        const n = pings.current[i];
        if (!n) return;
        const age = f - pg.f;
        const on = age >= 0 && age <= PING_LIFE;
        n.style.opacity = on ? String(clamp01(Math.min(age / 2, (PING_LIFE - age) / 3))) : "0";
        n.dataset.on = String(on);
      });
      // Tidy-up progress: 0 while messy, 1 once ordered.
      const k = clamp01((f - F.order) / (F.done - F.order));
      COUNTERS.forEach((c, i) => {
        const n = counters.current[i];
        if (n) n.textContent = String(Math.round(c.from + (c.to - c.from) * k)).padStart(2, "0");
      });
      if (owner.current) owner.current.textContent = k >= 1 ? "ATCON" : "None";
      el.dataset.owned = String(k >= 1);
      const complexity = Math.round(92 - 80 * k);
      if (meter.current) meter.current.style.transform = `scaleX(${complexity / 100})`;
      if (index.current) index.current.textContent = String(complexity);
      items.forEach((it, i) => (it.dataset.solved = String(f >= (SOLVED[i] ?? Infinity))));
      if (you) you.dataset.state = p >= 0.9 ? "done" : f >= F.order ? "now" : "next";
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
        tl.to(q("[data-copy]"), { autoAlpha: 0, y: -32, duration: 0.03 }, atF(18));
        beat("[data-beat='chain']", atF(26), atF(128));
        beat("[data-beat='order']", atF(F.order), 0.8);
        tl.fromTo(q("[data-hud]"), { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.03 }, atF(8));
        // Scan sweep while the camera is over the mess.
        tl.fromTo(q("[data-scan]"), { autoAlpha: 0, yPercent: -10 }, { autoAlpha: 1, yPercent: 0, duration: 0.01 }, atF(F.mess));
        tl.to(q("[data-scan]"), { yPercent: 560, duration: atF(F.order) - atF(F.mess) }, atF(F.mess));
        tl.to(q("[data-scan]"), { autoAlpha: 0, duration: 0.01 }, atF(F.order));

        // The plaza: traced, then the A assembles from its two official strokes, then the full logo.
        tl.fromTo(q("[data-plaza]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, FILM_END + 0.005);
        tl.fromTo(q("[data-plaza] rect"), { strokeDashoffset: 400 }, { strokeDashoffset: 0, duration: 0.05, ease: "power2.inOut" }, FILM_END + 0.005);
        tl.fromTo(q("[data-logo='slash']"), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power3.out" }, 0.775);
        tl.fromTo(
          q("[data-logo='stroke']"),
          { autoAlpha: 0, y: -70, rotation: 14, svgOrigin: "100 111" },
          { autoAlpha: 1, y: 0, rotation: 0, duration: 0.055, ease: "back.out(1.6)" },
          0.82,
        );
        tl.to(q("[data-plaza]"), { autoAlpha: 0, duration: 0.02 }, 0.87);
        tl.fromTo(q("[data-veil]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.86);
        tl.set(q("[data-logo='tcon']"), { autoAlpha: 1 }, 0.875);
        tl.fromTo(q("[data-tcon-clip]"), { attr: { width: 0 } }, { attr: { width: 560 }, duration: 0.05, ease: "power2.out" }, 0.875);
        tl.to(q("[data-hud], [data-bar]"), { autoAlpha: 0, duration: 0.03 }, 0.85);
        // The copy veil would wash out the logo: lift it while the logo builds.
        tl.to(q("[data-grade]"), { autoAlpha: 0, duration: 0.04 }, 0.85);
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

            {TRACKS.map((tr, i) => (
              <div
                key={i}
                ref={(n) => {
                  tracks.current[i] = n;
                }}
                className={h.track}
                aria-hidden
              >
                <span className={h.tag}>
                  <b>{tr.tag}</b>
                  {tr.label}
                </span>
              </div>
            ))}
            {PINGS.map((pg, i) => (
              <div
                key={i}
                ref={(n) => {
                  pings.current[i] = n;
                }}
                className={h.ping}
                style={{ left: `${pg.x}%`, top: `${pg.y}%` }}
                aria-hidden
              >
                <span className={h.tag}>
                  <b>Detected</b>
                  {pg.tag}
                </span>
              </div>
            ))}

            <svg
              className={h.plaza}
              data-plaza
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ left: `${PLAZA.x}%`, top: `${PLAZA.y}%`, width: `${PLAZA.w}%`, height: `${PLAZA.h}%` }}
              aria-hidden
            >
              <rect x="0.5" y="0.5" width="99" height="99" pathLength={400} strokeDasharray="400" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className={h.veil} data-veil aria-hidden style={{ left: `${LOGO_LEFT + LOGO_W / 2}%`, top: `${PLAZA.y}%` }} />
            <LogoBuild />
          </div>
        </div>
        <div className={h.grade} data-grade aria-hidden />
        <div className={h.scan} data-scan aria-hidden />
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
          <span className={t.label}>What growth leaves behind</span>
          <p className={h.line}>Every tool, vendor and opinion pulls a different way.</p>
        </div>
        <div className={h.beat} data-beat="order">
          <span className={t.label}>Then someone takes ownership</span>
          <p className={h.line}>Everything finds its place.</p>
        </div>
        <div className={h.beat} data-beat="atcon">
          <span className={t.label}>{chapter.label}</span>
          <p className={h.line}>{chapter.lines[1]}</p>
        </div>

        <div className={h.hud} data-hud aria-hidden>
          <div className={h.hudHead}>
            <span className={h.live}>
              <i /> Live scan
            </span>
            <Timecode label="TC" />
          </div>
          {COUNTERS.map((c, i) => (
            <div key={c.k} className={h.hudRow}>
              <span>{c.k}</span>
              <span
                ref={(n) => {
                  counters.current[i] = n;
                }}
                className={h.hudVal}
              >
                {String(c.from).padStart(2, "0")}
              </span>
            </div>
          ))}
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
              92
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
