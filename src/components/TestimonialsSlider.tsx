"use client";

import { useRef, useState } from "react";
import styles from "./TestimonialsSlider.module.css";

/**
 * Testimonials slider — React port of the legacy Framer-era testimonials widget
 * (the CMS-driven slider the live site injects over Framer's hardcoded one).
 * Same card design, quote-marks graphic, 180ms fade-out → swap → fade-in.
 */

export type TestimonialItem = {
  quote: string;
  authorName: string;
  authorTitle: string;
  photoUrl?: string | null;
};

function initials(name: string): string {
  if (!name) return "•";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

const pad = (n: number) => String(n).padStart(2, "0");

export function TestimonialsSlider({
  heading,
  items,
}: {
  heading: string;
  items: TestimonialItem[];
}) {
  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (items.length === 0) return null;
  const t = items[index] ?? items[0];
  const total = items.length;

  const go = (dir: 1 | -1) => {
    if (timer.current) return; // mid-swap; matches the live 180ms lockout feel
    setFading(true);
    timer.current = setTimeout(() => {
      setIndex((i) => (i + dir + total) % total);
      timer.current = null;
      requestAnimationFrame(() => setFading(false));
    }, 180);
  };

  return (
    <section className={styles.section} id="testimonials">
      <div className={`${styles.card} ${fading ? styles.isFading : ""}`}>
        <div className={styles.header}>{heading}</div>
        <svg
          className={styles.marks}
          viewBox="0 0 251 211"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="atcon-marks-grad"
              x1="418.653"
              y1="426.533"
              x2="-388.996"
              y2="390.129"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#00112A" stopOpacity="0" />
              <stop offset="0.254808" stopColor="#EBFF39" />
              <stop offset="0.677885" stopColor="#0065ED" />
              <stop offset="1" stopColor="#AAFFCC" />
            </linearGradient>
          </defs>
          <path
            d="M173.512 164.883C182.376 164.883 190.391 161.284 196.182 155.494C201.972 149.704 205.571 141.688 205.571 132.822V111.885H151.266C144.396 111.885 138.834 106.323 138.834 99.4531V12.4316C138.834 5.56152 144.396 0 151.266 0H238.286C245.156 0 250.718 5.56152 250.718 12.4316V132.822C250.718 175.45 216.138 210.029 173.512 210.029V164.883ZM34.6777 164.883C43.5423 164.883 51.5572 161.284 57.3477 155.494C63.1382 149.704 66.7373 141.688 66.7373 132.822V111.885H12.4316C5.56152 111.885 0 106.323 0 99.4531V12.4316C0 5.56152 5.56152 0 12.4316 0H99.4521C106.322 0 111.884 5.56152 111.884 12.4316V132.822C111.884 175.45 77.3043 210.029 34.6777 210.029V164.883Z"
            fill="url(#atcon-marks-grad)"
          />
        </svg>
        <p className={styles.quote}>"{t.quote}"</p>
        <div className={styles.footer}>
          <div className={styles.author}>
            {t.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.photo}
                src={t.photoUrl}
                alt={t.authorName}
                loading="lazy"
              />
            ) : (
              <div className={styles.photoPlaceholder} aria-hidden="true">
                {initials(t.authorName)}
              </div>
            )}
            <div className={styles.authorText}>
              <div className={styles.name}>{t.authorName}</div>
              <div className={styles.title}>{t.authorTitle}</div>
            </div>
          </div>
          <div className={styles.controls}>
            <div className={styles.nav}>
              <button
                type="button"
                className={styles.btn}
                aria-label="Previous testimonial"
                onClick={() => go(-1)}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                className={styles.btn}
                aria-label="Next testimonial"
                onClick={() => go(1)}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M9 6L15 12L9 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <div className={styles.counter}>
              <span>{pad(index + 1)}</span>
              <span className={styles.sep}>/</span>
              <span className={styles.total}>{pad(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
