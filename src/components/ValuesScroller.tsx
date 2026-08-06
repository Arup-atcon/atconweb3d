"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./ValuesScroller.module.css";

export type ValueScrollItem = {
  title: string;
  desc: string;
  image: string;
  icon: string;
};

/**
 * Career "what we value" section — mirrors the Framer scroll behaviour: a pinned
 * image on the left crossfades to match whichever statement (right column) is
 * closest to the viewport centre as you scroll. On narrow screens it falls back
 * to a normal stacked list with each statement's image inline above it.
 */
export function ValuesScroller({ items }: { items: ValueScrollItem[] }) {
  const [active, setActive] = useState(0);
  // Previously-active index stays fully opaque *under* the incoming image so the
  // crossfade never dips through the background colour.
  const [prev, setPrev] = useState(0);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // The pinned crossfade only applies on the desktop two-column layout.
    const mq = window.matchMedia("(min-width: 1101px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!mq.matches) return;
      const imgRect = imageRef.current?.getBoundingClientRect();
      const mid = imgRect
        ? imgRect.top + imgRect.height / 2
        : window.innerHeight / 2;
      let best = 0;
      let bestDist = Infinity;
      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setActive((cur) => {
        if (cur !== best) setPrev(cur);
        return best;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.imageCol}>
          <div className={styles.imageSticky} ref={imageRef}>
            {items.map((it, i) => (
              <img
                key={i}
                className={styles.img}
                src={it.image}
                alt=""
                data-active={i === active}
                style={{
                  opacity: i === active || i === prev ? 1 : 0,
                  zIndex: i === active ? 2 : i === prev ? 1 : 0,
                }}
                loading="lazy"
                draggable={false}
              />
            ))}
          </div>
        </div>

        <div className={styles.list}>
          {items.map((it, i) => (
            <div
              key={i}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className={styles.item}
              data-active={i === active}
            >
              {/* Inline image — shown only on the mobile stacked layout. */}
              <img
                className={styles.itemImage}
                src={it.image}
                alt=""
                loading="lazy"
                draggable={false}
              />
              {it.icon ? (
                <img className={styles.icon} src={it.icon} alt="" aria-hidden />
              ) : null}
              <h3 className={styles.itemTitle}>{it.title}</h3>
              {it.desc ? <p className={styles.itemDesc}>{it.desc}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
