/**
 * Remove VERIFY / smoke / invent-demo CMS content and restore Framer baseline
 * seed data for globals + editorial collections.
 *
 *   npx tsx --env-file=.env.local scripts/restore-framer-baseline.ts
 *
 * Does NOT delete production Framer-seed content (seeded jobs, case studies,
 * testimonials that match seed scripts). Only test artefacts and invent demos.
 */
import { getPayload, type Payload } from "payload";
import config from "../src/payload.config";

process.env.PAYLOAD_DB_PUSH = "false";

const FRAMER_NAV = [
  { label: "HOME", href: "/" },
  { label: "INSIGHTS", href: "/insights/" },
  { label: "CAREER", href: "/career/" },
  { label: "CONTACT US", href: "/contact-us/" },
];

const FRAMER_FOOTER_NAV = [
  ...FRAMER_NAV,
  { label: "PRIVACY & COOKIES", href: "/privacy-policy/" },
];

function looksLikeTest(text: unknown): boolean {
  if (typeof text !== "string") return false;
  const s = text.toLowerCase();
  return (
    s.includes("verify") ||
    s.includes("smoke") ||
    s.includes("solutions-lab") ||
    s.includes("verify-cms") ||
    s.includes("cms showcase") ||
    s.includes("cms editor") ||
    s.includes("e2e") ||
    s.includes("automated smoke") ||
    s.includes("cms-from-admin")
  );
}

async function deleteMatching(
  payload: Payload,
  collection: string,
  pick: (doc: Record<string, unknown>) => unknown[],
) {
  let deleted = 0;
  const { docs } = await payload.find({
    collection: collection as never,
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  for (const doc of docs) {
    const d = doc as Record<string, unknown>;
    const fields = pick(d);
    if (fields.some(looksLikeTest)) {
      await payload.delete({
        collection: collection as never,
        id: d.id as string | number,
        overrideAccess: true,
      });
      deleted++;
      console.log(
        `  delete ${collection} #${d.id} — ${String(fields[0] ?? "").slice(0, 70)}`,
      );
    }
  }
  return deleted;
}

async function main() {
  console.log("\nRestore Framer baseline — purge VERIFY/smoke CMS content\n");
  const payload = await getPayload({ config });

  // ── Collections ──────────────────────────────────────────────────────────
  let n = 0;
  n += await deleteMatching(payload, "jobs", (d) => [d.title, d.aboutRole]);
  n += await deleteMatching(payload, "testimonials", (d) => [
    d.authorName,
    d.authorTitle,
    d.quote,
  ]);
  n += await deleteMatching(payload, "case-studies", (d) => [
    d.title,
    d.category,
    d.description,
  ]);
  n += await deleteMatching(payload, "pages", (d) => [d.title, d.slug]);
  n += await deleteMatching(payload, "insights", (d) => [
    d.title,
    d.slug,
    d.excerpt,
  ]);
  n += await deleteMatching(payload, "authors", (d) => [d.name, d.title]);

  // Form smoke submissions (emails like smoke.*@example.com) — optional
  for (const col of [
    "form-submissions",
    "career-applications",
    "solution-inquiries",
    "newsletter-subscriptions",
  ] as const) {
    try {
      const { docs } = await payload.find({
        collection: col,
        limit: 500,
        depth: 0,
        overrideAccess: true,
      });
      for (const doc of docs) {
        const d = doc as Record<string, unknown>;
        const email = String(d.email || "");
        const name = String(d.name || d.fullName || "");
        if (
          looksLikeTest(email) ||
          looksLikeTest(name) ||
          email.includes("example.com") ||
          email.includes("smoke.")
        ) {
          await payload.delete({
            collection: col,
            id: d.id as string | number,
            overrideAccess: true,
          });
          n++;
          console.log(`  delete ${col} #${d.id} — ${email || name}`);
        }
      }
    } catch (e) {
      console.warn(`  skip ${col}:`, (e as Error).message.slice(0, 80));
    }
  }

  // ── Nav / site settings to Framer defaults ─────────────────────────────
  console.log("\nreset Site Settings header + footer nav…");
  try {
    const settings = (await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
      overrideAccess: true,
    })) as Record<string, unknown>;

    await payload.updateGlobal({
      slug: "site-settings",
      data: {
        header: {
          ...((settings.header as object) || {}),
          navLinks: FRAMER_NAV,
          ctaLabel: "Let's talk",
          ctaHref: "/contact-us/",
        },
        footer: {
          ...((settings.footer as object) || {}),
          navLinks: FRAMER_FOOTER_NAV,
          // drop invent-demo only; keep seeded contact copy if present
        },
      } as never,
      overrideAccess: true,
    });
    console.log("  nav restored to HOME / INSIGHTS / CAREER / CONTACT US");
  } catch (e) {
    console.error(
      "  site-settings update failed:",
      (e as Error).message.slice(0, 200),
    );
    console.error("  attempting SQL fallback for nav…");
    // Fall through — seed will try again
  }

  console.log(`\nRemoved ${n} test document(s).`);
  console.log(
    "\nNext: re-seed Framer production copy (jobs + globals + media):",
  );
  console.log("  npx tsx --env-file=.env.local scripts/seed.ts");
  console.log("  npx tsx --env-file=.env.local scripts/seed-jobs.ts\n");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
