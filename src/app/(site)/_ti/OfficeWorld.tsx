"use client";

import { useEffect, useRef, useState } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import { platform, work } from "./content";
import o from "./office.module.css";
import t from "./ti.module.css";
import { Timecode } from "./Timecode";

/** Written by motion/flow-pack/office.py (motion-equalised frames of the Kling walk-through). */
type Manifest = { frames: number };

/** Film plays over this share of the chapter; the rest holds on the table. */
const FILM_END = 0.68;
const LAST = 169;
/** Section progress at which a film frame is shown. */
const atFrame = (f: number) => (f / LAST) * FILM_END;

/** Capability objects on the final frame (% of the 1600×896 frame). */
const SPOTS = [
  { x: 38.6, y: 68.6, w: 8 },
  { x: 46.6, y: 70.3, w: 6.5 },
  { x: 55, y: 72.5, w: 9 },
  { x: 64.8, y: 77.2, w: 7.5 },
  { x: 76.7, y: 81, w: 7.5 },
];
const ORDER = ["simplify", "automate", "data", "scale", "embed"];
const HOLD_FROM = FILM_END + 0.03;
const spotAt = (p: number) => (p < HOLD_FROM ? -1 : Math.min(4, Math.floor(((p - HOLD_FROM) / (0.97 - HOLD_FROM)) * 5)));

/** Rooms along the walk, by film frame. */
const ROOMS = [
  { name: "Entrance hall", from: 0 },
  { name: "Studio", from: 30 },
  { name: "Team floor", from: 55 },
  { name: "Meeting room", from: 122 },
  { name: "The table", from: 152 },
];

/** Delivery steps lit as the camera passes each space. */
const STEP_FRAMES = [
  [10, 52],
  [52, 96],
  [96, 128],
  [128, 999],
];

/** Tracking boxes that follow people on the team floor: [frame, x%, y%, width%]. */
type Key = [number, number, number, number];
const TRACKS: { label: string; meta: string; keys: Key[] }[] = [
  {
    label: "Senior consultant",
    meta: "On site · Brussels",
    keys: [
      [58, 58.5, 70, 14],
      [75, 53, 70, 13],
      [90, 40, 72, 16],
      [105, 28, 72, 20],
      [118, 14, 74, 24],
    ],
  },
  {
    label: "Delivery lead",
    meta: "Owns the outcome",
    keys: [
      [60, 40, 50, 5.5],
      [75, 30, 50, 5.5],
      [90, 16, 50, 6],
      [100, 6, 50, 6.5],
    ],
  },
];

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
  const lerp = (n: 1 | 2 | 3) => a[n] + (b[n] - a[n]) * k;
  const fade = Math.min(1, (f - first[0]) / 5, (last[0] - f) / 5);
  return { x: lerp(1), y: lerp(2), w: lerp(3), alpha: fade };
}

const frameSrc = (set: string, i: number) => `/landing/office/${set}/${String(i).padStart(3, "0")}.webp`;

const STEP_NOTES = ["Assess before we advise.", "One plan, owned end to end.", "Senior people, no hand-offs.", "Measured until it performs."];

/**
 * Inside ATCON: one continuous walk through the Brussels office, scrubbed by scroll.
 * Hall → studio → team floor (people tracked) → glass meeting room → the table,
 * where the camera holds and the five capabilities are picked out one by one.
 */
