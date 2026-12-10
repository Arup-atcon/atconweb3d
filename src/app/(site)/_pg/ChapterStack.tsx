"use client";

import { useEffect, useRef, useState } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import t from "../_ti/ti.module.css";
import p from "./pg.module.css";

type Chapter = {
  key: string;
  title: string;
  body: string;
  chip: string;
  what: string[];
  image: { src: string; sm: string };
};

/**
 * Text chapters scroll on the left; the picture on the right is sticky and each new chapter's
 * image wipes up over the last, with a detection box locking onto it.
 */
export function ChapterStack({ chapters }: { chapters: Chapter[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = motion();
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-chapter]").forEach((c, i) => {
        ScrollTrigger.create({
          trigger: c,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (s) => s.isActive && setOn(i),
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const total = String(chapters.length).padStart(2, "0");

  return (
    <div ref={root} className={p.chapters}>
      <div className={p.chapterList}>
        {chapters.map((c, i) => (
          <article key={c.key} className={p.chapter} data-chapter data-on={on === i} id={c.key}>
            <span className={p.chapterNum}>
              {String(i + 1).padStart(2, "0")} / {total}
            </span>
            <h2 className={p.chapterTitle}>{c.title}</h2>
            <p className={p.chapterBody}>{c.body}</p>
            <ul className={p.whatList} aria-label={`${c.title}: what we do`}>
              {c.what.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <span className={p.chip}>{c.chip}</span>
            <a className={t.btnGhost} href="/contact-us/" data-cursor="Talk">
              <span>Discuss this capability</span>
              <i aria-hidden>→</i>
            </a>
          </article>
        ))}
      </div>

      <div className={p.stack} aria-hidden>
        <div className={p.stackFrame}>
          {chapters.map((c, i) => (
            <div key={c.key} className={p.stackImg} data-on={on === i} data-past={i < on}>
              <picture>
                <source media="(max-width: 899.98px)" srcSet={c.image.sm} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image.src} alt="" loading={i === 0 ? "eager" : "lazy"} />
              </picture>
              <div className={p.stackTag}>
                <span className={p.tagLabel}>
                  <b>Target · {String(i + 1).padStart(2, "0")}</b>
                  {c.chip}
                </span>
              </div>
            </div>
          ))}
          <div className={p.stackHud}>
            <span>
              {String(on + 1).padStart(2, "0")} — {chapters[on]?.title}
            </span>
            <span className={p.rail}>
              {chapters.map((c, i) => (
                <i key={c.key} data-on={i <= on} />
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
