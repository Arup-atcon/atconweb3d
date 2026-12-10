import type { Metadata } from "next";

import { getHomePage, getSiteSettings, pick } from "@/lib/cms";
/* No page-level JSON-LD here: the site layout already emits the Organization
   and WebSite nodes, and both are anchored to "/" — the home page's own URL. */
import { buildPageMetadata, ogImageFrom, readSeoGroup } from "@/lib/seo";

import { Diagnostic } from "./_landing/Diagnostic";
import landing from "./_landing/landing.module.css";
import { AppleHero } from "./_apple/AppleHero";
import a from "./_apple/apple.module.css";
import { Reveal } from "./_apple/Reveal";
import { TileScene } from "./_apple/TileScene";
import { SmoothScroll } from "./_story/SmoothScroll";
import { cases, close, platform, quote, stats, work } from "./_ti/content";
import { OfficeWalk } from "./_world/OfficeWalk";
import { PROBLEMS, SERVICE_FIXES } from "./_world/story";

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

const diagServices = platform.services.map((s) => ({ kind: s.key, title: s.title, description: s.body }));

/** One line per capability: what it does, in plain words (Apple tiles carry one sentence). */
const ONE_LINE: Record<string, string> = {
  simplify: "Fewer tools. Clearer architecture. A foundation that holds.",
  automate: "Manual work removed, with AI only where it earns its place.",
  data: "One source of truth your leadership actually uses.",
  scale: "Architecture that grows with demand, not against it.",
  embed: "Senior architects and leaders, inside your team.",
};

function Tile({ i, wide }: { i: number; wide?: boolean }) {
  const s = platform.services[i];
  if (!s) return null;
  const fixes = (SERVICE_FIXES[i] ?? []).map((n) => PROBLEMS[n]).join(" · ");
  return (
    <article className={`${wide ? a.tileWide : a.tile} ${a.reveal}`} data-a-reveal>
      <div className={a.tileText}>
        <h3 className={a.h3}>{s.title}</h3>
        <p className={a.body}>{ONE_LINE[s.key]}</p>
        <p className={a.solves}>
          Stands back up: <b>{fixes}</b>
        </p>
        <div className={a.actions}>
          <a className={a.link} href={`/services/#${s.key}`}>
            Learn more
          </a>
          <a className={a.link} href="/contact-us/">
            Start here
          </a>
        </div>
      </div>
      <TileScene name={s.key} wide={wide} />
    </article>
  );
}

/* v6 · Apple grammar, built from the top. Content is static (./_ti/content.ts) for the design phase. */
export default function HomePage() {
  return (
    <div className={a.root} data-story>
      <SmoothScroll />
      <Reveal />

      {/* 01 · The chain: headline over a film card that opens, plays, and lands on the logo */}
      <AppleHero />

      {/* 02 · The team: match cut onto the office wall, then a calm walk through the office */}
      <OfficeWalk />

      {/* 03 · Capabilities: one object, one sentence, per tile */}
      <section id="capabilities" className={a.section} aria-labelledby="cap-h">
        <div className={`${a.wrap} ${a.headBlock} ${a.reveal}`} data-a-reveal>
          {/* The eyebrow and title arrive through the office arch (OfficeWalk's last stop). */}
          <h2 id="cap-h" className={`${a.h2} ${a.capTitle}`}>
            {platform.heading}
          </h2>
          <p className={a.lede}>Start with the one you need most. Add the rest as you grow.</p>
        </div>
        <div className={a.tiles}>
          <Tile i={0} wide />
          <Tile i={1} />
          <Tile i={2} />
          <Tile i={3} />
          <Tile i={4} />
        </div>
      </section>

      {/* 04 · Proof */}
      <section className={`${a.section} ${a.dark}`} aria-labelledby="proof-h">
        <div className={a.wrap}>
          <div className={`${a.headBlock} ${a.reveal}`} data-a-reveal>
            <p className={a.eyebrow}>{stats.label}</p>
            <h2 id="proof-h" className={a.h2}>
              {stats.heading}
            </h2>
          </div>
          <div className={`${a.stats} ${a.reveal}`} data-a-reveal>
            {stats.items.map((s) => (
              <div key={s.label} className={a.stat}>
                <span className={a.statValue}>{s.value}</span>
                <span className={a.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · How we work: a gallery of four steps */}
      <section className={a.section} aria-labelledby="work-h">
        <div className={`${a.wrap} ${a.headBlock} ${a.reveal}`} data-a-reveal>
          <p className={a.eyebrow}>{work.label}</p>
          <h2 id="work-h" className={a.h2}>
            {work.heading}
          </h2>
        </div>
        <div className={a.gallery} role="list">
          {work.steps.map((s, i) => (
            <article key={s.title} className={a.card} role="listitem">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={a.cardImg} src={s.img} alt="" loading="lazy" />
              <div className={a.cardBody}>
                <span className={a.step}>Step {i + 1}</span>
                <h3 className={a.h3}>{s.title}</h3>
                <p className={a.body}>{s.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 06 · Readiness check */}
      <section id="readiness" className={`${a.section} ${a.mist}`} aria-labelledby="ready-h">
        <div className={a.wrap}>
          <div className={`${a.headBlock} ${a.reveal}`} data-a-reveal>
            <p className={a.eyebrow}>Two minutes. No sign-up.</p>
            <h2 id="ready-h" className={a.h2}>
              How ready is your technology for what comes next?
            </h2>
          </div>
          <div className={`${landing.page} ${a.tool} ${a.reveal}`} data-a-reveal>
            <Diagnostic services={diagServices} />
          </div>
        </div>
      </section>

      {/* 07 · Work */}
      <section id="case-studies" className={a.section} aria-labelledby="cases-h">
        <div className={a.wrap}>
          <div className={`${a.headBlock} ${a.reveal}`} data-a-reveal>
            <p className={a.eyebrow}>{cases.label}</p>
            <h2 id="cases-h" className={a.h2}>
              {cases.heading}
            </h2>
          </div>
          <div className={a.cases}>
            {cases.items.map((c) => (
              <a key={c.title} className={`${a.case} ${a.reveal}`} data-a-reveal href="/case-studies/">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt="" loading="lazy" />
                <span className={a.caseText}>
                  <span className={a.caseTag}>{c.tag}</span>
                  <span className={a.caseTitle}>{c.title}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 08 · A client's words */}
      <section className={`${a.section} ${a.mist}`} aria-label="Client">
        <figure className={`${a.wrap} ${a.reveal}`} data-a-reveal style={{ margin: "0 auto" }}>
          <blockquote className={a.quote} style={{ margin: "0 auto" }}>
            “{quote.text}”
          </blockquote>
          <figcaption className={a.quoteBy}>
            <b>{quote.name}</b> · {quote.role}
          </figcaption>
        </figure>
      </section>

      {/* 09 · Close */}
      <section className={a.section} aria-labelledby="close-h">
        <div className={`${a.wrap} ${a.center} ${a.reveal}`} data-a-reveal>
          <h2 id="close-h" className={a.title}>
            {close.heading}
          </h2>
          <p className={a.lede}>A 30-minute call with a senior partner. A clear first step, no slides.</p>
          <div className={a.actions} style={{ marginTop: 12 }}>
            <a className={a.pill} href="/contact-us/">
              {close.cta}
            </a>
            <a className={a.link} href="#readiness">
              Take the readiness check
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
