/**
 * Demo: invent a page + put it in the top nav (CMS only).
 *   npx tsx --env-file=.env.local scripts/cms-page-in-nav.ts
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

const BASE = (
  process.env.VERIFY_BASE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://127.0.0.1:3000"
).replace(/\/$/, "");

const TAG = "VERIFY nav";
const SLUG = "solutions-lab";
const LABEL = "SOLUTIONS LAB";
const HREF = `/${SLUG}/`;

async function waitFor(path: string, needle: string, tries = 15) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
      const html = await res.text();
      if (res.ok && html.includes(needle)) return true;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function main() {
  process.env.PAYLOAD_DB_PUSH = "false";
  const payload = await getPayload({ config });

  const hero = `${TAG} · Solutions Lab`;
  const pageData = {
    title: hero,
    slug: SLUG,
    layout: [
      {
        blockType: "hero" as const,
        title: hero,
        subtitle:
          "This page was invented in CMS and linked from Site Settings → Header → Nav links.",
        ctas: [
          {
            label: "Contact us",
            href: "/contact-us/",
            variant: "primary" as const,
          },
        ],
      },
      {
        blockType: "faq" as const,
        heading: "How nav works",
        items: [
          {
            question: "Is the top nav CMS-driven?",
            answer:
              "Yes. Site Settings → General → Header → Nav links. Add label + href (e.g. /solutions-lab/). Desktop and mobile menus both use the same array.",
          },
          {
            question: "Do I invent collections for new pages?",
            answer:
              "No. Create a Page, pick a unique slug, stack sections, publish — then add one nav row pointing at that path.",
          },
        ],
      },
      {
        blockType: "ctaSection" as const,
        eyebrow: "CMS",
        heading: "Edit nav any time in Admin",
        buttonLabel: "Open Site Settings",
        buttonHref: "/admin/globals/site-settings",
      },
    ],
    seo: {
      title: hero,
      description: "CMS invent page wired into top navigation.",
    },
    _status: "published" as const,
  };

  const found = await payload.find({
    collection: "pages",
    where: { slug: { equals: SLUG } },
    limit: 1,
    overrideAccess: true,
  });

  let pageId: string | number;
  if (found.docs[0]) {
    const u = await payload.update({
      collection: "pages",
      id: found.docs[0].id,
      data: pageData as never,
      overrideAccess: true,
      draft: false,
    });
    pageId = u.id;
    console.log("updated page", SLUG, pageId);
  } else {
    const c = await payload.create({
      collection: "pages",
      data: pageData as never,
      overrideAccess: true,
      draft: false,
    });
    pageId = c.id;
    console.log("created page", SLUG, pageId);
  }

  const settings = (await payload.findGlobal({
    slug: "site-settings",
    depth: 0,
    overrideAccess: true,
  })) as {
    header?: { navLinks?: { label?: string; href?: string }[] | null } | null;
  };

  const existing = (settings.header?.navLinks || []).map((l) => ({
    label: String(l.label || ""),
    href: String(l.href || ""),
  }));

  const already = existing.some(
    (l) =>
      l.href === HREF ||
      l.href === `/${SLUG}` ||
      l.label.toUpperCase() === LABEL,
  );

  if (!already) {
    await payload.updateGlobal({
      slug: "site-settings",
      data: {
        header: {
          ...(settings.header || {}),
          navLinks: [...existing, { label: LABEL, href: HREF }],
        },
      } as never,
      overrideAccess: true,
    });
    console.log("added header nav:", LABEL, "→", HREF);
  } else {
    console.log("header nav already has this link");
  }

  // Optional: also footer (same pattern)
  const full = (await payload.findGlobal({
    slug: "site-settings",
    depth: 0,
    overrideAccess: true,
  })) as {
    footer?: { navLinks?: { label?: string; href?: string }[] | null } | null;
  };
  const footerLinks = (full.footer?.navLinks || []).map((l) => ({
    label: String(l.label || ""),
    href: String(l.href || ""),
  }));
  if (!footerLinks.some((l) => l.href === HREF || l.href === `/${SLUG}`)) {
    await payload.updateGlobal({
      slug: "site-settings",
      data: {
        footer: {
          ...(full.footer || {}),
          navLinks: [...footerLinks, { label: "SOLUTIONS LAB", href: HREF }],
        },
      } as never,
      overrideAccess: true,
    });
    console.log("added footer nav:", HREF);
  }

  const pageOk = await waitFor(`/${SLUG}/`, hero);
  const navOnHome = await waitFor("/", LABEL);
  const navOnPage = await waitFor(`/${SLUG}/`, LABEL);

  console.log(pageOk ? "PASS" : "FAIL", "page live", `/${SLUG}/`);
  console.log(navOnHome ? "PASS" : "FAIL", "nav label on home (header)");
  console.log(navOnPage ? "PASS" : "FAIL", "nav label on invent page");

  console.log("\nHow you do this yourself in Admin:");
  console.log(
    "  1. Pages → Create New → title, slug, stack sections → Publish",
  );
  console.log(
    "  2. Site Settings → General → Header → Nav links → Add row (label + /your-slug/)",
  );
  console.log(
    "  3. Optional same list under Footer → Nav links. Mobile menu uses Header links.",
  );
  console.log("\nOpen now:");
  console.log("  ", `${BASE}/${SLUG}/`);
  console.log("  ", `${BASE}/admin/collections/pages/${pageId}`);
  console.log("  ", `${BASE}/admin/globals/site-settings`);

  process.exit(pageOk && navOnHome ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