export function OfficeWorld() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);
  const room = useRef<HTMLSpanElement>(null);
  const [film, setFilm] = useState<Manifest | null>(null);
  const [on, setOn] = useState(-1);
  const [step, setStep] = useState(-1);
  const [roomIx, setRoomIx] = useState(0);
  const services = ORDER.map((k) => platform.services.find((s) => s.key === k)).filter((s) => s !== undefined);

  useEffect(() => {
    fetch("/landing/office/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((m: Manifest | null) => m?.frames && setFilm(m))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || !film || prefersReducedMotion()) return;
    const ctx2d = cv.getContext("2d");
    if (!ctx2d) return;
    const { gsap, ScrollTrigger } = motion();
    const q = gsap.utils.selector(el);
    const n = film.frames;

    // Frame player: coarse-to-fine loading, nearest loaded frame is drawn.
    const set = window.innerWidth < 900 ? "sm" : "lg";
    const imgs: (HTMLImageElement | null)[] = Array(n).fill(null);
    let target = 0;
    let shown = -1;
    let alive = true;
    const nearest = (i: number) => {
      for (let d = 0; d < n; d++) {
        if (imgs[i - d]) return i - d;
        if (imgs[i + d]) return i + d;
      }
      return -1;
    };
    const paint = () => {
      const i = nearest(target);
      const img = i >= 0 ? imgs[i] : null;
      if (!img || i === shown) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(cv.clientWidth * dpr);
      const h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      ctx2d.drawImage(img, 0, 0, w, h);
      shown = i;
      el.dataset.ready = "true";
    };
    const order: number[] = [];
    const seen = new Set<number>();
    for (let s = 16; s >= 1; s /= 2)
      for (let i = 0; i < n; i += s)
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
    // Start loading only when the chapter is near, so it doesn't compete with the hero.
    const pump = () => {
      const i = order.shift();
      if (i === undefined || !alive) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        imgs[i] = img;
        shown = -1;
        paint();
        pump();
      };
      img.onerror = pump;
      img.src = frameSrc(set, i);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        for (let k = 0; k < 4; k++) pump();
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);

    const onResize = () => {
      shown = -1;
      paint();
    };
    window.addEventListener("resize", onResize);

    // Per-frame overlays (imperative: no React render per scroll tick).
    const overlays = (f: number, p: number) => {
      TRACKS.forEach((tr, i) => {
        const node = tracks.current[i];
        if (!node) return;
        const at = trackAt(tr.keys, f);
        if (!at) {
          node.style.opacity = "0";
          return;
        }
        node.style.opacity = String(at.alpha);
        node.style.left = `${at.x}%`;
        node.style.top = `${at.y}%`;
        node.style.setProperty("--w", `${at.w}%`);
      });
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, p / FILM_END)})`;
      let r = 0;
      ROOMS.forEach((rm, i) => f >= rm.from && (r = i));
      if (room.current) room.current.textContent = ROOMS[r]?.name ?? "";
      setRoomIx(r);
      setStep(p >= FILM_END + 0.01 ? -1 : STEP_FRAMES.findIndex(([a = 0, b = 0]) => f >= a && f < b));
      setOn(spotAt(p));
    };

    // Cursor: the camera drifts a few pixels with the pointer.
    const cam = q("[data-cam]")[0];
    const toX = cam ? gsap.quickTo(cam, "x", { duration: 1.1, ease: "power3.out" }) : null;
    const toY = cam ? gsap.quickTo(cam, "y", { duration: 1.1, ease: "power3.out" }) : null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      toX?.((e.clientX / window.innerWidth - 0.5) * -22);
      toY?.((e.clientY / window.innerHeight - 0.5) * -14);
    };
    el.addEventListener("pointermove", onMove);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          const f = Math.min(1, p / FILM_END) * (n - 1);
          target = Math.round(f);
          paint();
          overlays(f, p);
        },
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      const beat = (sel: string, from: number, to?: number) => {
        tl.fromTo(q(sel), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.035 }, from);
        if (to !== undefined) tl.to(q(sel), { autoAlpha: 0, y: -34, duration: 0.035 }, to);
      };
      beat("[data-beat='hall']", 0.0, atFrame(26));
      beat("[data-beat='team']", atFrame(58), atFrame(112));
      beat("[data-beat='room']", atFrame(124), atFrame(152));
      beat("[data-beat='table']", HOLD_FROM - 0.02);
      tl.fromTo(q("[data-steps]"), { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.04 }, atFrame(8));
      tl.to(q("[data-steps]"), { autoAlpha: 0, x: 30, duration: 0.03 }, FILM_END);
      tl.fromTo(q("[data-index]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.04 }, HOLD_FROM - 0.02);
      tl.to(q("[data-rail]"), { autoAlpha: 0, duration: 0.03 }, FILM_END);
      // The hold: slow push-in on the table; hotspots ride with the frame.
      tl.fromTo(q("[data-zoom]"), { scale: 1 }, { scale: 1.16, duration: 1 - FILM_END, ease: "power1.inOut" }, FILM_END);
      // Brief flash of light at each room change.
      ROOMS.slice(1).forEach((rm) =>
        tl.fromTo(q("[data-flash]"), { opacity: 0 }, { opacity: 0.22, duration: 0.008, yoyo: true, repeat: 1 }, atFrame(rm.from) - 0.008),
      );
      tl.set({}, {}, 1);
    }, el);

    return () => {
      alive = false;
      io.disconnect();
      window.removeEventListener("resize", onResize);
      el.removeEventListener("pointermove", onMove);
      ctx.revert();
    };
  }, [film]);

  const svc = services[Math.max(0, on)];

  return (
    <section ref={root} className={`${o.world} ${t.onDark}`} aria-labelledby="office-h">
      <div className={o.stage}>
        <div className={o.frame}>
          <div className={o.cam} data-cam>
            <div className={o.zoom} data-zoom>
              {/* First frame shows until the canvas paints; reduced motion shows the table instead (CSS). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={o.poster} src={frameSrc("lg", 0)} alt="" loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={o.posterEnd} src={frameSrc("lg", LAST)} alt="" loading="lazy" />
              {film ? <canvas ref={canvas} className={o.canvas} aria-hidden /> : null}

              {TRACKS.map((tr, i) => (
                <div
                  key={tr.label}
                  ref={(n) => {
                    tracks.current[i] = n;
                  }}
                  className={o.track}
                  aria-hidden
                >
                  <span className={o.trackLabel}>
                    <b>{tr.label}</b>
                    {tr.meta}
                  </span>
                </div>
              ))}

              {SPOTS.map((sp, i) => (
                <div
                  key={i}
                  className={o.spot}
                  data-on={on === i}
                  data-flip={i >= 3 ? "" : undefined}
                  aria-hidden
                  style={{ left: `${sp.x}%`, top: `${sp.y}%`, ["--w" as string]: `${sp.w}%` }}
                >
                  <span className={o.spotLabel}>
                    <b>{String(i + 1).padStart(2, "0")} · Target</b>
                    {services[i]?.chip}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={o.grade} aria-hidden />
        <div className={o.flash} data-flash aria-hidden />
        <div className={o.scan} aria-hidden />

        <div className={o.copy}>
          <div className={o.beat} data-beat="hall">
            <span className={t.label}>Inside ATCON · Brussels</span>
            <h2 id="office-h" className={t.h2}>
              Where the work happens.
            </h2>
            <p className={`${t.body} ${o.body}`}>Walk with us: one office, one team, one accountable partner.</p>
          </div>
          <div className={o.beat} data-beat="team">
            <span className={t.label}>The team floor</span>
            <p className={t.h2}>Senior people. No hand-offs.</p>
            <p className={`${t.body} ${o.body}`}>The people who design your solution are the people who deliver it.</p>
          </div>
          <div className={o.beat} data-beat="room">
            <span className={t.label}>The meeting room</span>
            <p className={t.h2}>Every decision, one table.</p>
          </div>
          <div className={o.beat} data-beat="table">
            <span className={t.label}>At the table · {String(Math.max(0, on) + 1).padStart(2, "0")} / 05</span>
            <p className={t.h2} aria-live="polite">
              {svc?.title}
            </p>
            <p className={`${t.body} ${o.body}`}>{svc?.body}</p>
          </div>
        </div>

        <ol className={o.steps} data-steps aria-label="How we deliver">
          {work.steps.map((s, i) => (
            <li key={s.title} data-on={step === i} data-done={step > i}>
              <span className={o.stepNum}>{String(i + 1).padStart(2, "0")}</span>
              <span className={o.stepTitle}>{s.title}</span>
              <span className={o.stepNote}>{STEP_NOTES[i]}</span>
            </li>
          ))}
        </ol>

        <ol className={o.index} data-index aria-label="Capabilities">
          {services.map((s, i) => (
            <li key={s.key} data-on={on === i}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </li>
          ))}
        </ol>

        <div className={o.rail} data-rail aria-hidden>
          <span className={o.railTrack}>
            <span ref={fill} className={o.railFill} />
          </span>
          <ol>
            {ROOMS.map((rm, i) => (
              <li key={rm.name} data-on={roomIx === i} data-done={roomIx > i} style={{ left: `${(rm.from / LAST) * 100}%` }}>
                {rm.name}
              </li>
            ))}
          </ol>
        </div>

        <div className={o.hud} aria-hidden>
          <span className={o.rec}>
            <i /> Cam 02
          </span>
          <Timecode label="TC" />
          <span>
            Avenue Louise · <span ref={room}>Entrance hall</span>
          </span>
        </div>
      </div>
    </section>
  );
}
