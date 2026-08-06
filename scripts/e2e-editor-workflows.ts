/**
 * Live editor workflows — create/edit/delete like an admin would, then assert
 * the public site updates. Always cleans up.
 *
 *   npx tsx --env-file=.env.local scripts/e2e-editor-workflows.ts
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

const BASE = (
  process.env.VERIFY_BASE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://127.0.0.1:3000"
).replace(/\/$/, "");

const stamp = Date.now();
const results: { ok: boolean; name: string; detail: string }[] = [];

function log(ok: boolean, name: string, detail = "") {
  results.push({ ok, name, detail });
  console.log(ok ? "PASS" : "FAIL", name, detail);
}

async function pageHas(path: string, needle: string): Promise<boolean> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (!res.ok) return false;
  const html = await res.text();
  return html.includes(needle);
}

async function waitFor(
  path: string,
  needle: string,
  tries = 8,
  ms = 400,
): Promise<boolean> {
  for (let i = 0; i < tries; i++) {
    if (await pageHas(path, needle)) return true;
    await new Promise((r) => setTimeout(r, ms));
  }
  return false;
}

async function waitGone(
  path: string,
  needle: string,
  tries = 8,
  ms = 400,
): Promise<boolean> {
  for (let i = 0; i < tries; i++) {
    if (!(await pageHas(path, needle))) return true;
    await new Promise((r) => setTimeout(r, ms));
  }
  return false;
}

(async () => {
  console.log(`\nEditor workflow smoke → ${BASE}\n`);
  const payload = await getPayload({ config });

  /* ── 1. Multiple jobs: add, appear, edit, delete ───────────────────────── */
  const jobTitles = [
    `Smoke Role Alpha ${stamp}`,
    `Smoke Role Beta ${stamp}`,
    `Smoke Role Gamma ${stamp}`,
  ];
  const createdJobIds: (string | number)[] = [];

  try {
    for (const title of jobTitles) {
      const doc = await payload.create({
        collection: "jobs",
        data: {
          title,
          experience: "3-5 years",
          department: "Engineering",
          location: "Remote",
          body: "Automated smoke job — safe to delete.",
          _status: "published",
        },
        overrideAccess: true,
        draft: false,
      });
      createdJobIds.push(doc.id);
    }
    log(
      createdJobIds.length === 3,
      "Jobs · create 3 published roles",
      `ids=${createdJobIds.join(",")}`,
    );

    for (const title of jobTitles) {
      const ok = await waitFor("/career/", title);
      log(
        ok,
        `Jobs · "${title.slice(0, 28)}…" on /career/`,
        ok ? "visible" : "NOT on page",
      );
    }

    // Edit first job title
    const edited = `Smoke Role Alpha EDITED ${stamp}`;
    await payload.update({
      collection: "jobs",
      id: createdJobIds[0]!,
      data: { title: edited, _status: "published" },
      overrideAccess: true,
    });
    const editOk = await waitFor("/career/", edited);
    log(
      editOk,
      "Jobs · edit title appears on /career/",
      editOk ? "visible" : "stale/missing",
    );
  } catch (e) {
    log(false, "Jobs · create/edit flow", (e as Error).message.slice(0, 120));
  }

  /* ── 2. Contact form labels editable ───────────────────────────────────── */
  let contactFormBackup: Record<string, unknown> | null = null;
  try {
    const contact = (await payload.findGlobal({
      slug: "contact-page",
      depth: 0,
      overrideAccess: true,
    })) as { form?: Record<string, unknown>; _status?: string };

    contactFormBackup = { ...(contact.form || {}) };
    const formHeading = `Smoke Form Heading ${stamp}`;
    const submitLabel = `Smoke Submit ${stamp}`;
    const nameLabel = `Smoke Name Label ${stamp}`;

    await payload.updateGlobal({
      slug: "contact-page",
      data: {
        form: {
          ...contact.form,
          heading: formHeading,
          submitLabel,
          nameLabel,
        },
        _status: "published",
      } as never,
      overrideAccess: true,
      draft: false,
    });

    log(
      await waitFor("/contact-us/", formHeading),
      "Contact form · heading editable → public",
    );
    log(
      await waitFor("/contact-us/", submitLabel),
      "Contact form · submit label editable → public",
    );
    log(
      await waitFor("/contact-us/", nameLabel),
      "Contact form · name label editable → public",
    );
  } catch (e) {
    log(
      false,
      "Contact form · edit labels",
      (e as Error).message.slice(0, 120),
    );
  } finally {
    if (contactFormBackup) {
      try {
        await payload.updateGlobal({
          slug: "contact-page",
          data: {
            form: contactFormBackup,
            _status: "published",
          } as never,
          overrideAccess: true,
          draft: false,
        });
        log(true, "Contact form · restore original labels", "ok");
      } catch (e) {
        log(false, "Contact form · restore", (e as Error).message.slice(0, 80));
      }
    }
  }

  /* ── 3. Home: add a new section row (problem item) ─────────────────────── */
  let problemsBackup: unknown = null;
  try {
    const home = (await payload.findGlobal({
      slug: "home-page",
      depth: 0,
      overrideAccess: true,
    })) as {
      problems?: {
        items?: Array<Record<string, unknown>>;
        [k: string]: unknown;
      };
    };

    problemsBackup = structuredClone(home.problems);
    const items = [...(home.problems?.items || [])];
    const newTitle = `Smoke Problem Section ${stamp}`;
    items.push({
      title: newTitle,
      illustration: "tools",
    });

    await payload.updateGlobal({
      slug: "home-page",
      data: {
        problems: {
          ...home.problems,
          items,
        },
        _status: "published",
      } as never,
      overrideAccess: true,
      draft: false,
    });

    log(
      await waitFor("/", newTitle),
      "Home · add problem array row → public",
      newTitle,
    );
  } catch (e) {
    log(false, "Home · add section row", (e as Error).message.slice(0, 120));
  } finally {
    if (problemsBackup) {
      try {
        await payload.updateGlobal({
          slug: "home-page",
          data: {
            problems: problemsBackup,
            _status: "published",
          } as never,
          overrideAccess: true,
          draft: false,
        });
        const gone = await waitGone("/", `Smoke Problem Section ${stamp}`);
        log(
          gone,
          "Home · remove smoke problem row",
          gone ? "restored" : "still on page",
        );
      } catch (e) {
        log(
          false,
          "Home · restore problems",
          (e as Error).message.slice(0, 80),
        );
      }
    }
  }

  /* ── 4. Career: add benefit line ───────────────────────────────────────── */
  let benefitsBackup: unknown = null;
  try {
    const career = (await payload.findGlobal({
      slug: "career-page",
      depth: 0,
      overrideAccess: true,
    })) as { benefits?: Array<Record<string, unknown>> };

    benefitsBackup = structuredClone(career.benefits);
    const text = `Smoke Career Benefit ${stamp}`;
    const next = [...(career.benefits || []), { text }];

    await payload.updateGlobal({
      slug: "career-page",
      data: {
        benefits: next,
        _status: "published",
      } as never,
      overrideAccess: true,
      draft: false,
    });

    log(
      await waitFor("/career/", text),
      "Career · add benefits array row → public",
      text,
    );
  } catch (e) {
    log(false, "Career · add benefit", (e as Error).message.slice(0, 120));
  } finally {
    if (benefitsBackup) {
      try {
        await payload.updateGlobal({
          slug: "career-page",
          data: {
            benefits: benefitsBackup,
            _status: "published",
          } as never,
          overrideAccess: true,
          draft: false,
        });
        log(true, "Career · restore benefits", "ok");
      } catch (e) {
        log(
          false,
          "Career · restore benefits",
          (e as Error).message.slice(0, 80),
        );
      }
    }
  }

  /* ── 5. Invent page + stack sections ───────────────────────────────────── */
  let pageId: string | number | null = null;
  const slug = `smoke-cms-${stamp}`;
  try {
    const heroTitle = `Smoke Custom Page ${stamp}`;
    const page = await payload.create({
      collection: "pages",
      data: {
        title: heroTitle,
        slug,
        layout: [
          {
            blockType: "hero",
            title: heroTitle,
            subtitle: "Automated invent-page smoke section.",
          },
          {
            blockType: "ctaSection",
            heading: `Smoke CTA ${stamp}`,
            buttonLabel: "Contact",
            buttonHref: "/contact-us/",
          },
        ],
        _status: "published",
      } as never,
      overrideAccess: true,
      draft: false,
    });
    pageId = page.id;

    const path = `/${slug}/`;
    log(Boolean(pageId), "Pages · invent new URL", `/${slug}/ id=${pageId}`);
    log(
      await waitFor(path, heroTitle),
      "Pages · hero section on public URL",
      path,
    );
    log(
      await waitFor(path, `Smoke CTA ${stamp}`),
      "Pages · second section (CTA) on public URL",
      path,
    );

    // Add another section via update
    const current = await payload.findByID({
      collection: "pages",
      id: pageId!,
      depth: 0,
      overrideAccess: true,
    });
    const layout = [...((current as { layout?: unknown[] }).layout || [])];
    layout.push({
      blockType: "statsRow",
      stats: [{ value: "99", captionLine1: `Smoke Stat ${stamp}` }],
    });
    await payload.update({
      collection: "pages",
      id: pageId!,
      data: { layout, _status: "published" } as never,
      overrideAccess: true,
    });
    log(
      await waitFor(path, `Smoke Stat ${stamp}`),
      "Pages · add section after publish → public",
    );
  } catch (e) {
    log(
      false,
      "Pages · invent multi-section page",
      (e as Error).message.slice(0, 160),
    );
  } finally {
    if (pageId != null) {
      try {
        await payload.delete({
          collection: "pages",
          id: pageId,
          overrideAccess: true,
        });
        const gone = await waitGone(`/${slug}/`, `Smoke Custom Page ${stamp}`);
        // 404 after delete is also success
        const res = await fetch(`${BASE}/${slug}/`, { cache: "no-store" });
        log(
          res.status === 404 || gone,
          "Pages · delete invent page",
          `status=${res.status}`,
        );
      } catch (e) {
        log(
          false,
          "Pages · delete invent page",
          (e as Error).message.slice(0, 80),
        );
      }
    }
  }

  /* ── 6. Cleanup jobs ───────────────────────────────────────────────────── */
  try {
    for (const id of createdJobIds) {
      await payload.delete({
        collection: "jobs",
        id,
        overrideAccess: true,
      });
    }
    const remaining = await pageHas("/career/", `Smoke Role Gamma ${stamp}`);
    log(
      !remaining,
      "Jobs · delete smoke roles",
      remaining ? "still visible" : "cleaned",
    );
  } catch (e) {
    log(false, "Jobs · cleanup", (e as Error).message.slice(0, 80));
  }

  /* ── 7. Site settings footer (shared chrome) ───────────────────────────── */
  let footerBackup: unknown = null;
  try {
    const ss = (await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
      overrideAccess: true,
    })) as { footer?: Record<string, unknown> };
    footerBackup = structuredClone(ss.footer);
    const marker = `Smoke Footer CTA ${stamp}`;
    await payload.updateGlobal({
      slug: "site-settings",
      data: {
        footer: {
          ...ss.footer,
          ctaButton: marker,
        },
      } as never,
      overrideAccess: true,
    });
    log(await waitFor("/", marker), "Site settings · footer CTA → home");
    log(
      await waitFor("/contact-us/", marker),
      "Site settings · footer CTA → contact",
    );
  } catch (e) {
    log(
      false,
      "Site settings · footer edit",
      (e as Error).message.slice(0, 120),
    );
  } finally {
    if (footerBackup) {
      try {
        await payload.updateGlobal({
          slug: "site-settings",
          data: { footer: footerBackup } as never,
          overrideAccess: true,
        });
        log(true, "Site settings · restore footer", "ok");
      } catch (e) {
        log(
          false,
          "Site settings · restore footer",
          (e as Error).message.slice(0, 80),
        );
      }
    }
  }

  const pass = results.filter((r) => r.ok).length;
  const fail = results.length - pass;
  console.log("\n==== EDITOR WORKFLOWS SUMMARY ====");
  console.log({ pass, fail, base: BASE, stamp });
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
