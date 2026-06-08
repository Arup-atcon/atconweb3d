import fs from "node:fs/promises";
import path from "node:path";
import { getPayloadSafe } from "@/lib/payload-safe";

const BUNDLES_DIR = "public/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv";

export function bundlePath(filename: string): string {
  return path.join(process.cwd(), BUNDLES_DIR, filename);
}

// Escape user-supplied text for embedding inside a JS template literal.
// Three sequences are unsafe: `\`, `` ` ``, and `${`.
export function escapeForTemplateLiteral(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$\{/g, "\\${");
}

export function trimOrNull(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export type SubstitutionSpec = {
  // Friendly key for logging
  key: string;
  // Original template-literal value to find in the bundle
  original: string;
  // CMS value to substitute in (null/empty = skip)
  newValue: string | null;
};

export function applySubstitutions(
  bundle: string,
  specs: SubstitutionSpec[],
  bundleName: string,
): string {
  let out = bundle;
  for (const spec of specs) {
    if (!spec.newValue || spec.newValue === spec.original) continue;
    if (!out.includes(spec.original)) {
      console.warn(
        `[framer-bundle/${bundleName}] original "${spec.key}" (${spec.original.slice(0, 40)}...) not found; skipping`,
      );
      continue;
    }
    out = out.split(spec.original).join(escapeForTemplateLiteral(spec.newValue));
  }
  return out;
}

export async function readBundle(filename: string): Promise<string | null> {
  try {
    return await fs.readFile(bundlePath(filename), "utf8");
  } catch (err) {
    console.error(`[framer-bundle] read failed for ${filename}`, err);
    return null;
  }
}

// In-process memo of patched bundles, keyed by route. Invalidated whenever the
// site-settings global's `updatedAt` changes, so a CMS save is reflected on the
// very next request — while unchanged settings reuse the already-patched output
// instead of re-reading + re-substituting the (up to ~1.3 MB) bundle on every
// request. The cache is per-process and cleared on each deploy/restart, so a
// re-published Framer bundle is always read fresh.
const bundleMemo = new Map<string, { version: string; output: string }>();

export async function renderBundle(
  routeKey: string,
  filename: string,
  settings: Record<string, unknown> | null,
  buildSpecs: () => SubstitutionSpec[],
): Promise<string | null> {
  const updatedAt = settings?.updatedAt;
  const version = typeof updatedAt === "string" ? updatedAt : null;
  const cached = bundleMemo.get(routeKey);
  // Serve from memo when it's fresh (version matches). Also serve the last
  // known-good output when settings failed to load (version === null) so a
  // transient DB hiccup never reverts the live site to the unpatched originals.
  if (cached && (version === null || cached.version === version)) {
    return cached.output;
  }
  const bundle = await readBundle(filename);
  if (bundle === null) return null;
  const output = applySubstitutions(bundle, buildSpecs(), routeKey);
  // Only memoize when there's a version to invalidate against; otherwise leave
  // the cache untouched and re-patch next time (correctness over caching).
  if (version !== null) bundleMemo.set(routeKey, { version, output });
  return output;
}

export async function loadSiteSettingsRaw(): Promise<Record<string, unknown> | null> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return null;
    return (await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
    })) as unknown as Record<string, unknown>;
  } catch (err) {
    console.error("[framer-bundle] site-settings read failed", err);
    return null;
  }
}

export function jsResponse(body: string): Response {
  return new Response(body, {
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      // Edits must surface immediately: no shared cache may hold a stale copy.
      // The handler is now dynamic + memoized, so serving fresh is cheap.
      "cache-control":
        "public, max-age=0, s-maxage=0, stale-while-revalidate=30",
    },
  });
}

export function notFoundResponse(): Response {
  return new Response("// bundle not found", {
    status: 500,
    headers: { "content-type": "text/plain" },
  });
}
