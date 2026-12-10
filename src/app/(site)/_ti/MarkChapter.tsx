"use client";

import { useEffect, useRef } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import { chapter } from "./content";
import m from "./mark.module.css";
import t from "./ti.module.css";

const LOGO = "/brand/atcon-logo-light.svg";
const RATIO = 114 / 673;

type P = { sx: number; sy: number; tx: number; ty: number; c: string; d: number };

/**
 * "Here comes ATCON": particles sampled pixel-for-pixel from the official logo file
 * gather on scroll, then hand over to the official SVG itself. Colours are never
 * invented: each particle carries the colour of the logo pixel it came from.
 */
export function MarkChapter() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const logo = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const img = logo.current;
    if (!el || !cv || !img || prefersReducedMotion()) return;
    const ctx2d = cv.getContext("2d");
    if (!ctx2d) return;

    let particles: P[] = [];
    let progress = 0;
    let size = 2;
    const src = new Image();

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Where the official <img> sits, relative to the canvas.
      const cr = cv.getBoundingClientRect();
      const lr = img.getBoundingClientRect();
      const lw = lr.width;
      const lh = lw * RATIO;
      const ox = lr.left - cr.left;
      const oy = lr.top - cr.top;

      const step = W < 900 ? 3 : 4;
      size = step * 0.78;
      const off = document.createElement("canvas");
      off.width = Math.round(lw);
      off.height = Math.round(lh);
      const oc = off.getContext("2d", { willReadFrequently: true });
      if (!oc || !src.complete) return;
      oc.drawImage(src, 0, 0, off.width, off.height);
      const data = oc.getImageData(0, 0, off.width, off.height).data;

      const next: P[] = [];
      for (let y = 0; y < off.height; y += step)
        for (let x = 0; x < off.width; x += step) {
          const k = (y * off.width + x) * 4;
          if ((data[k + 3] ?? 0) < 140) continue;
          const a = Math.random() * Math.PI * 2;
          const r = Math.max(W, H) * (0.35 + Math.random() * 0.6);
          next.push({
            tx: ox + x,
            ty: oy + y,
            sx: W / 2 + Math.cos(a) * r,
            sy: H / 2 + Math.sin(a) * r * 0.7,
            c: `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`,
            d: Math.random() * 0.35,
          });
        }
      particles = next;
      draw();
    };

    const ease = (x: number) => 1 - Math.pow(1 - x, 3);
    const draw = () => {
      ctx2d.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
      for (const p of particles) {
        const k = ease(Math.min(1, Math.max(0, (progress - p.d) / (1 - p.d))));
        if (k <= 0) continue;
        ctx2d.globalAlpha = 0.25 + 0.75 * k;
        ctx2d.fillStyle = p.c;
        ctx2d.fillRect(p.sx + (p.tx - p.sx) * k, p.sy + (p.ty - p.sy) * k, size, size);
      }
      ctx2d.globalAlpha = 1;
    };

    src.onload = build;
    src.src = LOGO;
    const onResize = () => build();
    window.addEventListener("resize", onResize);

    const { gsap } = motion();
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      gsap.set(img, { autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      const state = { p: 0 };
      tl.to(state, { p: 1, duration: 0.5, onUpdate: () => ((progress = state.p), draw()) }, 0);
      // Hand over to the official file, then the particles leave.
      tl.to(img, { autoAlpha: 1, duration: 0.06 }, 0.5);
      tl.to(cv, { autoAlpha: 0, duration: 0.06 }, 0.54);
      tl.fromTo(q("[data-l]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.05 }, 0.6);
      tl.set({}, {}, 1);
    }, el);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className={`${m.mark} ${t.onDark} ${t.notchDown}`} aria-labelledby="mark-h">
      <div className={m.stage}>
        <div className={m.top}>
          <span className={t.label}>{chapter.label}</span>
          <span className={m.meta}>Brussels · Technology partner</span>
        </div>
        <div className={m.center}>
          <canvas ref={canvas} className={m.canvas} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={logo} className={m.logo} src={LOGO} alt="ATCON" width={673} height={114} />
        </div>
        <div className={m.lines}>
          <h2 id="mark-h" className={`${t.h2} ${m.h2}`} data-l>
            {chapter.lines[0]}
            <span className={m.line2}>{chapter.lines[1]}</span>
          </h2>
          <p className={t.body} data-l>
            {chapter.body}
          </p>
        </div>
      </div>
    </section>
  );
}
