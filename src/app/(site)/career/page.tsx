import type { Metadata } from "next";

import { draftMode } from "next/headers";

import PreviewListener from "@/components/PreviewListener";
import {
  getCareerPage,
  getPublished,
  getSiteSettings,
  heroVideoUrl as heroVideo,
} from "@/lib/cms";
import CareerApplyForm from "@/components/CareerApplyForm";
import CareerOpportunities from "@/components/CareerOpportunities";
import type { CareerJob } from "@/components/CareerOpportunities";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import {
  breadcrumbSchema,
  buildPageMetadata,
  jobPostingSchema,
  ogImageFrom,
  readSeoGroup,
  webPageSchema,
} from "@/lib/seo";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ScrollTint } from "@/components/ScrollTint";
import { ValuesScroller } from "@/components/ValuesScroller";
import styles from "./page.module.css";

// Per-statement background images (in order) + brand icons for the values
// scroll section. Images are CMS-overridable per value item; these are the
// Framer originals used as fallbacks.
const VALUE_IMAGES = [
  "/framerusercontent.com/images/3X24n23XfjCIs0tgMW9tJYgYjA.png",
  "/framerusercontent.com/images/kv7iaVLgrQmCFEhNgrwaO2FQLgg.png",
  "/framerusercontent.com/images/amZ6ZRmJBnpiV0uDFCbf0hY3q7M.png",
  "/framerusercontent.com/images/zQJT0h43YLWwQNm4udGSE5GDHf0.png",
  "/framerusercontent.com/images/aUGjeuvyoEkplm5sB7YPfwbnKgE.png",
];
const VALUE_ICONS = [
  "/assets/values-icons/outcomes.svg",
  "/assets/values-icons/ownership.svg",
  "/assets/values-icons/thinking.svg",
  "/assets/values-icons/teams.svg",
  "/assets/values-icons/simplicity.svg",
];

const DEFAULT_TITLE = "Careers — ATCON";
const DEFAULT_DESC =
  "Work with people who solve real problems. A collective of senior experts, builders, and problem solvers.";

// SEO is CMS-editable via the Career Page global's SEO tab.
export async function generateMetadata(): Promise<Metadata> {
  const [cp, settings] = await Promise.all([
    getCareerPage(),
    getSiteSettings(),
  ]);
  const seo = readSeoGroup(cp?.seo);
  return buildPageMetadata({
    path: "/career",
    // The seeded title already ends in "— ATCON", so skip the template.
    title: seo.title ?? DEFAULT_TITLE,
    titleAbsolute: true,
    description: seo.description ?? DEFAULT_DESC,
    image: ogImageFrom(seo.ogImage),
    noIndex: seo.noIndex,
    settings,
  });
}

export const revalidate = 60;

const pick = (v: unknown, fb: string) =>
  typeof v === "string" && v.trim() ? v : fb;
const mediaUrl = (m: unknown, fb: string): string =>
  m &&
  typeof m === "object" &&
  "url" in m &&
  typeof (m as { url?: unknown }).url === "string"
    ? (m as { url: string }).url || fb
    : fb;

const PILL_POS = ["pillTL", "pillTR", "pillBL", "pillBR"] as const;

