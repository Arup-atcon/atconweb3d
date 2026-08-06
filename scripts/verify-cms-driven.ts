/**
 * Proves the public site is genuinely CMS-driven, field by field.
 *
 * Three kinds of check, because "the field exists in the admin" and "the field
 * is what a visitor actually sees" are different claims and only the second one
 * matters:
 *
 *   text    write a unique sentinel into a scalar field, fetch the public page
 *           over HTTP, assert the sentinel is in the HTML, restore the original.
 *   array   the same, but into one row of a repeatable field — this is what
 *           catches a page that renders a hardcoded array while the CMS rows sit
 *           there ignored.
 *   image   non-mutating: resolve the filename the CMS has stored for an upload
 *           field and assert that exact file is referenced in the HTML. Proves
 *           the picture comes from Media rather than a bundled asset.
 *
 * Because each fetch happens immediately after the save, a page that would not
 * revalidate for 60s also shows up as a failure — so this doubles as a cache
 * invalidation test.
 *
 * Usage (a dev or prod server must be running on BASE):
 *   npx tsx --env-file=.env.local scripts/verify-cms-driven.ts
 *
 * Every original value is restored in a finally block, so an assertion failure
 * part-way through cannot leave sentinel text on the live site.
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

const BASE = (process.env.VERIFY_BASE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

type GlobalSlug =
  | "home-page"
  | "career-page"
  | "contact-page"
  | "insights-page";

type Check = {
  label: string;
  global: GlobalSlug;
  /** Public path to fetch and search. */
  path: string;
  /** Dotted field path. Numeric segments index into an array, e.g.
   *  "services.cards.0.title". */
  field: string;
  /** "text"/"array" write a sentinel; "image" asserts the stored filename. */
  kind: "text" | "array" | "image";
};

const CHECKS: Check[] = [
  // ── Page copy ────────────────────────────────────────────────────────────
  {
    label: "Home · hero title",
    global: "home-page",
    path: "/",
    field: "hero.title",
    kind: "text",
  },
  {
    label: "Home · hero subtitle",
    global: "home-page",
    path: "/",
    field: "hero.subtitle",
    kind: "text",
  },
  {
    label: "Home · problems heading",
    global: "home-page",
    path: "/",
    field: "problems.heading",
    kind: "text",
  },
  {
    label: "Home · services heading",
    global: "home-page",
    path: "/",
    field: "services.heading",
    kind: "text",
  },
  {
    label: "Home · impact heading",
    global: "home-page",
    path: "/",
    field: "impact.heading",
    kind: "text",
  },
  {
    label: "Career · benefits heading",
    global: "career-page",
    path: "/career/",
    field: "benefitsHeading",
    kind: "text",
  },
  {
    label: "Career · ways heading",
    global: "career-page",
    path: "/career/",
    field: "waysHeading",
    kind: "text",
  },
  {
    label: "Career · traits heading",
    global: "career-page",
    path: "/career/",
    field: "traitsHeading",
    kind: "text",
  },
  {
    label: "Contact · form heading",
    global: "contact-page",
    path: "/contact-us/",
    field: "form.heading",
    kind: "text",
  },
  {
    label: "Insights · hero title",
    global: "insights-page",
    path: "/insights/",
    field: "hero.title",
    kind: "text",
  },

  // ── SEO: renders into <title> / <meta description>, not the body ─────────
  {
    label: "SEO · home title",
    global: "home-page",
    path: "/",
    field: "seo.title",
    kind: "text",
  },
  {
    label: "SEO · home description",
    global: "home-page",
    path: "/",
    field: "seo.description",
    kind: "text",
  },
  {
    label: "SEO · career title",
    global: "career-page",
    path: "/career/",
    field: "seo.title",
    kind: "text",
  },
  {
    label: "SEO · contact title",
    global: "contact-page",
    path: "/contact-us/",
    field: "seo.title",
    kind: "text",
  },
  {
    label: "SEO · insights title",
    global: "insights-page",
    path: "/insights/",
    field: "seo.title",
    kind: "text",
  },

  // ── Repeatable rows: the real test of whether arrays are wired ───────────
  {
    label: "Array · service card 1 title",
    global: "home-page",
    path: "/",
    field: "services.cards.0.title",
    kind: "array",
  },
  {
    label: "Array · service card 3 body",
    global: "home-page",
    path: "/",
    field: "services.cards.2.description",
    kind: "array",
  },
  {
    label: "Array · problem 1 title",
    global: "home-page",
    path: "/",
    field: "problems.items.0.title",
    kind: "array",
  },
  {
    label: "Array · process step 1",
    global: "home-page",
    path: "/",
    field: "process.steps.0.title",
    kind: "array",
  },
  {
    label: "Array · trust card 1 title",
    global: "home-page",
    path: "/",
    field: "trust.cards.0.title",
    kind: "array",
  },
  {
    label: "Array · impact stat 1 caption",
    global: "home-page",
    path: "/",
    field: "impact.stats.0.captionLine1",
    kind: "array",
  },
  {
    label: "Array · career benefit 1",
    global: "career-page",
    path: "/career/",
    field: "benefits.0.text",
    kind: "array",
  },
  {
    label: "Array · career way 1 title",
    global: "career-page",
    path: "/career/",
    field: "wayItems.0.title",
    kind: "array",
  },
  {
    label: "Array · career value 1 title",
    global: "career-page",
    path: "/career/",
    field: "valueItems.0.title",
    kind: "array",
  },
  {
    label: "Array · career trait 1 title",
    global: "career-page",
    path: "/career/",
    field: "traitCards.0.title",
    kind: "array",
  },
  {
    label: "Array · career audience 1",
    global: "career-page",
    path: "/career/",
    field: "audienceCards.0.title",
    kind: "array",
  },

  // ── Images: do the pictures come from Media? ─────────────────────────────
  {
    label: "Image · trusted-by logo 1",
    global: "home-page",
    path: "/",
    field: "trustedBy.logos.0.image",
    kind: "image",
  },
  {
    label: "Image · career trait 1",
    global: "career-page",
    path: "/career/",
    field: "traitCards.0.image",
    kind: "image",
  },
  {
    label: "Image · career value 1",
    global: "career-page",
    path: "/career/",
    field: "valueItems.0.image",
    kind: "image",
  },
];

