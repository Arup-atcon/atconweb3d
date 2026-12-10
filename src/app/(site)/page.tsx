import type { Metadata } from "next";

import { getHomePage, getSiteSettings, pick } from "@/lib/cms";
/* No page-level JSON-LD here: the site layout already emits the Organization
   and WebSite nodes, and both are anchored to "/" — the home page's own URL. */
import { buildPageMetadata, ogImageFrom, readSeoGroup } from "@/lib/seo";

import { Diagnostic } from "./_landing/Diagnostic";
import { LandingMotion } from "./_landing/LandingMotion";
import landing from "./_landing/landing.module.css";
import { SmoothScroll } from "./_story/SmoothScroll";
import { cases, close, contact, entry, logos, platform, quote, stats, work } from "./_ti/content";
import { Hero } from "./_ti/Hero";
import { MarkChapter } from "./_ti/MarkChapter";
import { Marquee } from "./_ti/Marquee";
import { Motion } from "./_ti/Motion";
import { OfficeWorld } from "./_ti/OfficeWorld";
import { Preloader } from "./_ti/Preloader";
import { ServiceSplit } from "./_ti/ServiceSplit";
import t from "./_ti/ti.module.css";
import { WorkCarousel } from "./_ti/WorkCarousel";

export const revalidate = 60;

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

/** "98%" → { n: 98, suffix: "%" }. */
function parseStat(v: string) {
  const m = v.match(/^(\d+)(.*)$/);
  return m ? { n: Number(m[1]), suffix: m[2] ?? "" } : null;
}

function Arrow() {
  return <i aria-hidden>→</i>;
}

const diagServices = platform.services.map((s) => ({ kind: s.key, title: s.title, description: s.body }));

