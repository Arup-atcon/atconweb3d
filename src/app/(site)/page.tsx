import { Fragment } from "react";
import type { Metadata } from "next";
import { draftMode } from "next/headers";

import { PageHero } from "@/components/PageHero";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WordRevealStatement } from "@/components/WordRevealStatement";
import { TypewriterLead } from "@/components/TypewriterLead";
import { BackdropTint } from "@/components/BackdropTint";
import PreviewListener from "@/components/PreviewListener";
import {
  TestimonialsSlider,
  type TestimonialItem,
} from "@/components/TestimonialsSlider";
import {
  getHomePage,
  getPublished,
  getSiteSettings,
  heroVideoUrl,
  mediaUrl,
  pick,
} from "@/lib/cms";
/* No page-level JSON-LD here: the site layout already emits the Organization
   and WebSite nodes, and both are anchored to "/" — the home page's own URL. */
import { buildPageMetadata, ogImageFrom, readSeoGroup } from "@/lib/seo";

import { ProblemIllo } from "./_home/_illustrations";
import { SolutionWizard } from "./_home/_solution-wizard";
import { ServiceMini, type ServiceMiniKind } from "./_home/_service-minis";
import { TrustIcon, type TrustIconKind } from "./_home/_trust-icons";
import styles from "./_home/page.module.css";
import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import type { WizardChallengeOption } from "@/lib/solution-wizard-defaults";

export const revalidate = 60;

/* Design constants (layout, not content).

   STAT_HEIGHTS — the live §6 "skyline" in px, used only when a stat row has
   no cardHeight of its own.

   SERVICE_LAYOUT_FALLBACK — the live §3 bento: row 1 = two wide 610×415 cards,
   row 2 = three tall 400×491 cards, each sliding in from its Framer direction.
   Used per card index when the CMS row leaves layout/column/reveal blank. */
const STAT_HEIGHTS = [224, 320, 282, 398];

type ServiceLayout = "wide" | "tall";
type ServiceColumn = "data" | "scale" | "automate";
type ServiceReveal = "fromLeft" | "fromRight" | "fromUp";

const SERVICE_LAYOUT_FALLBACK: {
  layout: ServiceLayout;
  column: ServiceColumn;
  reveal: ServiceReveal;
}[] = [
  { layout: "wide", column: "data", reveal: "fromLeft" },
  { layout: "wide", column: "data", reveal: "fromRight" },
  { layout: "tall", column: "data", reveal: "fromLeft" },
  { layout: "tall", column: "scale", reveal: "fromUp" },
  { layout: "tall", column: "automate", reveal: "fromRight" },
];

const REVEAL_CLASS: Record<ServiceReveal, string> = {
  fromLeft: styles.fromLeft,
  fromRight: styles.fromRight,
  fromUp: styles.fromUp,
};

const COLUMN_CLASS: Record<ServiceColumn, string> = {
  data: styles.colData,
  scale: styles.colScale,
  automate: styles.colAutomate,
};

/* Circular arrow chip on every §3 bento card (Framer "Frame 336" SVG —
   #0065ED @11% disc, gradient ↗ arrow). Rotates 45° to → on card hover. */