/** Reads a dotted path, treating numeric segments as array indices. */
const getAt = (obj: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    if (Array.isArray(acc)) return acc[Number(key)];
    if (typeof acc === "object") return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);

/** Writes a dotted path in place. Assumes every parent already exists, which
 *  holds because we only ever poke fields we just read a value from. */
const setAt = (obj: unknown, path: string, value: unknown): void => {
  const keys = path.split(".");
  let cur: any = obj;
  for (const key of keys.slice(0, -1)) {
    cur = Array.isArray(cur) ? cur[Number(key)] : cur[key];
  }
  const last = keys[keys.length - 1]!;
  if (Array.isArray(cur)) cur[Number(last)] = value;
  else cur[last] = value;
};

(async () => {
  const payload = await getPayload({ config });
  const results: { label: string; ok: boolean; note: string }[] = [];

  for (const check of CHECKS) {
    let original: unknown;
    let touched = false;
    const topKey = check.field.split(".")[0]!;

    try {
      // depth 1 so upload fields arrive as objects carrying `filename`.
      const doc = (await payload.findGlobal({
        slug: check.global as never,
        depth: 1,
        overrideAccess: true,
      })) as Record<string, unknown>;

      const current = getAt(doc, check.field);

      if (current === undefined || current === null || current === "") {
        results.push({
          label: check.label,
          ok: false,
          note: "empty in the CMS — the page can only be showing a fallback",
        });
        continue;
      }

      // Images: assert the stored file is the one the page references. No write.
      if (check.kind === "image") {
        const filename = (current as Record<string, unknown>).filename;
        if (typeof filename !== "string" || !filename) {
          results.push({
            label: check.label,
            ok: false,
            note: "upload field has no filename",
          });
          continue;
        }
        const html = await (
          await fetch(`${BASE}${check.path}`, { cache: "no-store" })
        ).text();
        const found = html.includes(filename);
        results.push({
          label: check.label,
          ok: found,
          note: found
            ? `page references ${filename}`
            : `page does NOT reference ${filename} — likely a bundled asset`,
        });
        continue;
      }

      // Text and array rows: sentinel round-trip.
      const sentinel = `ZZSENTINEL-${check.field.replace(/[.]/g, "-")}`;
      original = current;

      // Arrays and groups must be sent whole — Payload merges at the top level,
      // so a partial array would replace the rest of the rows.
      const draft = structuredClone(doc);
      setAt(draft, check.field, sentinel);
      touched = true;
      await payload.updateGlobal({
        slug: check.global as never,
        data: { [topKey]: draft[topKey] } as never,
        overrideAccess: true,
      });

      const res = await fetch(`${BASE}${check.path}`, { cache: "no-store" });
      const html = await res.text();
      const found = html.includes(sentinel);
      results.push({
        label: check.label,
        ok: found,
        note: found
          ? `rendered (HTTP ${res.status})`
          : `NOT rendered — hardcoded fallback or stale cache (HTTP ${res.status})`,
      });
    } catch (err) {
      results.push({
        label: check.label,
        ok: false,
        note: `error: ${(err as Error).message.slice(0, 88)}`,
      });
    } finally {
      if (touched) {
        try {
          const doc = (await payload.findGlobal({
            slug: check.global as never,
            depth: 0,
            overrideAccess: true,
          })) as Record<string, unknown>;
          const draft = structuredClone(doc);
          setAt(draft, check.field, original);
          await payload.updateGlobal({
            slug: check.global as never,
            data: { [topKey]: draft[topKey] } as never,
            overrideAccess: true,
          });
        } catch (e) {
          console.error(
            `!! FAILED TO RESTORE ${check.global}.${check.field}: ${(e as Error).message}`,
          );
        }
      }
    }
  }

  const pass = results.filter((r) => r.ok).length;
  console.log(`\nCMS-driven verification — ${pass}/${results.length} passed\n`);
  for (const r of results) {
    console.log(`  ${r.ok ? "PASS" : "FAIL"}  ${r.label.padEnd(30)} ${r.note}`);
  }
  console.log("");
  process.exit(pass === results.length ? 0 : 1);
})();
