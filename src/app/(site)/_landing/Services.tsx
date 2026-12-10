"use client";

import { useEffect, useRef, useState } from "react";

import s from "./landing.module.css";

export type ServiceItem = {
  kind: string; // simplify | embed | data | scale | automate
  title: string;
  description: string;
};

const ALTS: Record<string, string> = {
  simplify: "A tangle of grey blocks and cables beside three clean, aligned navy blocks",
  embed: "A blue block locked into a navy structure like a keystone",
  data: "Scattered navy cubes forming an orderly bar chart with one tall blue column",
  scale: "A staircase of navy blocks rising in even steps",
  automate: "A precise line of blocks gliding along a lit track",
};
const img = (kind: string) => `/landing/img/${kind === "automate" ? "automate-sm" : kind}.webp`;

/**
 * Sticky split: the list scrolls on the left while one image tile stays put on
 * the right and crossfades to the active service. Phones get each image inline.
 */
export function Services({ items }: { items: ServiceItem[] }) {
  const [active, setActive] = useState(0);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={s.services}>
      <ol className={s.svcList}>
        {items.map((it, i) => (
          <li
            key={it.kind + i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            data-index={i}
            data-active={i === active}
            className={s.svcItem}
          >
            <span className={s.svcNum}>{String(i + 1).padStart(2, "0")}</span>
            <h3 className={s.svcTitle}>{it.title}</h3>
            <p className={s.svcDesc}>{it.description}</p>
            <div className={s.svcInlineMedia}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(it.kind)} alt={ALTS[it.kind] ?? ""} loading="lazy" width={1344} height={750} />
            </div>
          </li>
        ))}
      </ol>

      <div className={s.svcStage}>
        <span className={s.svcLabel} aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        {items.map((it, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={it.kind + i}
            src={img(it.kind)}
            alt={i === active ? (ALTS[it.kind] ?? "") : ""}
            data-active={i === active}
            loading={i === 0 ? "eager" : "lazy"}
            width={1344}
            height={750}
          />
        ))}
      </div>
    </div>
  );
}
