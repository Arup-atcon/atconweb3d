import Link from "next/link";
import Image from "next/image";

import type { Media } from "@/payload-types";
import {
  type InsightCategory,
  type InsightListItem,
} from "@/lib/insights";
import { getInsightsCopy } from "@/lib/site-settings";

import styles from "./InsightCard.module.css";

function formatDate(value: string, long = false): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    month: long ? "long" : "short",
    day: "numeric",
    year: "numeric",
  });
}

async function categoryLabel(value: InsightCategory): Promise<string> {
  const copy = await getInsightsCopy();
  return copy.categories.find((c) => c.value === value)?.label ?? value;
}

function getCover(coverImage: InsightListItem["coverImage"]) {
  if (!coverImage || typeof coverImage === "number") return null;
  const media = coverImage as Media;
  if (!media.url) return null;
  return {
    url: media.url,
    alt: media.alt ?? "",
    width: media.width ?? 1200,
    height: media.height ?? 800,
  };
}

function ArrowButton() {
  return (
    <span className={styles.arrowBtn} aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient
            id="atconArrowGrad"
            x1="0"
            y1="12"
            x2="24"
            y2="12"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#001025" />
            <stop offset="1" stopColor="#0065ED" />
          </linearGradient>
        </defs>
        <path
          d="M6 18L18 6M18 6H8M18 6V16"
          stroke="url(#atconArrowGrad)"
          strokeWidth="2.12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export async function InsightCard({
  insight,
  featured = false,
}: {
  insight: InsightListItem;
  featured?: boolean;
}) {
  const cover = getCover(insight.coverImage);
  const href = `/insights/${insight.slug}/`;
  const cat = await categoryLabel(insight.category);
  const chip = cat;

  if (featured) {
    return (
      <article className={styles.featured}>
        <Link
          href={href}
          className={styles.featuredLink}
          aria-label={insight.title}
        >
          <div className={styles.featuredText}>
            <span className={styles.featuredBadge}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7.4 1.2L12.8 6.6L7 12.4L1.6 7L1.2 1.6L6.6 1.2H7.4Z"
                  stroke="#0065ed"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <circle cx="4.5" cy="4.5" r="0.9" fill="#0065ed" />
              </svg>
              Featured
            </span>
            <h2 className={styles.featuredTitle}>{insight.title}</h2>
            <div className={styles.featuredMeta}>
              <time dateTime={insight.date}>
                {formatDate(insight.date, true)}
              </time>
              <span className={`${styles.chip} ${styles.featuredChip}`}>
                {cat}
              </span>
            </div>
            <span className={styles.featuredArrow}>
              <ArrowButton />
            </span>
          </div>
          <div className={styles.featuredMedia}>
            <div className={styles.featuredMediaInner}>
              {cover ? (
                <Image
                  src={cover.url}
                  alt={cover.alt}
                  fill
                  sizes="(max-width: 900px) 100vw, 620px"
                  className={styles.featuredImage}
                  priority
                />
              ) : (
                <svg
                  viewBox="0 0 120 120"
                  fill="none"
                  aria-hidden="true"
                  className={styles.featuredFallback}
                >
                  <path
                    d="M60 18c-9 0-16 4-20 11-5-2-12 0-14 8-3 8 2 14 8 16-1 9 5 15 13 15h26c8 0 14-6 13-15 6-2 11-8 8-16-2-8-9-10-14-8-4-7-11-11-20-11z"
                    stroke="#196cdd"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M60 30v60M48 38c0 6-4 12-10 12M72 38c0 6 4 12 10 12M48 70c0 6-4 12-10 12M72 70c0 6 4 12 10 12"
                    stroke="#196cdd"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className={styles.card}>
      <Link href={href} className={styles.cardLink} aria-label={insight.title}>
        <div className={styles.media}>
          {cover ? (
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
              className={styles.image}
            />
          ) : (
            <div className={styles.mediaFallback} aria-hidden="true">
              <span>{cat.charAt(0)}</span>
            </div>
          )}
        </div>

        <div className={styles.body}>
          <time className={styles.date} dateTime={insight.date}>
            {formatDate(insight.date)}
          </time>
          <h3 className={styles.title}>{insight.title}</h3>
          <div className={styles.footer}>
            <span className={styles.chip}>{chip}</span>
            <ArrowButton />
          </div>
        </div>
      </Link>
    </article>
  );
}
