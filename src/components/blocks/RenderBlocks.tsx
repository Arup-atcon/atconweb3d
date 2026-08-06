import type { ComponentProps } from "react";
import { RichText } from "@payloadcms/richtext-lexical/react";

import { PageHero } from "@/components/PageHero";
import {
  TestimonialsSlider,
  type TestimonialItem,
} from "@/components/TestimonialsSlider";
import styles from "./blocks.module.css";

/**
 * Server component that renders a page's `layout` blocks (pages collection)
 * with the SAME shared components/design language as the designed pages, so a
 * page composed in the CMS automatically looks like the rest of the site.
 *
 * Blocks whose optional data is missing render nothing — no fake content.
 *
 * Hand-written block shapes below mirror src/blocks/ 1:1; swap them for the
 * generated payload-types once codegen has run against the new schema.
 */

type RichTextData = ComponentProps<typeof RichText>["data"];

/** Upload fields arrive as a bare id (depth 0) or a populated media doc. */
type MediaRef =
  | number
  | string
  | { url?: string | null; alt?: string | null }
  | null
  | undefined;

type BlockBase = {
  id?: string | null;
  blockName?: string | null;
};

export type HeroBlock = BlockBase & {
  blockType: "hero";
  title: string;
  subtitle?: string | null;
  ctas?:
    | {
        label: string;
        href: string;
        variant?: "primary" | "secondary" | null;
        id?: string | null;
      }[]
    | null;
};

export type RichTextBlock = BlockBase & {
  blockType: "richText";
  content?: RichTextData | null;
};

export type CtaSectionBlock = BlockBase & {
  blockType: "ctaSection";
  eyebrow?: string | null;
  heading: string;
  buttonLabel?: string | null;
  buttonHref?: string | null;
};

export type StatsRowBlock = BlockBase & {
  blockType: "statsRow";
  stats?:
    | {
        value: string;
        captionLine1?: string | null;
        captionLine2?: string | null;
        id?: string | null;
      }[]
    | null;
};

export type LogoStripBlock = BlockBase & {
  blockType: "logoStrip";
  eyebrow?: string | null;
  logos?:
    | { image: MediaRef; name?: string | null; id?: string | null }[]
    | null;
};

export type TestimonialsBlock = BlockBase & {
  blockType: "testimonialsBlock";
  heading?: string | null;
};

export type CaseStudiesBlock = BlockBase & {
  blockType: "caseStudiesBlock";
  eyebrow?: string | null;
  heading?: string | null;
};

export type FaqBlock = BlockBase & {
  blockType: "faq";
  heading?: string | null;
  items?: { question: string; answer: string; id?: string | null }[] | null;
};

export type ImageTextBlock = BlockBase & {
  blockType: "imageText";
  heading: string;
  body: string;
  image: MediaRef;
  imageSide?: "left" | "right" | null;
  buttonLabel?: string | null;
  buttonHref?: string | null;
};

export type PageLayoutBlock =
  | HeroBlock
  | ImageTextBlock
  | RichTextBlock
  | CtaSectionBlock
  | StatsRowBlock
  | LogoStripBlock
  | TestimonialsBlock
  | CaseStudiesBlock
  | FaqBlock;

export type CaseStudyCard = {
  category: string;
  title: string;
  description: string;
  imageUrl?: string | null;
};

function mediaUrl(ref: MediaRef): string | null {
  if (
    ref &&
    typeof ref === "object" &&
    typeof ref.url === "string" &&
    ref.url
  ) {
    return ref.url;
  }
  return null;
}