export default async function CareerPreviewPage() {
  const { isEnabled: isDraft } = await draftMode();
  const [s, cp] = await Promise.all([
    getSiteSettings(),
    getCareerPage({ draft: isDraft }),
  ]);

  const h = (cp?.hero ?? {}) as {
    title?: string;
    subtitle?: string;
    primaryCta?: { label?: string; href?: string };
    secondaryCta?: { label?: string; href?: string };
  };
  // Shared hero background video — a site-wide CMS field, reused by every
  // page hero. Falls back to the bundled asset so the hero is never blank.
  const heroVideoUrl = heroVideo(s);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = (cp ?? {}) as any;

  // ---- derive all section content from the CareerPage global (fallbacks below) ----
  const orbitalEyebrow = pick(c.orbitalEyebrow, "WHO WE ARE");
  const orbitalHeading = pick(
    c.orbitalHeading,
    "Builders, operators and advisors who execute",
  );
  const orbitalPills: string[] = c.orbitalPills?.length
    ? c.orbitalPills.map((p: { label: string }) => p.label)
    : [
        "Business and technology experts",
        "Network of experienced professionals",
        "Not a traditional company.",
        "Ownership-driven mindset",
      ];

  const traitsHeading = pick(
    c.traitsHeading,
    "We collaborate with professionals who",
  );
  const traitsIntro = pick(
    c.traitsIntro,
    "This is not for everyone and that’s intentional.",
  );
  const traits = c.traitCards?.length
    ? c.traitCards.map((t: { title: string; image: unknown }, i: number) => ({
        title: t.title,
        img: mediaUrl(t.image, TRAITS[i]?.img ?? ""),
      }))
    : TRAITS;

  const audiencesHeading = pick(c.audiencesHeading, "Who we work with");
  const audiences = c.audienceCards?.length
    ? c.audienceCards.map(
        (
          a: { title: string; description?: string; icon: unknown },
          i: number,
        ) => ({
          title: a.title,
          desc: a.description ?? "",
          img: mediaUrl(a.icon, AUDIENCES[i]?.img ?? ""),
        }),
      )
    : AUDIENCES;

  // Each value statement pairs with a background image + optional brand icon
  // (both CMS-overridable per item). Static Framer assets are the fallback.
  const valueSource: {
    title: string;
    description?: string;
    image?: unknown;
    icon?: unknown;
  }[] = c.valueItems?.length ? c.valueItems : VALUES.map((v) => ({ ...v }));
  /* Section-level pinned image: the shared fallback for any value that has no
     image of its own. Editors could upload it before but nothing ever read it,
     so it silently did nothing. */
  const valuesFallbackImage = mediaUrl(c.valuesImage, "");
  const valueScrollItems = valueSource.map((v, i) => ({
    title: v.title,
    desc:
      (v as { description?: string; desc?: string }).description ??
      (v as { desc?: string }).desc ??
      "",
    image: mediaUrl(
      v.image,
      valuesFallbackImage || VALUE_IMAGES[i % VALUE_IMAGES.length],
    ),
    icon: mediaUrl(v.icon, VALUE_ICONS[i % VALUE_ICONS.length]),
  }));

  const benefitsHeading = pick(c.benefitsHeading, "What you get");
  const benefits: string[] = c.benefits?.length
    ? c.benefits.map((b: { text: string }) => b.text)
    : BENEFITS;

  const waysHeading = pick(c.waysHeading, "Ways to work with us");
  const waysSubtitle = pick(
    c.waysSubtitle,
    "We don’t hire for volume.\nWe bring in the right people when it matters.",
  );
  const wayItems = c.wayItems?.length
    ? c.wayItems.map((w: { title: string; description?: string }) => ({
        title: w.title,
        desc: w.description ?? "",
      }))
    : WAYS;
  const waysPhoto = mediaUrl(
    c.waysPhoto,
    "/framerusercontent.com/images/EnQOedqKh74tS5TACqoJ7Md6rnA.jpg",
  );

  const oppsHeading = pick(c.oppsHeading, "Current opportunities");
  const oppsSubtitle = pick(
    c.oppsSubtitle,
    "We don’t hire for volume.\nWe bring in the right people when it matters.",
  );

  const connectEyebrow = pick(c.connectEyebrow, "CUSTOM STRATEGY");
  const connectHeading = pick(
    c.connectHeading,
    "Discover\nyour tailored solution",
  );
  const formHeading = pick(c.formHeading, "Let's connect");
  const formNote = pick(
    c.formNote,
    "Opportunities evolve! If you didn’t find a match above, send us your resume and stay on our radar at careers@atconglobal.com",
  );
  const formEmail = pick(c.formEmail, "careers@atconglobal.com");
  const formSubmitLabel = pick(c.formSubmitLabel, "Send Application");
  const formNameLabel = pick(c.formNameLabel, "Name");
  const formNamePlaceholder = pick(c.formNamePlaceholder, "John Smith");
  const formEmailLabel = pick(c.formEmailLabel, "Email");
  const formEmailPlaceholder = pick(c.formEmailPlaceholder, "john@company.com");
  const formCvLabel = pick(c.formCvLabel, "Resume");
  const formCvHint = pick(c.formCvHint, "Max file size: 5MB (PDF, DOC, DOCX)");
  const formSuccessTitle = pick(
    c.formSuccessTitle,
    "Thanks — you’re on our radar.",
  );
  const formSuccessBody = pick(
    c.formSuccessBody,
    "We’ll reach out if a role fits. Great people don’t wait long.",
  );
  const formSubmittingLabel = pick(c.formSubmittingLabel, "Sending…");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ca = c as any;
  const formCopy = {
    nameLabel: formNameLabel,
    namePlaceholder: formNamePlaceholder,
    emailLabel: formEmailLabel,
    emailPlaceholder: formEmailPlaceholder,
    cvLabel: formCvLabel,
    cvHint: formCvHint,
    successTitle: formSuccessTitle,
    successBody: formSuccessBody,
    submittingLabel: formSubmittingLabel,
    validationError: pick(
      ca.formValidationError,
      "Please enter your name and a valid email.",
    ),
    cvRequiredError: pick(ca.formCvRequiredError, "Please attach your CV."),
    cvSizeError: pick(ca.formCvSizeError, "CV exceeds 5 MB."),
    networkError: pick(ca.formNetworkError, "Network error. Please try again."),
    genericError: pick(
      ca.formGenericError,
      "Something went wrong. Please try again.",
    ),
    jobsEmpty: pick(
      ca.jobsEmpty,
      "New roles are posted here. Check back soon.",
    ),
    applyKicker: pick(ca.applyKicker, "Applying for"),
    applyCloseLabel: pick(ca.applyCloseLabel, "Close"),
    applySubmitLabel: pick(ca.applySubmitLabel, "Send application →"),
    applySuccessBody: pick(
      ca.applySuccessBody,
      "We received your application for {role}. We’ll reach out if it’s a fit.",
    ),
  };

  // ---- live job listings — new published jobs appear here automatically ----
  const jobDocs = (await getPublished("jobs", {
    depth: 0,
    limit: 50,
  })) as Array<{
    id: number | string;
    title?: string;
    subtitle?: string | null;
    experience?: string;
    department?: string;
    location?: string;
    applyUrl?: string | null;
    aboutRole?: string | null;
    whatYoullDo?: unknown;
    requirements?: unknown;
    qualifications?: unknown;
    createdAt?: string;
  }>;

  const jobs: CareerJob[] = jobDocs
    .filter((j) => j.title && j.experience && j.department && j.location)
    .map((j) => ({
      id: j.id,
      title: j.title as string,
      subtitle: j.subtitle,
      experience: j.experience as string,
      department: j.department as string,
      location: j.location as string,
      applyUrl: j.applyUrl,
      aboutRole: j.aboutRole,
      whatYoullDo: j.whatYoullDo,
      requirements: j.requirements,
      qualifications: j.qualifications,
    }));

  /* Google Jobs structured data. Only roles that carry both a real description
     and a posting date are emitted — Google requires `description` and
     `datePosted`. */
  const jobSchemas = jobDocs
    .filter((j) => j.title && j.aboutRole?.trim() && j.createdAt)
    .map((j) =>
      jobPostingSchema(
        {
          id: j.id,
          title: j.title as string,
          description: (j.aboutRole as string).trim(),
          department: j.department,
          location: j.location,
          datePosted: j.createdAt,
        },
        s,
      ),
    );

  return (
    <div className={styles.page} data-tint-root>
      <JsonLd
        data={[
          webPageSchema({
            path: "/career",
            name: "Careers at Atcon",
            description: pick(cp?.seo?.description, DEFAULT_DESC),
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Career", path: "/career" },
          ]),
          ...jobSchemas,
        ]}
      />
      {isDraft ? <PreviewListener /> : null}
      <ScrollReveal />
      <ScrollTint />
      {/* Fixed dark wash that fades in on scroll (see ScrollTint) — turns the
          page dark-navy as you approach the dark band, like the insights page. */}
      <div className={styles.tint} aria-hidden="true" />
      {/* ---- 1. Hero (CareerPage.hero) ---- */}
      <PageHero
        videoUrl={heroVideoUrl}
        titlePx={64}
        title={pick(h.title, "Work With People Who Solve Real Problems.")}
        subtitle={pick(
          h.subtitle,
          "We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.",
        )}
        ctas={[
          {
            label: pick(h.primaryCta?.label, "Join Us"),
            href: pick(h.primaryCta?.href, "#lets-connect"),
            primary: true,
          },
          {
            label: pick(h.secondaryCta?.label, "See Opportunities"),
            href: pick(h.secondaryCta?.href, "#opportunities"),
          },
        ]}
      />

      {/* ---- 2. Who we are (orbital) ---- */}
      <section className={styles.whoWeAre}>
        <svg
          className={styles.arcs}
          viewBox="0 0 1240 620"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <defs>
            <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#196cdd" />
              <stop offset="100%" stopColor="#b4e05c" />
            </linearGradient>
          </defs>
          <path
            d="M 150 560 A 470 470 0 0 1 1090 560"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="1.25"
            opacity="0.55"
          />
          <path
            d="M 300 560 A 320 320 0 0 1 940 560"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="1.25"
            opacity="0.55"
          />
        </svg>
        <div className={styles.wwaCenter} data-reveal>
          <span className={styles.eyebrow}>{orbitalEyebrow}</span>
          <h2 className={styles.wwaHeading}>{orbitalHeading}</h2>
        </div>
        {orbitalPills.slice(0, 4).map((label, i) => (
          <span key={i} className={`${styles.pill} ${styles[PILL_POS[i]]}`}>
            {label}
          </span>
        ))}
      </section>

      {/* ---- 3. We collaborate with professionals who ---- */}
      <section className={styles.collab}>
        <h2 className={styles.secHeading} data-reveal>
          {traitsHeading}
        </h2>
        <div className={styles.collabGrid}>
          <p className={styles.collabIntro}>{traitsIntro}</p>
          {traits.map((t: { title: string; img: string }, i: number) => (
            <div key={i} className={styles.traitCard}>
              <h3 className={styles.traitTitle}>{t.title}</h3>
              {t.img ? (
                <img
                  className={styles.traitImg}
                  src={t.img}
                  alt=""
                  width={212}
                  height={159}
                  loading="lazy"
                />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* ---- 4. Who we work with (staggered) ---- */}
      <section className={styles.whoWork}>
        <h2 className={styles.secHeading} data-reveal>
          {audiencesHeading}
        </h2>
        <div className={styles.whoWorkList}>
          {audiences.map(
            (a: { title: string; desc: string; img: string }, i: number) => (
              <div
                key={i}
                className={`${styles.audCard} ${i % 2 ? styles.audRight : styles.audLeft}`}
              >
                {a.img ? (
                  <img
                    className={styles.audIcon}
                    src={a.img}
                    alt=""
                    width={50}
                    height={50}
                    loading="lazy"
                  />
                ) : null}
                <div>
                  <h3 className={styles.audTitle}>{a.title}</h3>
                  <p className={styles.audDesc}>{a.desc}</p>
                </div>
              </div>
            ),
          )}
        </div>
      </section>

      {/* ---- 5. Value statements — pinned image crossfades on scroll ---- */}
      <ValuesScroller items={valueScrollItems} />

      {/* ---- 6 + 7 + 8 + 9 dark band ---- */}
      <div className={styles.darkBand}>
        {/* 6. What you get */}
        <section className={styles.whatGet}>
          <h2 className={styles.whatGetHeading} data-tint-anchor>
            {benefitsHeading}
          </h2>
          <div className={styles.whatGetCard}>
            <div className={styles.benefitGrid}>
              {benefits.map((b, i) => (
                <div key={i} className={styles.benefit}>
                  <CheckIcon />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Ways to work with us */}
        <section className={styles.ways}>
          <h2 className={styles.waysHeading} data-reveal>
            {waysHeading}
          </h2>
          <p className={styles.waysSub} data-reveal>
            {waysSubtitle}
          </p>
          <div className={styles.waysInner}>
            <div className={styles.waysList}>
              {wayItems.map((w: { title: string; desc: string }, i: number) => (
                <div key={i} className={styles.wayItem}>
                  <h3 className={styles.wayTitle}>{w.title}</h3>
                  <p className={styles.wayDesc}>{w.desc}</p>
                </div>
              ))}
            </div>
            <img
              className={styles.waysImg}
              src={waysPhoto}
              alt=""
              width={598}
              height={620}
              loading="lazy"
            />
          </div>
        </section>

        {/* 8. Current opportunities — CMS Jobs collection + full apply flow */}
        <CareerOpportunities
          heading={oppsHeading}
          subtitle={oppsSubtitle}
          jobs={jobs}
          formCopy={formCopy}
        />

        {/* 9. Let's connect — open CV apply form (any role / general) */}
        <section className={styles.connect} id="lets-connect">
          <div className={styles.connectInner}>
            <div className={styles.connectLeft}>
              <span className={styles.eyebrow}>{connectEyebrow}</span>
              <h2 className={styles.connectHeading}>{connectHeading}</h2>
            </div>
            <div className={styles.connectRight}>
              <CareerApplyForm
                heading={formHeading}
                note={formNote}
                submitLabel={formSubmitLabel}
                email={formEmail}
                nameLabel={formNameLabel}
                namePlaceholder={formNamePlaceholder}
                emailLabel={formEmailLabel}
                emailPlaceholder={formEmailPlaceholder}
                cvLabel={formCvLabel}
                cvHint={formCvHint}
                successTitle={formSuccessTitle}
                successBody={formSuccessBody}
                submittingLabel={formSubmittingLabel}
                validationError={formCopy.validationError}
                cvRequiredError={formCopy.cvRequiredError}
                cvSizeError={formCopy.cvSizeError}
                networkError={formCopy.networkError}
                genericError={formCopy.genericError}
              />
            </div>
          </div>
        </section>

        {/* Optional free-form sections (Career Page → Extra sections) */}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {(ca.extraSections as unknown[] | undefined)?.length ? (
          <RenderBlocks blocks={(ca.extraSections as never) ?? []} />
        ) : null}
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="11" stroke="#2f7be6" strokeWidth="2" />
      <path
        d="M7.5 12.2l3 3 6-6.4"
        stroke="#2f7be6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ---- build-time fallbacks (used when the CMS global is empty / DB unreachable) ----
const BENEFITS: string[] = [
  "A network of like-minded professionals",
  "A global and flexible working environment",
  "Impactful work on vital challenges.",
];
const WAYS: { title: string; desc: string }[] = [
  {
    title: "Join the Core Team",
    desc: "For those who want to build long-term with us.",
  },
  {
    title: "Collaborate as an Expert",
    desc: "For specialists who partner with us on specific challenges.",
  },
  {
    title: "Partner With Us",
    desc: "For companies and allies we team up with.",
  },
];
const VALUES: { title: string; desc: string }[] = [
  {
    title: "We focus on outcomes, not roles",
    desc: "Work directly with decision-makers to drive meaningful business impact.",
  },
  {
    title: "We value ownership over hierarchy",
    desc: "People take responsibility end-to-end, without layers slowing things down.",
  },
  {
    title: "We combine thinking and execution",
    desc: "From strategy to delivery — clear thinking backed by real execution.",
  },
  {
    title: "We build flexible teams around real problems",
    desc: "Teams adapt to the problem, not the other way around.",
  },
  {
    title: "No unnecessary complexity. No corporate noise.",
    desc: "Simple structures, fast decisions, and clear communication.",
  },
];
const AUDIENCES: { title: string; desc: string; img: string }[] = [
  {
    title: "Senior Experts",
    desc: "People who can think, advise, and deliver.",
    img: "/framerusercontent.com/images/6w0LT3cRzv7Gg5S7yFp8wWV6xQ.png",
  },
  {
    title: "Builders & Doers",
    desc: "People who turn ideas into working solutions.",
    img: "/framerusercontent.com/images/Oh54o29l9Qt4tlchEkEAca0nHpc.png",
  },
  {
    title: "Independent Professionals",
    desc: "Freelancers and specialists who bring real expertise.",
    img: "/framerusercontent.com/images/4lKGv1wm3av04m1gEkhTwraFb7s.png",
  },
  {
    title: "Strategic Allies",
    desc: "Companies or individuals we collaborate with.",
    img: "/framerusercontent.com/images/YgFeSlCLD27T7Iw9fNKj6eUIo.png",
  },
];
const TRAITS: { title: string; img: string }[] = [
  {
    title: "Think in systems, not tasks",
    img: "/framerusercontent.com/images/qSxUFrw95PgqUkihAF9ikb9kE.png",
  },
  {
    title: "You take ownership and responsibility",
    img: "/framerusercontent.com/images/nh1zOA9Ux3OnSMxcLL2toX9Vo.png",
  },
  {
    title: "You are proactive and reliable",
    img: "/framerusercontent.com/images/7osAXF20mrLvphI8hOuY3TwuNU8.png",
  },
  {
    title: "You care about real impact",
    img: "/framerusercontent.com/images/PcqW7vzeKSpolc57YiCGIpWXAAs.png",
  },
  {
    title: "You work comfortably across roles",
    img: "/framerusercontent.com/images/tNwmdqHfMgcmaq9xcSs6owCqIYU.png",
  },
];
