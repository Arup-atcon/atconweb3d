"use client";

import { useEffect, useRef, useState } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import { platform } from "./content";
import p from "./split.module.css";
import t from "./ti.module.css";
import { ParticleField } from "./ParticleField";
import { Timecode } from "./Timecode";


/** Five capabilities: copy scrolls on the left, a notched navy panel holds still on the right. */
export function ServiceSplit() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const cross = useRef<HTMLDivElement>(null);
  const crossLabel = useRef<HTMLSpanElement>(null);

  /** Crosshair cursor with a live coordinate readout. */
  const onPanelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const el = cross.current;
    if (!el) return;
    el.style.opacity = "1";
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
    if (crossLabel.current)
      crossLabel.current.textContent = `X ${(x / r.width).toFixed(2)}  Y ${(y / r.height).toFixed(2)}`;
  };
  const onPanelLeave = () => {
    if (cross.current) cross.current.style.opacity = "0";
  };
  const items = platform.services;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap, ScrollTrigger } = motion();
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-svc]").forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
        if (prefersReducedMotion()) return;
        const words = item.querySelectorAll<HTMLElement>("[data-w]");
        ScrollTrigger.create({
          trigger: item,
          start: "top 80%",
          end: "center 50%",
          onUpdate: (self) => {
            const on = Math.round(self.progress * words.length);
            words.forEach((w, k) => (w.dataset.on = String(k < on)));
          },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const cur = items[active] ?? items[0]!;

  return (
    <div ref={root} className={p.split}>
      <div className={p.list}>
        {items.map((s, i) => (
          <article key={s.key} className={p.item} data-svc>
            <div className={p.idx}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              <span>/ {String(items.length).padStart(2, "0")}</span>
            </div>
            <h3 className={p.title}>{s.title}</h3>
            <p className={`${p.desc} ${p.fill}`}>
              {s.body.split(" ").map((w, k) => (
                <span key={k} data-w>
                  {w}{" "}
                </span>
              ))}
            </p>
            <div className={`${p.inlineImg} ${t.chamfer}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.img} alt="" loading="lazy" />
            </div>
          </article>
        ))}
      </div>

      <div className={p.side} aria-hidden>
        <div className={`${p.panel} ${t.chamfer}`} onPointerMove={onPanelMove} onPointerLeave={onPanelLeave}>
          <ParticleField kind={active} />
          <div className={p.grid} />
          <span className={p.tag}>
            <b>Target</b> {cur.chip}
          </span>
          <div className={p.cross} ref={cross} aria-hidden>
            <span className={p.crossLabel} ref={crossLabel} />
          </div>
          <div className={p.hud}>
            <div className={p.hudRow}>
              <span>ATCON · {cur.key}</span>
              <span>{String(active + 1).padStart(2, "0")} / 05</span>
            </div>
            <div className={p.hudRow} style={{ alignItems: "end" }}>
              <Timecode label={`Rec ${String(active + 1).padStart(2, "0")}`} />
              <span className={p.dots}>
                {items.map((s, i) => (
                  <i key={s.key} data-active={i === active} />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