export function RenderBlocks({
  blocks,
  heroVideoUrl,
  testimonials,
  caseStudies,
}: {
  blocks?: PageLayoutBlock[] | null;
  /** site-settings heroBackgroundVideo URL, forwarded to hero blocks. */
  heroVideoUrl?: string;
  /** Published testimonials, forwarded to testimonialsBlock. */
  testimonials?: TestimonialItem[];
  /** Published case studies, forwarded to caseStudiesBlock. */
  caseStudies?: CaseStudyCard[];
}) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block, i) => {
        const key = block.id ?? `${block.blockType}-${i}`;
        switch (block.blockType) {
          case "hero":
            return (
              <PageHero
                key={key}
                videoUrl={heroVideoUrl ?? ""}
                title={block.title}
                subtitle={block.subtitle ?? ""}
                ctas={(block.ctas ?? []).map((cta) => ({
                  label: cta.label,
                  href: cta.href,
                  primary: cta.variant !== "secondary",
                }))}
              />
            );

          case "richText":
            return block.content ? (
              <section key={key} className={styles.section}>
                <div className={`${styles.container} ${styles.prose}`}>
                  <RichText data={block.content} />
                </div>
              </section>
            ) : null;

          case "imageText": {
            const img = mediaUrl(block.image);
            if (!img || !block.heading) return null;
            const side = block.imageSide === "left" ? "left" : "right";
            return (
              <section key={key} className={styles.section}>
                <div
                  className={`${styles.container} ${styles.split} ${
                    side === "left" ? styles.splitImageLeft : ""
                  }`}
                >
                  <div className={styles.splitCopy}>
                    <h2 className={styles.heading}>{block.heading}</h2>
                    <p className={styles.splitBody}>
                      {block.body.split("\n").map((line, li, arr) => (
                        <span key={li}>
                          {line}
                          {li < arr.length - 1 ? <br /> : null}
                        </span>
                      ))}
                    </p>
                    {block.buttonLabel && block.buttonHref ? (
                      <a className={styles.ctaButton} href={block.buttonHref}>
                        {block.buttonLabel}
                      </a>
                    ) : null}
                  </div>
                  <div className={styles.splitMedia}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className={styles.splitImage}
                      src={img}
                      alt=""
                      loading="lazy"
                    />
                  </div>
                </div>
              </section>
            );
          }

          case "ctaSection":
            return (
              <section key={key} className={styles.section}>
                <div className={`${styles.container} ${styles.ctaInner}`}>
                  {block.eyebrow ? (
                    <span className={styles.eyebrow}>{block.eyebrow}</span>
                  ) : null}
                  <h2 className={styles.heading}>{block.heading}</h2>
                  {block.buttonLabel && block.buttonHref ? (
                    <a className={styles.ctaButton} href={block.buttonHref}>
                      {block.buttonLabel}
                    </a>
                  ) : null}
                </div>
              </section>
            );

          case "statsRow": {
            const stats = block.stats ?? [];
            if (stats.length === 0) return null;
            return (
              <section key={key} className={styles.statsBand}>
                <div className={styles.container}>
                  <div className={styles.statGrid}>
                    {stats.map((stat, si) => (
                      <div key={stat.id ?? si} className={styles.statCard}>
                        <p className={styles.statValue}>{stat.value}</p>
                        {stat.captionLine1 ? (
                          <p className={styles.statCaption}>
                            {stat.captionLine1}
                          </p>
                        ) : null}
                        {stat.captionLine2 ? (
                          <p className={styles.statCaptionSub}>
                            {stat.captionLine2}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "logoStrip": {
            const logos = (block.logos ?? [])
              .map((logo, li) => ({
                key: logo.id ?? li,
                url: mediaUrl(logo.image),
                name: logo.name ?? "",
              }))
              .filter((logo) => logo.url !== null);
            if (logos.length === 0) return null;
            return (
              <section key={key} className={styles.section}>
                <div className={`${styles.container} ${styles.logoStrip}`}>
                  {block.eyebrow ? (
                    <span className={styles.eyebrow}>{block.eyebrow}</span>
                  ) : null}
                  <div className={styles.logoRow}>
                    {logos.map((logo) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={logo.key}
                        className={styles.logo}
                        src={logo.url as string}
                        alt={logo.name}
                        loading="lazy"
                      />
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "testimonialsBlock":
            return testimonials && testimonials.length > 0 ? (
              <TestimonialsSlider
                key={key}
                heading={block.heading ?? ""}
                items={testimonials}
              />
            ) : null;

          case "caseStudiesBlock":
            return caseStudies && caseStudies.length > 0 ? (
              <section key={key} className={styles.section}>
                <div className={styles.container}>
                  {block.eyebrow || block.heading ? (
                    <div className={styles.sectionHead}>
                      {block.eyebrow ? (
                        <span className={styles.eyebrow}>{block.eyebrow}</span>
                      ) : null}
                      {block.heading ? (
                        <h2 className={styles.heading}>{block.heading}</h2>
                      ) : null}
                    </div>
                  ) : null}
                  <div className={styles.caseGrid}>
                    {caseStudies.map((cs, ci) => (
                      <article
                        key={`${cs.title}-${ci}`}
                        className={styles.caseCard}
                      >
                        {cs.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            className={styles.caseImage}
                            src={cs.imageUrl}
                            alt={cs.title}
                            loading="lazy"
                          />
                        ) : null}
                        <span className={styles.caseCategory}>
                          {cs.category}
                        </span>
                        <h3 className={styles.caseTitle}>{cs.title}</h3>
                        <p className={styles.caseDesc}>{cs.description}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            ) : null;

          case "faq": {
            const items = block.items ?? [];
            if (items.length === 0) return null;
            return (
              <section key={key} className={styles.section}>
                <div className={`${styles.container} ${styles.faq}`}>
                  {block.heading ? (
                    <h2 className={styles.heading}>{block.heading}</h2>
                  ) : null}
                  <div className={styles.faqList}>
                    {items.map((item, qi) => (
                      <details key={item.id ?? qi} className={styles.faqItem}>
                        <summary className={styles.faqQuestion}>
                          {item.question}
                        </summary>
                        <p className={styles.faqAnswer}>{item.answer}</p>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </>
  );
}
