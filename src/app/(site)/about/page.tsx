import type { Metadata } from "next";

import { getSiteSettings } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";

import { Closing } from "../_pg/Closing";
import { companyPage as c } from "../_pg/content";
import { MarkStory } from "../_pg/MarkStory";
import { PageIntro } from "../_pg/PageIntro";
import { PageShell } from "../_pg/PageShell";
import p from "../_pg/pg.module.css";
import { stats } from "../_ti/content";
import t from "../_ti/ti.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/about",
    title: "Company",
    description: c.intro.lede,
    settings: await getSiteSettings(),
  });
}

/* Design phase: static content (../_pg/content.ts). */
export default function CompanyPage() {
  return (
    <PageShell>
      <PageIntro {...c.intro} />

      <MarkStory {...c.mark} />

      <section className={p.section} aria-labelledby="beliefs-h">
        <div className={t.wrap}>
          <div className={p.sectionHead}>
            <span className={t.label}>How we think</span>
            <h2 id="beliefs-h" className={t.h2} data-split>
              Four things we will not compromise on.
            </h2>
          </div>
          <div className={p.beliefs} data-stagger>
            {c.beliefs.map((b) => (
              <article key={b.n} className={p.belief}>
                <span className={p.beliefNum}>{b.n}</span>
                <h3 className={p.beliefTitle}>{b.t}</h3>
                <p className={p.beliefText}>{b.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={p.section} aria-labelledby="team-h" style={{ paddingTop: 0 }}>
        <div className={`${t.wrap} ${p.split}`}>
          <div className={p.splitMedia} data-wipe="left">
            <picture>
              <source media="(max-width: 899.98px)" srcSet={c.team.image.sm} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.team.image.src} alt="" loading="lazy" />
            </picture>
          </div>
          <div className={p.splitCopy}>
            <span className={t.label}>{c.team.label}</span>
            <h2 id="team-h" className={t.h2} data-split>
              {c.team.heading}
            </h2>
            <p className={t.body}>{c.team.body}</p>
            <a className={t.btnGhost} href="/career/" data-cursor="Join">
              <span>Join the team</span>
              <i aria-hidden>→</i>
            </a>
          </div>
        </div>
      </section>

      <section className={`${p.section}`} aria-label="Proof" style={{ paddingTop: 0 }}>
        <div className={t.wrap}>
          <div className={`${t.grid} ${t.stats}`} data-sweep>
            {stats.items.map((s) => (
              <div key={s.label} className={t.stat}>
                <span className={t.statValue}>{s.value}</span>
                <span className={t.body}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Closing />
    </PageShell>
  );
}
