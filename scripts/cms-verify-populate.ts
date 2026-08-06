/**
 * Populate the CMS (via Payload Local API — same path as Admin save) so you
 * can verify the public site pulls everything from content, not hardcoding.
 *
 * Creates (all tagged "VERIFY Aug 2026" for easy find/delete in Admin):
 *   • 5 published jobs  → /career/
 *   • 6 published testimonials → home slider
 *   • 1 full custom page (hero, stats, FAQ, CTA) → /verify-cms-showcase/
 *   • 3 case-study rows → home “real results”
 *   • 1 insight article → /insights/
 *   • Home problem row + career benefit line
 *
 * Run:
 *   cd atcon-website-v3 && npx tsx --env-file=.env.local scripts/cms-verify-populate.ts
 *
 * Then open the URLs printed at the end. Content is left in place (no cleanup).
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

const TAG = "VERIFY Aug 2026";
const BASE = (
  process.env.VERIFY_BASE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://127.0.0.1:3000"
).replace(/\/$/, "");

const PAGE_SLUG = "verify-cms-showcase";
const INSIGHT_SLUG = "verify-cms-from-admin";

function richPara(text: string) {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: [
        {
          type: "paragraph",
          format: "",
          indent: 0,
          version: 1,
          direction: "ltr" as const,
          children: [
            {
              type: "text",
              format: 0,
              style: "",
              mode: "normal",
              text,
              detail: 0,
              version: 1,
            },
          ],
        },
      ],
    },
  };
}

async function waitFor(path: string, needle: string, tries = 12, ms = 500) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
      const html = await res.text();
      if (res.ok && html.includes(needle)) return true;
    } catch {
      /* server busy */
    }
    await new Promise((r) => setTimeout(r, ms));
  }
  return false;
}

function log(ok: boolean, label: string, detail = "") {
  console.log(ok ? "PASS" : "FAIL", label, detail);
}

