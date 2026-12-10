import type { Metadata } from "next";

import { getSiteSettings } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";

import { ChapterStack } from "../_pg/ChapterStack";
import { Closing } from "../_pg/Closing";
import { capabilitiesPage as c } from "../_pg/content";
import { HSteps } from "../_pg/HSteps";
import { PageIntro } from "../_pg/PageIntro";
import { PageShell } from "../_pg/PageShell";
import p from "../_pg/pg.module.css";
import t from "../_ti/ti.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: "/services",
    title: "Capabilities",
    description: c.intro.lede,
    settings: await getSiteSettings(),
  });
}

/* Design phase: static content (../_pg/content.ts). */
export default function CapabilitiesPage() {
  return (
    <PageShell>
      <PageIntro {...c.intro} />

      <section className={p.section} aria-label="Why ATCON">
        <div className={t.wrap}>
          <span className={t.label}>The gap we work in</span>
          <p className={p.statement} data-fillwords style={{ marginTop: 28 }}>
            {c.statement}
          </p>
        </div>
      </section>

      <ChapterStack chapters={c.chapters} />

      <div style={{ height: "clamp(96px, 12vw, 180px)" }} />
      <HSteps label={c.steps.label} heading={c.steps.heading} steps={c.steps.steps} />
      <Closing />
    </PageShell>
  );
}
