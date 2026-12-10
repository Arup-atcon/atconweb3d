"use client";

import { useEffect, useRef, useState } from "react";

import { motion } from "../_story/motion";
import pl from "./preloader.module.css";

const ASSETS = [
  "/brand/atcon-logo-light.svg",
  ...Array.from({ length: 14 }, (_, i) => `/landing/hero/lg/${String(Math.min(158, i * 12)).padStart(3, "0")}.webp`),
];

/** Fired once the curtain has lifted; the hero waits for it before typing. */
export const REVEALED = "ti:revealed";

function markRevealed() {
  (window as unknown as { __tiRevealed?: boolean }).__tiRevealed = true;
  window.dispatchEvent(new Event(REVEALED));
}

/** Node constellation that fills in with progress. */
function useConstellation(ref: React.RefObject<HTMLCanvasElement | null>, progress: React.RefObject<number>) {
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const S = c.clientWidth;
    c.width = c.height = Math.round(S * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const nodes = Array.from({ length: 34 }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * S * 0.42;
      return { x: S / 2 + Math.cos(a) * r, y: S / 2 + Math.sin(a) * r, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, k: i / 34, lime: i % 7 === 0 };
    });
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = progress.current ?? 0;
      ctx.clearRect(0, 0, S, S);
      const live = nodes.filter((n) => n.k <= p + 0.02);
      for (const n of live) {
        n.x += n.vx;
        n.y += n.vy;
        const dx = n.x - S / 2;
        const dy = n.y - S / 2;
        if (Math.hypot(dx, dy) > S * 0.45) {
          n.vx *= -1;
          n.vy *= -1;
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < live.length; i++)
        for (let j = i + 1; j < live.length; j++) {
          const a = live[i]!;
          const b = live[j]!;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < S * 0.3) {
            ctx.strokeStyle = `rgba(255,255,255,${(0.28 * (1 - d / (S * 0.3))).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      for (const n of live) {
        ctx.fillStyle = n.lime ? "#ebff39" : "#ffffff";
        ctx.fillRect(n.x - 2, n.y - 2, 4, 4);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ref, progress]);
}

/** Opening curtain: counts real asset loading, then lifts to reveal the hero. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);
  const [done, setDone] = useState(false);
  const [time, setTime] = useState("");

  useConstellation(canvas, progress);

  useEffect(() => {
    const fmt = () =>
      setTime(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" }).format(new Date()));
    fmt();
    const el = root.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce) {
      setDone(true);
      markRevealed();
      return;
    }
    const seen = sessionStorage.getItem("ti-intro") === "1";
    const minMs = seen ? 500 : 1800;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);

    let loaded = 0;
    const total = ASSETS.length + 1;
    const bump = () => (loaded = Math.min(total, loaded + 1));
    ASSETS.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = bump;
      img.src = src;
    });
    document.fonts.ready.then(bump, bump);

    const { gsap } = motion();
    const start = performance.now();
    let shown = 0;
    let lifted = false;
    const tick = () => {
      const elapsed = performance.now() - start;
      const real = loaded / total;
      const timeCap = Math.min(1, elapsed / minMs);
      const hardStop = elapsed > 7000 ? 1 : 0;
      const target = Math.max(hardStop, Math.min(real, timeCap));
      shown += (target - shown) * 0.12;
      if (target === 1 && shown > 0.995) shown = 1;
      progress.current = shown;
      if (num.current) num.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;
      if (shown === 1 && !lifted) {
        lifted = true;
        sessionStorage.setItem("ti-intro", "1");
        const tl = gsap.timeline({
          onComplete: () => {
            html.style.overflow = "";
            setDone(true);
          },
        });
        tl.to(el.querySelectorAll("[data-out]"), { autoAlpha: 0, y: -16, duration: 0.5, stagger: 0.04, ease: "power2.in" });
        tl.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.15, ease: "expo.inOut" }, 0.35);
        tl.call(markRevealed, [], 0.7);
        tl.from("[data-hero-film]", { scale: 1.12, duration: 2, ease: "expo.out" }, 0.45);
        return;
      }
      if (!lifted) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => {
      html.style.overflow = "";
    };
  }, []);

  if (done) return null;
  return (
    <div ref={root} className={pl.curtain} data-preloader role="status" aria-label="Loading ATCON">
      <noscript>
        <style>{`[data-preloader]{display:none!important}`}</style>
      </noscript>
      <div className={pl.top} data-out>
        <span>ATCON Global</span>
        <span>Technology partner</span>
        <span>Brussels · {time}</span>
      </div>
      <canvas ref={canvas} className={pl.net} aria-hidden data-out />
      <div className={pl.side} data-out aria-hidden>
        <span>Simplify</span>
        <span>Automate</span>
        <span>Structure</span>
        <span>Scale</span>
        <span>Embed</span>
      </div>
      <div className={pl.bottom} data-out>
        <span className={pl.num}>
          <span ref={num}>000</span>%
        </span>
        <span className={pl.note}>Loading the story</span>
      </div>
      <span className={pl.track} aria-hidden>
        <span ref={bar} className={pl.bar} />
      </span>
    </div>
  );
}