async function main() {
  console.log(`\nCMS populate (leave content for you to verify) → ${BASE}\n`);
  console.log(`All new docs carry "${TAG}" or distinctive titles.\n`);

  process.env.PAYLOAD_DB_PUSH = "false";
  const payload = await getPayload({ config });
  const summary: string[] = [];

  // ─── 5 jobs ─────────────────────────────────────────────────────────────
  const jobs = [
    {
      title: `${TAG} · Principal Platform Engineer`,
      subtitle: "(Cloud / Kubernetes)",
      experience: "7+ years",
      department: "Engineering – Platform",
      location: "Remote · EU timezone",
      aboutRole:
        "Own reliability and developer experience across ATCON’s delivery platforms. You design golden paths, not ticket queues.",
    },
    {
      title: `${TAG} · AI Product Manager`,
      experience: "5–8 years",
      department: "Product",
      location: "Brussels / Hybrid",
      aboutRole:
        "Turn ambiguous client outcomes into scoped AI products that ship and get used. Partner tightly with engineering and delivery leads.",
    },
    {
      title: `${TAG} · Senior Data Engineer`,
      subtitle: "(Analytics + MLOps)",
      experience: "4–6 years",
      department: "Engineering – Data",
      location: "Remote",
      aboutRole:
        "Build pipelines and feature stores that keep models and dashboards honest. Strong SQL, strong judgment on data quality.",
    },
    {
      title: `${TAG} · Design Engineer`,
      experience: "3–6 years",
      department: "Design + Front-end",
      location: "Remote",
      aboutRole:
        "Bridge Figma and production UI. Ship polished, accessible interfaces for enterprise tools—no throwaway prototypes.",
    },
    {
      title: `${TAG} · Engagement Lead`,
      experience: "6+ years",
      department: "Delivery",
      location: "On-site / client travel as needed",
      aboutRole:
        "Run complex multi-workstream engagements. Keep scope, risk, and stakeholders aligned so engineering can move at full speed.",
    },
  ];

  const jobIds: (string | number)[] = [];
  for (const job of jobs) {
    const existing = await payload.find({
      collection: "jobs",
      where: { title: { equals: job.title } },
      limit: 1,
      overrideAccess: true,
    });
    const data = {
      ...job,
      whatYoullDo: richPara(
        "Partner with clients and squads to deliver outcomes on the critical path. Document decisions. Raise risks early.",
      ),
      requirements: richPara(
        "Hands-on experience in your craft, clear writing, and comfort with ambiguity in consulting delivery.",
      ),
      qualifications: richPara(
        "Prior work in regulated or large-enterprise contexts is a plus, not a hard filter.",
      ),
      _status: "published" as const,
    };
    let id: string | number;
    if (existing.docs[0]) {
      const u = await payload.update({
        collection: "jobs",
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        draft: false,
      });
      id = u.id;
      console.log("  update job", job.title);
    } else {
      const c = await payload.create({
        collection: "jobs",
        data,
        overrideAccess: true,
        draft: false,
      });
      id = c.id;
      console.log("  create job", job.title);
    }
    jobIds.push(id);
  }
  summary.push(`Jobs: ${jobIds.length} → Admin → Content → Jobs`);

  // ─── 6 testimonials ─────────────────────────────────────────────────────
  const reviews = [
    {
      authorName: `${TAG} · Priya Nanda`,
      authorTitle: "CTO, Northline Retail",
      quote:
        "They cut through the noise and shipped a data platform our teams actually use daily. No theatre—just clear architecture and relentless follow-through.",
    },
    {
      authorName: `${TAG} · Markus Vogel`,
      authorTitle: "Head of Ops, Helix Bank",
      quote:
        "The automation programme paid for itself inside two quarters. What stood out was how carefully they protected customer trust while moving fast.",
    },
    {
      authorName: `${TAG} · Amélie Cousteau`,
      authorTitle: "VP Product, Lumina Health",
      quote:
        "Our AI triage agent is calm under pressure because Atcon designed the fail paths first. That mindset is rare.",
    },
    {
      authorName: `${TAG} · James Okoro`,
      authorTitle: "Founder, Stackfield Logistics",
      quote:
        "From discovery to production in weeks, not months. The embedded squad worked like another room of our company.",
    },
    {
      authorName: `${TAG} · Sofie Berg`,
      authorTitle: "CISO, Polar Logistics",
      quote:
        "Security reviews were collaborative, not performative. They made our controls stronger without bogging delivery down.",
    },
    {
      authorName: `${TAG} · Diego Marquez`,
      authorTitle: "Director of Engineering, Contour Systems",
      quote:
        "Best partner we have for hard integrations. They leave behind patterns our team can own without permanent dependency.",
    },
  ];

  for (const t of reviews) {
    const existing = await payload.find({
      collection: "testimonials",
      where: { authorName: { equals: t.authorName } },
      limit: 1,
      overrideAccess: true,
    });
    const data = { ...t, _status: "published" as const };
    if (existing.docs[0]) {
      await payload.update({
        collection: "testimonials",
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        draft: false,
      });
      console.log("  update testimonial", t.authorName);
    } else {
      await payload.create({
        collection: "testimonials",
        data,
        overrideAccess: true,
        draft: false,
      });
      console.log("  create testimonial", t.authorName);
    }
  }
  summary.push(
    `Testimonials: ${reviews.length} → Admin → Content → Testimonials (home slider)`,
  );

  // ─── Case studies (home list) ───────────────────────────────────────────
  const cases = [
    {
      category: "VERIFY · AI",
      title: `${TAG} · Voice intake for nationwide clinic network`,
      description:
        "24/7 multilingual intake that books, triages, and hands off to humans when confidence drops.",
    },
    {
      category: "VERIFY · DATA",
      title: `${TAG} · Revenue integrity cockpit for finance ops`,
      description:
        "Unified ledger + AI exception handling that cut month-end close by three days.",
    },
    {
      category: "VERIFY · PLATFORM",
      title: `${TAG} · Partner API fabric for a B2B marketplace`,
      description:
        "Self-serve sandbox, versioned contracts, and observability that sales can demo alone.",
    },
  ];
  for (const cs of cases) {
    const existing = await payload.find({
      collection: "case-studies",
      where: { title: { equals: cs.title } },
      limit: 1,
      overrideAccess: true,
    });
    const data = { ...cs, _status: "published" as const };
    if (existing.docs[0]) {
      await payload.update({
        collection: "case-studies",
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        draft: false,
      });
    } else {
      await payload.create({
        collection: "case-studies",
        data,
        overrideAccess: true,
        draft: false,
      });
    }
    console.log("  case study", cs.title);
  }
  summary.push(`Case studies: ${cases.length} → home “Real results”`);

  // ─── Full custom page ───────────────────────────────────────────────────
  const pageTitle = `${TAG} · CMS Showcase`;
  const heroTitle = `${TAG} — This page was invented in the CMS`;
  const faqQ = `${TAG}: Can editors invent whole URLs?`;
  const layout = [
    {
      blockType: "hero" as const,
      title: heroTitle,
      subtitle:
        "Hero, stats, FAQ, and CTA are stacked as blocks in Admin → Pages. Nothing here was hard-coded for this path.",
      ctas: [
        {
          label: "Talk to us",
          href: "/contact-us/",
          variant: "primary" as const,
        },
        {
          label: "See careers",
          href: "/career/",
          variant: "secondary" as const,
        },
      ],
    },
    {
      blockType: "statsRow" as const,
      stats: [
        {
          value: "5",
          captionLine1: "New jobs",
          captionLine2: "in this verify pass",
        },
        {
          value: "6",
          captionLine1: "New reviews",
          captionLine2: "on the home slider",
        },
        {
          value: "100%",
          captionLine1: "CMS authored",
          captionLine2: "no code deploy for content",
        },
      ],
    },
    {
      blockType: "faq" as const,
      heading: `${TAG} · FAQ band`,
      items: [
        {
          question: faqQ,
          answer:
            "Yes. Create a Page, pick a unique slug, stack sections (hero, FAQ, CTA…), publish. The public route lights up automatically.",
        },
        {
          question: `${TAG}: Where do jobs live?`,
          answer:
            "Admin → Content → Jobs. Published roles appear under Current opportunities on /career/.",
        },
        {
          question: `${TAG}: Where do reviews live?`,
          answer:
            "Admin → Content → Testimonials. They feed the home page slider “What people have to say”.",
        },
      ],
    },
    {
      blockType: "ctaSection" as const,
      eyebrow: TAG,
      heading: "Ready to edit something yourself?",
      buttonLabel: "Open Site Settings",
      buttonHref: "/admin/globals/site-settings",
    },
  ];

  const pageExisting = await payload.find({
    collection: "pages",
    where: { slug: { equals: PAGE_SLUG } },
    limit: 1,
    overrideAccess: true,
  });
  let pageId: string | number;
  if (pageExisting.docs[0]) {
    const u = await payload.update({
      collection: "pages",
      id: pageExisting.docs[0].id,
      data: {
        title: pageTitle,
        slug: PAGE_SLUG,
        layout,
        seo: {
          title: pageTitle,
          description:
            "Verification page authored via CMS local API to prove invent-page blocks.",
        },
        _status: "published",
      } as never,
      overrideAccess: true,
      draft: false,
    });
    pageId = u.id;
    console.log("  update page", PAGE_SLUG, pageId);
  } else {
    const c = await payload.create({
      collection: "pages",
      data: {
        title: pageTitle,
        slug: PAGE_SLUG,
        layout,
        seo: {
          title: pageTitle,
          description:
            "Verification page authored via CMS local API to prove invent-page blocks.",
        },
        _status: "published",
      } as never,
      overrideAccess: true,
      draft: false,
    });
    pageId = c.id;
    console.log("  create page", PAGE_SLUG, pageId);
  }
  summary.push(
    `Custom page id=${pageId} → ${BASE}/${PAGE_SLUG}/  (Admin → Pages)`,
  );

  // ─── Insight article (author is a relation) ──────────────────────────────
  let authorId: string | number | null = null;
  try {
    const authorName = `${TAG} · CMS Editor`;
    const existingAuthor = await payload.find({
      collection: "authors",
      where: { name: { equals: authorName } },
      limit: 1,
      overrideAccess: true,
    });
    if (existingAuthor.docs[0]) {
      authorId = existingAuthor.docs[0].id;
    } else {
      const anyAuthor = await payload.find({
        collection: "authors",
        limit: 1,
        overrideAccess: true,
      });
      if (anyAuthor.docs[0]) {
        authorId = anyAuthor.docs[0].id;
      } else {
        const a = await payload.create({
          collection: "authors",
          data: {
            name: authorName,
            title: "Content verification",
          } as never,
          overrideAccess: true,
        });
        authorId = a.id;
      }
    }
  } catch (e) {
    console.warn("  authors:", (e as Error).message.slice(0, 120));
  }

  const insightTitle = `${TAG}: Why content must win over code defaults`;
  if (authorId) {
    const insightExisting = await payload.find({
      collection: "insights",
      where: { slug: { equals: INSIGHT_SLUG } },
      limit: 1,
      overrideAccess: true,
    });
    const insightData = {
      title: insightTitle,
      slug: INSIGHT_SLUG,
      date: new Date().toISOString().slice(0, 10),
      category: "strategy" as const,
      excerpt:
        "A short article created only through the CMS so you can verify insights listing and detail routes.",
      readTime: 3,
      author: authorId,
      featuredOnInsights: true,
      body: [
        {
          blockType: "heading" as const,
          level: "h2" as const,
          text: "Authored without a deploy",
        },
        {
          blockType: "paragraph" as const,
          text: richPara(
            "If this page loads, the insights collection, body blocks, SEO tab, and list filters all accepted editor content through Payload.",
          ),
        },
        {
          blockType: "quote" as const,
          text: `${TAG} — Prefer CMS tables over another hard-coded default.`,
          attribution: "CMS verify script",
        },
      ],
      _status: "published" as const,
    };
    if (insightExisting.docs[0]) {
      await payload.update({
        collection: "insights",
        id: insightExisting.docs[0].id,
        data: insightData as never,
        overrideAccess: true,
        draft: false,
      });
    } else {
      await payload.create({
        collection: "insights",
        data: insightData as never,
        overrideAccess: true,
        draft: false,
      });
    }
    console.log("  insight", INSIGHT_SLUG);
    summary.push(`Insight → ${BASE}/insights/${INSIGHT_SLUG}/`);
  } else {
    console.warn("  skip insight — no authors collection / create failed");
  }

  // ─── Home + career array rows ───────────────────────────────────────────
  try {
    const home = (await payload.findGlobal({
      slug: "home-page",
      depth: 0,
      overrideAccess: true,
    })) as {
      problems?: { items?: Array<Record<string, unknown>>; eyebrow?: string };
    };
    const marker = `${TAG} · System sprawl costs more than software`;
    const items = [...(home.problems?.items || [])];
    if (!items.some((i) => i.title === marker)) {
      items.push({ title: marker, illustration: "tools" });
      await payload.updateGlobal({
        slug: "home-page",
        data: {
          problems: { ...(home.problems || {}), items },
          _status: "published",
        } as never,
        overrideAccess: true,
        draft: false,
      });
      console.log("  home problem row", marker);
    }
    summary.push(`Home problem row: "${marker}" on /`);
  } catch (e) {
    console.warn("  home problem skip:", (e as Error).message.slice(0, 100));
  }

  try {
    const career = (await payload.findGlobal({
      slug: "career-page",
      depth: 0,
      overrideAccess: true,
    })) as { benefits?: Array<{ text?: string }> };
    const text = `${TAG} · Transparent ownership from day one`;
    const benefits = [...(career.benefits || [])];
    if (!benefits.some((b) => b.text === text)) {
      benefits.push({ text });
      await payload.updateGlobal({
        slug: "career-page",
        data: { benefits, _status: "published" } as never,
        overrideAccess: true,
        draft: false,
      });
      console.log("  career benefit", text);
    }
    summary.push(`Career benefit: "${text}" on /career/`);
  } catch (e) {
    console.warn("  career benefit skip:", (e as Error).message.slice(0, 100));
  }

  // ─── Public write-through checks ────────────────────────────────────────
  console.log("\n── Public site checks ──\n");

  log(
    await waitFor("/career/", jobs[0]!.title),
    "Career shows first new job",
    jobs[0]!.title,
  );
  log(
    await waitFor("/career/", jobs[4]!.title),
    "Career shows fifth new job",
    jobs[4]!.title,
  );
  log(
    (await waitFor("/", reviews[0]!.authorName)) ||
      (await waitFor("/", reviews[0]!.quote.slice(0, 40))),
    "Home shows a new review (name or quote)",
    reviews[0]!.authorName,
  );
  log(
    await waitFor(`/${PAGE_SLUG}/`, heroTitle),
    "Custom page hero live",
    `/${PAGE_SLUG}/`,
  );
  log(
    await waitFor(`/${PAGE_SLUG}/`, faqQ),
    "Custom page FAQ live",
    faqQ.slice(0, 48),
  );
  log(
    (await waitFor("/insights/", insightTitle)) ||
      (await waitFor(
        `/insights/${INSIGHT_SLUG}/`,
        "Authored without a deploy",
      )),
    "Insight live on list or detail",
    INSIGHT_SLUG,
  );
  log(
    (await waitFor("/", cases[0]!.title)) ||
      (await waitFor("/", "VERIFY · AI")),
    "Home case-study row visible",
    cases[0]!.title,
  );

  console.log("\n═══ What to open in the browser ═══\n");
  console.log(`  Admin jobs:        ${BASE}/admin/collections/jobs`);
  console.log(`  Admin reviews:     ${BASE}/admin/collections/testimonials`);
  console.log(`  Admin pages:       ${BASE}/admin/collections/pages`);
  console.log(`  Admin insights:    ${BASE}/admin/collections/insights`);
  console.log(`  Admin case studies:${BASE}/admin/collections/case-studies`);
  console.log(`  Public career:     ${BASE}/career/`);
  console.log(`  Public home:       ${BASE}/`);
  console.log(`  Public invent page:${BASE}/${PAGE_SLUG}/`);
  console.log(`  Public insight:    ${BASE}/insights/${INSIGHT_SLUG}/`);
  console.log(`  Insights list:     ${BASE}/insights/`);
  console.log(
    "\nSearch for “VERIFY Aug 2026” in Admin to find/delete everything.",
  );
  console.log("\nCreated:\n - " + summary.join("\n - "));
  console.log("");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
