"use client";

import { useEffect, useRef, useState } from "react";

import { work } from "./content";
import t from "./ti.module.css";
import w from "./work.module.css";

/** How we work: mono tabs drive a snap carousel of photo cards (and follow it when swiped). */
export function WorkCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-i]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const slide = el?.querySelector<HTMLElement>(`[data-i='${i}']`);
    if (!el || !slide) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: reduce ? "auto" : "smooth" });
    setActive(i);
  };

  return (
    <div>
      <div className={w.tabs} role="tablist" aria-label="Delivery model">
        {work.steps.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            id={`work-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`work-slide-${i}`}
            className={w.tab}
            onClick={() => go(i)}
          >
            <b>{String(i + 1).padStart(2, "0")}</b>
            {s.title}
          </button>
        ))}
      </div>
      <div ref={track} className={w.track}>
        {work.steps.map((s, i) => (
          <article
            key={s.title}
            id={`work-slide-${i}`}
            role="tabpanel"
            aria-labelledby={`work-tab-${i}`}
            className={`${w.slide} ${t.chamfer}`}
            data-i={i}
          >
            <div className={w.slideImg}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.img.replace(".webp", "-sm.webp")} alt="" loading="lazy" className={i % 2 ? t.kb2 : t.kb} />
              <div className={t.scan} style={{ opacity: i === active ? 1 : 0, transition: "opacity .5s" }} />
            </div>
            <div className={w.slideBody}>
              <span className={w.slideNum} aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div style={{ display: "grid", gap: 16 }}>
                <span className={t.label}>{s.tag}</span>
                <h3 className={t.h3}>{s.title}</h3>
                <p className={t.body}>{s.body}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
