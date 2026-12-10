"use client";

import { useEffect, useRef } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import mq from "./marquee.module.css";

/** Kinetic type band: drifts on its own and speeds up / reverses with scroll velocity. */
export function Marquee({ words, dark = false }: { words: string[]; dark?: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = motion();
    let x = 0;
    let boost = 0;
    let dir = 1;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        dir = self.direction;
        boost = Math.min(14, Math.abs(self.getVelocity()) / 220);
      },
    });
    const tick = () => {
      const half = el.scrollWidth / 2;
      x -= (0.6 + boost) * dir;
      boost *= 0.92;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, []);

  const row = (key: string) => (
    <span className={mq.row} key={key} aria-hidden={key === "b"}>
      {words.map((w) => (
        <span key={w} className={mq.word}>
          {w}
          <i className={mq.mark} aria-hidden />
        </span>
      ))}
    </span>
  );

  return (
    <div className={`${mq.band} ${dark ? mq.dark : ""}`}>
      <div ref={track} className={mq.track}>
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