function ServiceChip() {
  return (
    <span className={styles.svcChip} aria-hidden="true">
      <svg viewBox="0 0 38 38" width="38" height="38" fill="none">
        <rect
          width="38"
          height="38"
          rx="19"
          fill="#0065ED"
          fillOpacity="0.11"
        />
        <path
          d="M14.625 12.0002H25.9996V23.375"
          stroke="url(#svc-chip-grad-a)"
          strokeWidth="1.65511"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 26L25.9995 12.0003"
          stroke="url(#svc-chip-grad-b)"
          strokeWidth="1.65511"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient
            id="svc-chip-grad-a"
            x1="14.625"
            y1="17.6876"
            x2="25.9996"
            y2="17.6876"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#001025" />
            <stop offset="1" stopColor="#0065ED" />
          </linearGradient>
          <linearGradient
            id="svc-chip-grad-b"
            x1="12"
            y1="19.0001"
            x2="25.9995"
            y2="19.0001"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#001025" />
            <stop offset="1" stopColor="#0065ED" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const [hp, settings] = await Promise.all([getHomePage(), getSiteSettings()]);
  const seo = readSeoGroup(hp?.seo);
  return buildPageMetadata({
    path: "/",
    // The home title already carries the brand, so it bypasses the
    // "%s — Atcon" template.
    title: pick(
      seo.title,
      "ATCON — A trusted tech partner for business-led innovation",
    ),
    titleAbsolute: true,
    description: pick(
      seo.description,
      "We partner with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
    ),
    image: ogImageFrom(seo.ogImage),
    noIndex: seo.noIndex,
    settings,
  });
}

export default async function HomePage() {
  const { isEnabled: isDraft } = await draftMode();
  const [hp, settings, caseStudies, testimonialDocs] = await Promise.all([
    getHomePage({ draft: isDraft }),
    getSiteSettings(),
    getPublished("case-studies"),
    getPublished("testimonials"),
  ]);

  const videoUrl = heroVideoUrl(settings, hp?.hero?.video);

  // DB unreachable → render the hero shell only, honestly empty below.
  if (!hp) {
    return (
      <div className={styles.page}>
        <div className={styles.backdrop} data-backdrop="light" aria-hidden />
        <PageHero
          videoUrl={videoUrl}
          fadeClassName={styles.heroFade}
          homeHero
          titlePx={64}
          title="A trusted tech partner for business-led innovation."
          subtitle=""
          ctas={[
            {
              label: "Start a Conversation",
              href: "/contact-us/",
              primary: true,
            },
          ]}
        />
      </div>
    );
  }

  const testimonials: TestimonialItem[] = testimonialDocs.map((d) => ({
    quote: d.quote ?? "",
    authorName: d.authorName ?? "",
    authorTitle: d.authorTitle ?? "",
    photoUrl:
      d.authorPhoto && typeof d.authorPhoto === "object"
        ? (d.authorPhoto.url ?? null)
        : null,
  }));

  const logos = hp.trustedBy?.logos ?? [];
  const problems = hp.problems?.items ?? [];
  const serviceCards = hp.services?.cards ?? [];
  const processSteps = hp.process?.steps ?? [];
  const trustCards = hp.trust?.cards ?? [];
  const stats = hp.impact?.stats ?? [];
  const caseCta = pick(hp.caseStudiesSection?.ctaLabel, "View case study");
  /* Label typed inside the Scale card's mock UI ("Build an app" on live). */
  const buildAppLabel = pick(hp.services?.buildAppLabel, "Build an app");

  return (
    <div className={styles.page} data-tint-root>
      {isDraft ? <PreviewListener /> : null}
      <ScrollReveal />
      <BackdropTint triggers={["trg-1", "trg-2", "trg3"]} />
      <div className={styles.backdrop} data-backdrop="light" aria-hidden />

      {/* ---- 1. Hero ---- */}
      <PageHero
        videoUrl={videoUrl}
        fadeClassName={styles.heroFade}
        homeHero
        titlePx={64}
        title={pick(hp.hero?.title, "")}
        subtitle={pick(hp.hero?.subtitle, "")}
        ctas={[
          {
            label: pick(hp.hero?.primaryCta?.label, "Start a Conversation"),
            href: pick(hp.hero?.primaryCta?.href, "/contact-us/"),
            primary: true,
          },
          {
            label: pick(hp.hero?.secondaryCta?.label, "See How We Work"),
            href: pick(hp.hero?.secondaryCta?.href, "#how-we-work"),
          },
        ]}
        bottomSlot={
          logos.length ? (
            <div className={styles.logoStrip}>
              <div className={styles.logoStripLabelRow}>
                <span className={styles.logoStripLine} data-flip aria-hidden />
                <span className={styles.logoStripLabel}>
                  {pick(
                    hp.trustedBy?.eyebrow,
                    "Trusted by brands shaping the world",
                  )}
                </span>
                <span className={styles.logoStripLine} aria-hidden />
              </div>
              <div className={styles.logoTickerViewport}>
                <div className={styles.logoTickerTrack}>
                  {[0, 1].map((dup) =>
                    logos.map((l, i) => {
                      const img =
                        l.image && typeof l.image === "object" ? l.image : null;
                      return (
                        <div
                          key={`${dup}-${i}`}
                          className={styles.logoCell}
                          aria-hidden={dup === 1}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mediaUrl(l.image)}
                            alt={dup === 0 ? (img?.alt ?? l.name ?? "") : ""}
                            width={img?.width ?? 147}
                            height={img?.height ?? 80}
                            loading="lazy"
                          />
                        </div>
                      );
                    }),
                  )}
                </div>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* ---- 2a. Growth creates complexity — problem cards ---- */}
      {problems.length ? (
        <section className={styles.problems}>
          <div className={styles.problemsHead}>
            <span className={styles.eyebrow} data-reveal>
              {pick(hp.problems?.eyebrow, "")}
            </span>
            <h2 className={styles.problemsHeading} data-reveal>
              {pick(hp.problems?.heading, "")}
            </h2>
          </div>
          <div className={styles.problemGrid}>
            {problems.map((p, i) => (
              <article key={p.id ?? i} className={styles.problemCard}>
                <span className={styles.problemLabel}>
                  Problem {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.problemTitle}>{p.title}</h3>
                <ProblemIllo
                  kind={p.illustration}
                  /* CMS Lottie upload overrides the built-in animation. */
                  animationUrl={mediaUrl(p.animation)}
                  className={styles.problemIllo}
                />
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* ---- 2b. This is where ATCON comes in — typewriter (Framer animation1) ---- */}
      <section className={styles.comesIn}>
        <TypewriterLead
          text={pick(hp.statement?.lead, "THIS IS WHERE ATCON COMES IN")}
          highlight={pick(hp.statement?.highlight, "ATCON")}
        />
      </section>
      <WordRevealStatement text={pick(hp.statement?.body, "")} />

      {/* ---- 3. What we offer — services bento ---- */}
      {serviceCards.length ? (
        <section className={styles.services}>
          <div className={styles.servicesHead}>
            <span className={styles.eyebrow} data-reveal>
              {pick(hp.services?.eyebrow, "")}
            </span>
            <h2 className={styles.servicesHeading} data-reveal>
              {pick(hp.services?.heading, "")}
            </h2>
          </div>
          <div className={styles.serviceGrid}>
            {serviceCards.map((sv, i) => {
              const fb =
                SERVICE_LAYOUT_FALLBACK[i % SERVICE_LAYOUT_FALLBACK.length]!;
              const layout: ServiceLayout = sv.layout ?? fb.layout;
              const reveal: ServiceReveal = sv.reveal ?? fb.reveal;
              const mini = sv.mini as ServiceMiniKind;
              /* Tall cards pick their column style from the CMS; when it is
                 blank the mock itself names the column (data/scale/automate),
                 else the live layout for this position. */
              const column: ServiceColumn =
                sv.column ??
                (mini === "data" || mini === "scale" || mini === "automate"
                  ? mini
                  : fb.column);
              return (
                <article
                  key={sv.id ?? i}
                  className={[
                    styles.serviceCard,
                    layout === "wide"
                      ? styles.serviceCardWide
                      : styles.serviceCardTall,
                    REVEAL_CLASS[reveal] ?? styles.fromUp,
                  ].join(" ")}
                  data-reveal
                >
                  <ServiceMini
                    kind={mini}
                    buildLabel={mini === "scale" ? buildAppLabel : undefined}
                  />
                  {layout === "wide" ? (
                    /* wide cards: chip below the description, left-aligned */
                    <div
                      className={[
                        styles.svcTextStack,
                        mini === "embed"
                          ? styles.stackEmbed
                          : styles.stackSimplify,
                      ].join(" ")}
                    >
                      <h3 className={styles.svcTitle}>{sv.title}</h3>
                      <p className={styles.svcDesc}>{sv.description}</p>
                      <ServiceChip />
                    </div>
                  ) : (
                    /* tall cards: chip top-right beside the title */
                    <div className={styles.svcTextRow}>
                      <div
                        className={[
                          styles.svcCol,
                          COLUMN_CLASS[column] ?? styles.colData,
                        ].join(" ")}
                      >
                        <h3 className={styles.svcTitle}>{sv.title}</h3>
                        <p className={styles.svcDesc}>{sv.description}</p>
                      </div>
                      <ServiceChip />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* ---- 4. How we work — sticky header + spring pop-in steps ---- */}
      {processSteps.length ? (
        <section className={styles.process} id="how-we-work">
          <div className={styles.processInner}>
            <div className={styles.processHead}>
              <span className={styles.eyebrowLg} data-reveal>
                {pick(hp.process?.eyebrow, "")}
              </span>
              <h2 className={styles.processHeading} data-reveal>
                {pick(hp.process?.heading, "")}
              </h2>
            </div>
            <div className={styles.processSteps}>
              {/* Framer "Vector 21" — 24px round-capped line, #0065ED→#EBFF39→transparent */}
              <svg
                className={styles.processLine}
                viewBox="-12 -12 24.001 950"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0.00108992 0L0 926"
                  stroke="url(#hp-process-line)"
                  strokeWidth="24"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient
                    id="hp-process-line"
                    x1="0"
                    y1="926"
                    x2="0"
                    y2="-9"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#0065ED" />
                    <stop offset="0.5" stopColor="#EBFF39" />
                    <stop offset="1" stopColor="white" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
              {processSteps.map((st, i) => (
                <div key={st.id ?? i} className={styles.processStep}>
                  <div className={styles.stepDot}>
                    <div className={styles.stepDotInner} />
                  </div>
                  <div className={styles.stepBody} data-pop="group">
                    <span className={styles.stepEyebrow}>Step {i + 1}</span>
                    <h3 className={styles.stepTitle}>{st.title}</h3>
                    <p className={styles.stepDesc}>{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* backdrop trigger: light → dark at viewport midpoint */}
      <div id="trg-1" className={styles.trigger} aria-hidden />

      {/* ---- 5. Why trust us — dark band with marquee ticker ---- */}
      {trustCards.length ? (
        <section className={styles.trust}>
          <div className={styles.trustHead}>
            <span className={`${styles.eyebrowLg} ${styles.upper}`} data-reveal>
              {pick(hp.trust?.eyebrow, "")}
            </span>
            <h2 className={styles.trustHeading} data-reveal>
              {pick(hp.trust?.heading, "")}
            </h2>
          </div>
          <div className={styles.tickerViewport}>
            <div className={styles.tickerTrack}>
              {[0, 1].map((dup) =>
                trustCards.map((c, i) => (
                  <article
                    key={`${dup}-${c.id ?? i}`}
                    className={styles.trustCard}
                    aria-hidden={dup === 1}
                  >
                    <TrustIcon
                      kind={c.icon as TrustIconKind}
                      idSuffix={`${dup}`}
                      className={styles.trustIcon}
                    />
                    <div className={styles.trustCardText}>
                      <h3 className={styles.trustCardTitle}>{c.title}</h3>
                      <p className={styles.trustCardDesc}>{c.description}</p>
                    </div>
                  </article>
                )),
              )}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---- 6. Our impact — stat cards + copy ---- */}
      {stats.length ? (
        <section className={styles.impact} id="our_impact">
          <div className={styles.impactInner}>
            <div className={styles.impactHead}>
              <span
                className={`${styles.eyebrowLg} ${styles.upper}`}
                data-reveal
              >
                {pick(hp.impact?.eyebrow, "")}
              </span>
              <h2 className={styles.impactHeading} data-reveal>
                {renderLines(pick(hp.impact?.heading, ""))}
              </h2>
            </div>
            <div className={styles.statRow}>
              {stats.map((st, i) => (
                <div key={st.id ?? i} className={styles.statCell}>
                  <div
                    className={styles.statCard}
                    style={{
                      height:
                        st.cardHeight ?? STAT_HEIGHTS[i % STAT_HEIGHTS.length],
                    }}
                    data-pop
                  >
                    <p className={styles.statValue}>{st.value}</p>
                    <div className={styles.statLabels}>
                      <p className={styles.statPrefix}>{st.captionLine1}</p>
                      <p className={styles.statSuffix}>{st.captionLine2}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.impactCopy}>
              <p className={styles.impactLead}>{pick(hp.impact?.lead, "")}</p>
              <p className={styles.impactSub}>{pick(hp.impact?.body, "")}</p>
            </div>
          </div>
        </section>
      ) : null}

      {/* backdrop trigger: dark → light */}
      <div id="trg-2" className={styles.trigger} aria-hidden />

      {/* ---- 7. Case studies — from the case-studies collection ---- */}
      {caseStudies.length ? (
        <section className={styles.cases} id="case-studies">
          <div className={styles.casesInner}>
            <div className={styles.casesHead}>
              <span
                className={`${styles.eyebrowLg} ${styles.upper}`}
                data-reveal
              >
                {pick(hp.caseStudiesSection?.eyebrow, "")}
              </span>
              <h2 className={styles.casesHeading} data-reveal>
                {pick(hp.caseStudiesSection?.heading, "")}
              </h2>
            </div>
            <div className={styles.caseRows}>
              {caseStudies.map((c, i) => (
                <Fragment key={c.id}>
                  {i > 0 && (
                    <svg
                      className={styles.caseDivider}
                      viewBox="-1 -1 743 4"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 1H740"
                        stroke="#172436"
                        strokeOpacity="0.1"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                  <div className={styles.caseRow} data-pop>
                    <div className={styles.caseCard}>
                      <div className={styles.caseBody}>
                        <div className={styles.casePill}>
                          <span className={styles.caseCategory}>
                            {c.category}
                          </span>
                        </div>
                        <h3 className={styles.caseTitle}>{c.title}</h3>
                        <p className={styles.caseDesc}>{c.description}</p>
                        {mediaUrl(c.image) ? (
                          <div className={styles.caseImage} aria-hidden="true">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={mediaUrl(c.image)}
                              alt=""
                              loading="lazy"
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                    {c.link ? (
                      <a href={c.link} className={styles.caseCta}>
                        {caseCta}
                      </a>
                    ) : (
                      <span className={styles.caseCta}>{caseCta}</span>
                    )}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---- Testimonials — CMS slider ---- */}
      {testimonials.length ? (
        <TestimonialsSlider
          heading={pick(hp.testimonialsSection?.heading, "")}
          items={testimonials}
        />
      ) : null}

      {/* backdrop trigger: light → dark for the wizard + footer */}
      <div id="trg3" className={styles.trigger} aria-hidden />

      {/* ---- 8. Discover your tailored solution — 5-step wizard ---- */}
      <section className={styles.wizard} id="step_form">
        <div className={styles.wizardInner}>
          <div className={styles.wizardHead}>
            <span className={`${styles.eyebrowLg} ${styles.upper}`} data-reveal>
              {pick(hp.wizard?.eyebrow, "")}
            </span>
            <h2 className={styles.wizardHeading} data-reveal>
              {renderLines(pick(hp.wizard?.heading, ""))}
            </h2>
          </div>
          <div className={styles.wizardWidget}>
            <SolutionWizard
              copy={{
                step1Title: pick(
                  hp.wizard?.challengeTitle,
                  "What's your primary business challenge?",
                ),
                step2Title: pick(
                  hp.wizard?.timelineTitle,
                  "What's your preferred timeline?",
                ),
                step3Title: pick(
                  hp.wizard?.teamTitle,
                  "What's your team size?",
                ),
                step4Title: pick(
                  hp.wizard?.budgetTitle,
                  "What's your budget range?",
                ),
                step5Title: pick(hp.wizard?.connectTitle, "Let's connect"),
                optionsSubtitle: pick(
                  hp.wizard?.optionsSubtitle,
                  "Select the option that best describes your situation",
                ),
                step5Subtitle: pick(
                  hp.wizard?.connectSubtitle,
                  "Share your details to receive your personalized recommendation",
                ),
                ...wizardCmsExtras(hp.wizard),
              }}
            />
          </div>
        </div>
      </section>

      {/* Optional free-form sections (Home Page → Extra sections) */}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {((hp as any).extraSections as unknown[] | undefined)?.length ? (
        <RenderBlocks blocks={((hp as any).extraSections as never) ?? []} />
      ) : null}
    </div>
  );
}

/** Map Home Page → Wizard arrays + form UI strings into SolutionWizard props. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function wizardCmsExtras(wizard: any): Record<string, unknown> {
  if (!wizard || typeof wizard !== "object") return {};
  const challenges: WizardChallengeOption[] | undefined = Array.isArray(
    wizard.challenges,
  )
    ? wizard.challenges
        .filter((c: { label?: string }) => c?.label)
        .map(
          (c: {
            label: string;
            recTitle?: string;
            recDescription?: string;
            recTimeline?: string;
            recServices?: { label?: string }[];
          }) => ({
            label: c.label,
            recommendation: {
              title: c.recTitle || c.label,
              description: c.recDescription || "",
              timeline: c.recTimeline || "",
              services: (c.recServices ?? [])
                .map((s) => s?.label)
                .filter(Boolean) as string[],
            },
          }),
        )
    : undefined;
  const pickOpts = (key: string) =>
    Array.isArray(wizard[key])
      ? (wizard[key] as { label?: string }[])
          .map((r) => r?.label)
          .filter((l): l is string => Boolean(l?.trim()))
      : undefined;
  const str = (k: string) =>
    typeof wizard[k] === "string" && wizard[k].trim()
      ? wizard[k].trim()
      : undefined;

  return {
    challenges,
    timelines: pickOpts("timelines"),
    teamSizes: pickOpts("teamSizes"),
    budgets: pickOpts("budgets"),
    backLabel: str("backLabel"),
    submitLabel: str("submitLabel"),
    submittingLabel: str("submittingLabel"),
    nameLabel: str("nameLabel"),
    namePlaceholder: str("namePlaceholder"),
    emailLabel: str("emailLabel"),
    emailPlaceholder: str("emailPlaceholder"),
    companyLabel: str("companyLabel"),
    companyPlaceholder: str("companyPlaceholder"),
    nameRequiredError: str("nameRequiredError"),
    emailRequiredError: str("emailRequiredError"),
    emailInvalidError: str("emailInvalidError"),
    companyRequiredError: str("companyRequiredError"),
    resultThanks: str("resultThanks"),
    resultServicesLabel: str("resultServicesLabel"),
    resultTimelineLabel: str("resultTimelineLabel"),
    resultReachOut: str("resultReachOut"),
    restartLabel: str("restartLabel"),
  };
}

/** Render a CMS text field's explicit line breaks (Enter → "\n") as <br>. */
function renderLines(text: string) {
  const lines = text.split("\n");
  if (lines.length === 1) return text;
  return lines.map((line, i) => (
    <Fragment key={i}>
      {line}
      {i < lines.length - 1 ? <br /> : null}
    </Fragment>
  ));
}
