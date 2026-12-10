"use client";

import { useEffect, useRef, useState } from "react";

import { quadMatrix, SCREEN_SIZE, TILE_SCENES } from "./devices";
import { PlayContext, Screen } from "./Screens";
import s from "./screens.module.css";

/**
 * A capability tile's product render with its screens alive: each screen is real HTML laid out at
 * its design size and projected onto the rendered display (devices.ts quads). It plays only while
 * on screen; with reduced motion it shows its finished state. Without JS the render's own screen shows.
 */
export function TileScene({ name, wide }: { name: string; wide?: boolean }) {
  const scene = TILE_SCENES[name];
  const fig = useRef<HTMLElement>(null);
  const [box, setBox] = useState<[number, number] | null>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = fig.current;
    if (!el) return;
    const ro = new ResizeObserver(([en]) => {
      if (en) setBox([en.contentRect.width, en.contentRect.height]);
    });
    ro.observe(el);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([en]) => setPlay(!reduced && !!en?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  if (!scene) return null;
  const [iw, ih] = scene.size;
  return (
    <figure
      ref={fig}
      className={wide ? s.figureWide : s.figure}
      style={{ ["--play" as string]: play ? "running" : "paused" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={scene.src} width={iw} height={ih} alt="" loading="lazy" decoding="async" />
      <PlayContext.Provider value={play}>
        {scene.screens.map((sc) => {
          const [w, h] = SCREEN_SIZE[sc.device];
          const q = box ? sc.quad.map(([x, y]) => [x * box[0], y * box[1]] as [number, number]) : null;
          return (
            <div
              key={sc.kind}
              className={s.screen}
              style={{ width: w, height: h, transform: q ? quadMatrix(w, h, q) : undefined }}
              data-ready={q ? "" : undefined}
              aria-hidden
            >
              <Screen kind={sc.kind} />
            </div>
          );
        })}
      </PlayContext.Provider>
    </figure>
  );
}