/* Design phase: content is static (./_ti/content.ts). CMS wiring comes back once the design is approved. */
export default function HomePage() {
  return (
    <div className={t.root} data-story>
      <Preloader />
      <SmoothScroll />
      <LandingMotion />
      <Motion />

      {/* 01 — Pillars fall one by one; the fifth is your business */}
      <Hero />

      {/* 02 — Here comes ATCON: the official logo assembles */}
      <MarkChapter />

      {/* 02b — Inside ATCON: the office, then the meeting table with the five capabilities */}
      <OfficeWorld />

      {/* 03 — Logo grid */}
      <section className={t.section} aria-label="Clients" style={{ paddingBottom: 0 }}>
        <div className={t.wrap}>
          <div className={t.logosHead}>
            <span className={t.label}>Trusted by teams across Europe and beyond</span>
          </div>
          <div className={`${t.grid} ${t.logos}`} data-sweep>
            {logos.map((src) => (
              <div key={src} className={t.logoCell}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="Client logo" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ marginTop: "clamp(72px, 9vw, 128px)" }}>
        <Marquee words={["Simplify", "Automate", "Structure", "Scale", "Embed"]} />
      </div>

      {/* 03b — Statement, filled word by word */}
      <section className={t.section} aria-label="About ATCON">
        <div className={t.wrap}>
          <p className={t.statement} data-fillwords>
            For more than ten years we have worked between strategy and execution: 50+ software projects
            co-delivered across finance, healthcare, retail and manufacturing, with 25+ technology partners and
            one accountable team.
          </p>
        </div>
      </section>

      {/* 04 — Three ways to start */}
      <section className={t.section} aria-labelledby="entry-h">
        <div className={t.wrap}>
          <div className={t.head}>
            <span className={t.label}>{entry.label}</span>
            <h2 id="entry-h" className={t.h2} data-split>
              {entry.heading}
            </h2>
          </div>
          <div className={t.cards} data-stagger>
            {entry.cards.map((c) => (
              <a key={c.tag} className={`${t.card} ${t.chamfer}`} href={c.href}>
                <div className={t.cardMedia} data-wipe>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.img} alt="" loading="lazy" className={t.kb} />
                  <div className={t.scan} />
                  <span className={t.cardTag}>{c.tag}</span>
                </div>
                <div>
                  <div className={t.cardBody}>
                    <h3 className={t.h3}>{c.title}</h3>
                    <p className={t.body}>{c.body}</p>
                  </div>
                  <div className={t.cardFoot}>
                    <span>{c.cta}</span>
                    <i aria-hidden>→</i>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — Readiness check beside a navy brief */}
      <section className={t.section} id="readiness" style={{ paddingTop: 0 }} aria-labelledby="ready-h">
        <div className={`${t.wrap} ${t.readiness}`}>
          <div className={`${t.readinessIntro} ${t.onDark} ${t.chamfer}`} data-rise>
            <div style={{ display: "grid", gap: 20 }}>
              <span className={t.label}>01 · Fast start</span>
              <h2 id="ready-h" className={t.h2}>
                How ready is your technology for what comes next?
              </h2>
              <p className={t.body}>Five questions. An instant profile, and where we would start.</p>
            </div>
            <ul className={t.readinessList}>
              <li>
                Time <b>2 min</b>
              </li>
              <li>
                Questions <b>05</b>
              </li>
              <li>
                Sign-up <b>None</b>
              </li>
            </ul>
          </div>
          <div className={`${landing.page} ${t.readinessTool}`} data-rise>
            <Diagnostic services={diagServices} />
          </div>
        </div>
      </section>

      {/* 05b — One accountable layer: the generated slab still, kinetic type */}
      <section className={t.band} data-band aria-labelledby="band-h">
        <picture>
          <source media="(max-width: 899.98px)" srcSet="/landing/img/layer-sm.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={t.bandImg} src="/landing/img/layer.webp" alt="" loading="lazy" data-band-img />
        </picture>
        <h2 id="band-h" className={t.bandTitle}>
          <span data-band-word="-1">One accountable</span>
          <span data-band-word="1">layer.</span>
        </h2>
        <span className={t.bandUp} data-band-note>
          <b aria-hidden>↑</b> Strategy · direction · decisions
        </span>
        <span className={t.bandDown} data-band-note>
          <b aria-hidden>↓</b> Execution · tools · vendors · data
        </span>
        <p className={t.bandMeta} data-band-note>
          ATCON holds the layer between your strategy and everything underneath it, so nothing falls through.
        </p>
      </section>

      {/* 06 — Five capabilities, sticky split */}
      <section className={t.section} style={{ paddingTop: 0 }} aria-labelledby="svc-h">
        <div className={t.wrap}>
          <div className={t.head}>
            <span className={t.label}>{platform.label}</span>
            <h2 id="svc-h" className={t.h2} data-split>
              {platform.heading}
            </h2>
            <p className={t.body} data-rise>
              {platform.intro}
            </p>
          </div>
          <ServiceSplit />
        </div>
      </section>

      {/* 07 — How we work (dark chapter, notched) */}
      <section className={`${t.section} ${t.dark} ${t.onDark}`} data-expand aria-labelledby="work-h">
        <div className={t.wrap}>
          <div className={t.head}>
            <span className={t.label}>{work.label}</span>
            <h2 id="work-h" className={t.h2} data-split>
              {work.heading}
            </h2>
          </div>
          <WorkCarousel />
        </div>
      </section>

      {/* 08 — Proof */}
      <section className={t.section} aria-labelledby="stats-h">
        <div className={t.wrap}>
          <div className={t.head}>
            <span className={t.label}>{stats.label}</span>
            <h2 id="stats-h" className={t.h2} data-split>
              {stats.heading}
            </h2>
          </div>
          <div className={`${t.grid} ${t.stats}`} data-sweep>
            {stats.items.map((s) => {
              const n = parseStat(s.value);
              return (
                <div key={s.label} className={t.stat}>
                  <span className={t.label}>{s.label}</span>
                  <span className={t.statValue} data-count={n?.n} data-suffix={n?.suffix}>
                    {s.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Marquee dark words={["Understand", "Design", "Drive", "Deliver", "Optimise"]} />

      {/* 09 — A client's words, full bleed */}
      <figure className={t.quote} style={{ margin: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={t.quoteImg} src="/landing/img/o3.webp" alt="" loading="lazy" data-parallax="8" />
        <div className={`${t.wrap} ${t.quoteInner}`}>
          <span className={t.label} style={{ color: "#99a1af" }}>
            Client
          </span>
          <blockquote className={t.quoteText} data-fillwords>“{quote.text}”</blockquote>
          <figcaption className={t.quoteBy}>
            <b>{quote.name}</b> {quote.role}
          </figcaption>
        </div>
      </figure>

      {/* 10 — Case studies */}
      <section className={t.section} id="case-studies" aria-labelledby="cases-h">
        <div className={t.wrap}>
          <div className={t.head}>
            <span className={t.label}>{cases.label}</span>
            <h2 id="cases-h" className={t.h2} data-split>
              {cases.heading}
            </h2>
          </div>
          <div className={t.cases} data-stagger>
            {cases.items.map((c) => (
              <article key={c.title} className={`${t.case} ${t.chamfer}`}>
                <div className={t.cardMedia} data-wipe>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.img} alt="" loading="lazy" className={t.kb} />
                  <div className={t.scan} />
                  <span className={t.cardTag}>{c.tag}</span>
                </div>
                <div className={t.caseBody}>
                  <h3 className={t.h3}>{c.title}</h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 11 — Contact card */}
      <section className={t.section} id="contact" style={{ paddingTop: 0 }} aria-labelledby="contact-h">
        <div className={t.wrap}>
          <div className={`${t.contact} ${t.onDark} ${t.chamfer}`} data-rise>
            <div style={{ display: "grid", gap: 24, alignContent: "start" }}>
              <span className={t.label}>Contact</span>
              <h2 id="contact-h" className={t.h2}>
                {contact.heading[0]}
                <span>{contact.heading[1]}</span>
              </h2>
            </div>
            <div className={t.contactSide}>
              <ul className={t.points}>
                {contact.points.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className={t.closeRow}>
                <a className={t.btnLime} href="/contact-us/">
                  <span>Start a conversation</span>
                  <Arrow />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12 — Close */}
      <section className={t.wrap} aria-labelledby="close-h">
        <div className={t.close}>
          <span className={t.label}>Next step</span>
          <h2 id="close-h" className={t.display} data-split>
            {close.heading}
          </h2>
          <div className={t.closeRow} data-rise>
            <a className={t.btn} href="/contact-us/">
              <span>{close.cta}</span>
              <Arrow />
            </a>
            <a className={t.btnGhost} href="#readiness">
              <span>Take the readiness check</span>
              <Arrow />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
