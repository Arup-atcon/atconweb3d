"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { motion, prefersReducedMotion } from "../_story/motion";
import { platform } from "../_ti/content";
import t from "../_ti/ti.module.css";
import { Ledger } from "./Ledger";
import s from "./stage.module.css";
import type { StageState } from "./Stage3D";
import { PROBLEMS, SERVICE_FIXES, stageStates } from "./story";
import st from "./story.module.css";

const Stage3D = dynamic(() => import("./Stage3D"), { ssr: false });

const SERVICES = platform.services;
/** Scroll shares: arriving out of the light, the overview, then the five pedestals. */
const ENTER = 0.1;
const OVER = 0.2;

const smooth = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

/**
 * Chapter 03: the five capabilities on a live, baked 3D stage. The visitor arrives from the
 * office arch in the same daylight; each pedestal stands its fallen problems back up, until the
 * ledger the hero started reads 11 of 11.
 */
export function ServicesStage() {
  const root = useRef<HTMLElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const state = useRef<StageState>({ focus: -1, hover: -1 });
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(-1);
  const [hover, setHover] = useState(-1);
  const [reduced, setReduced] = useState(false);
  const [arrived, setArrived] = useState(false);

  // Mount the canvas well before the section arrives, so it is ready under the daylight.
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
      { rootMargin: "300% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll -> focus (-1 entry, 0 overview, 1..5 pedestals).
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { ScrollTrigger } = motion();
    const apply = (p: number) => {
      el.dataset.live = String(p > 0);
      if (day.current) day.current.style.opacity = String(1 - smooth(p / (ENTER * 0.7)));
      let focus: number;
      let idx = -1;
      if (p < ENTER) focus = -1 + smooth(p / ENTER);
      else if (p < OVER) focus = 0;
      else {
        const f = ((p - OVER) / (1 - OVER)) * 5;
        const k = Math.floor(f);
        // Glide in the first part of each step, then rest on the pedestal.
        focus = Math.min(5, k + smooth(f - k < 0.45 ? (f - k) / 0.45 : 1));
        idx = Math.min(4, k);
      }
      state.current.focus = focus;
      const inside = p > ENTER * 0.5;
      setArrived((a) => (a === inside ? a : inside));
      setActive((a) => (a === idx ? a : idx));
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

  const onHover = (i: number) => {
    state.current.hover = i;
    setHover(i);
    document.body.style.cursor = i >= 0 ? "pointer" : "";
  };

  const shown = hover >= 0 ? hover : active;
  const svc = shown >= 0 ? SERVICES[shown] : undefined;
  const fixes = shown >= 0 ? (SERVICE_FIXES[shown] ?? []) : [];

  return (
    <section ref={root} className={s.stage} aria-labelledby="stage-h" data-reduced={reduced || undefined}>
      <div className={s.pin}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.poster} src="/world/poster.webp" alt="" data-hidden={ready || undefined} />
        {mount && !reduced && (
          <div className={s.canvas} data-ready={ready || undefined}>
            <Stage3D state={state} onHover={onHover} onReady={() => setReady(true)} />
          </div>
        )}
        <div className={st.veilText} data-on aria-hidden />

        <header className={s.head} data-off={active >= 0 || undefined}>
          <span className={t.label}>03 · The capabilities</span>
          <h2 id="stage-h" className={st.capLine}>
            {platform.heading}
          </h2>
          <p className={st.capHint}>Each one stands fallen problems back up</p>
        </header>

        <ol className={s.index} aria-label="Capabilities">
          {SERVICES.map((x, i) => (
            <li key={x.key} data-on={i === shown || undefined} data-done={i < active || undefined}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {x.title.split(" ")[0]}
            </li>
          ))}
        </ol>

        {reduced && (
          <ul className={s.list}>
            {SERVICES.map((x, i) => (
              <li key={x.key}>
                <span className={s.chip}>{x.chip}</span>
                <h3 className={s.h3}>{x.title}</h3>
                <p className={s.body}>{x.body}</p>
                <p className={s.fixes}>Stands back up: {(SERVICE_FIXES[i] ?? []).map((n) => PROBLEMS[n]).join(", ")}</p>
              </li>
            ))}
          </ul>
        )}

        <div className={s.card} data-on={svc && !reduced ? true : undefined} aria-live="polite">
          {svc && (
            <>
              <div className={s.cardHead}>
                <span>{String(shown + 1).padStart(2, "0")} / 05</span>
                <span className={s.chip}>{svc.chip}</span>
              </div>
              <h3 className={s.h3}>{svc.title}</h3>
              <p className={s.body}>{svc.body}</p>
              <ul className={s.fixes}>
                {fixes.map((n) => (
                  <li key={n}>
                    <span>{String(n + 1).padStart(2, "0")}</span>
                    {PROBLEMS[n]}
                    <b>Standing</b>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <Ledger chapter="03 · The capabilities" states={stageStates(active)} on={arrived && !reduced} />
        <div ref={day} className={st.daylight} style={{ opacity: reduced ? 0 : 1 }} aria-hidden />
      </div>
    </section>
  );
}
