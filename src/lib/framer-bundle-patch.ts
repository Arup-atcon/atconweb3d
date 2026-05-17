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
      "cache-control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

export function notFoundResponse(): Response {
  return new Response("// bundle not found", {
    status: 500,
    headers: { "content-type": "text/plain" },
  });
}
