/**
 * Pure helpers for the Live Preview flow — shared by the collection
 * `admin.livePreview.url` builders and the `/next/preview` route. Kept free of
 * Payload/Next imports so it's fully unit-testable (see preview.test.ts).
 */

/** Collections that expose Live Preview. */
export const PREVIEWABLE = ["insights", "pages"] as const;
export type PreviewCollection = (typeof PREVIEWABLE)[number];

/** Page globals that expose Live Preview, mapped to the path they render at. */
export const PREVIEWABLE_GLOBALS = {
  "home-page": "/",
  "career-page": "/career",
  "contact-page": "/contact-us",
  "insights-page": "/insights",
  "privacy-policy": "/privacy-policy",
} as const;
export type PreviewGlobal = keyof typeof PREVIEWABLE_GLOBALS;

/** The public, browser-facing path a given document renders at. */
export function publicPathFor(
  collection: PreviewCollection,
  slug: string,
): string {
  if (collection === "insights")
    return slug ? `/insights/${slug}` : "/insights";
  return slug ? `/${slug}` : "/";
}

/** Admin iframe URL for a page global's live preview.
 *
 * Prefer a **relative** URL (`serverUrl === ""`) so the iframe always loads
 * on the same host as the admin (cookies + no localhost vs 127.0.0.1 mismatch).
 * Absolute URLs break live preview when NEXT_PUBLIC_SERVER_URL points at a
 * host the browser can't reach (or a different registrable domain than admin).
 */
export function buildGlobalPreviewUrl(
  serverUrl: string,
  global: PreviewGlobal,
): string {
  const base = serverUrl.replace(/\/$/, "");
  const path = PREVIEWABLE_GLOBALS[global];
  return `${base}/next/preview?global=${global}&path=${encodeURIComponent(path)}`;
}

/**
 * Build the live-preview iframe URL from the *admin request* Host header so the
 * iframe always matches the hostname the editor is actually on
 * (127.0.0.1 vs localhost mismatches permanently blank the pane).
 */
export function buildGlobalPreviewUrlFromReq(
  req: unknown,
  global: PreviewGlobal,
): string {
  try {
    const headers = (req as { headers?: Headers } | null | undefined)?.headers;
    const get =
      headers && typeof (headers as Headers).get === "function"
        ? (k: string) => (headers as Headers).get(k)
        : undefined;
    const host = get?.("x-forwarded-host") || get?.("host");
    if (host) {
      const proto = get?.("x-forwarded-proto") || "http";
      return buildGlobalPreviewUrl(`${proto}://${host}`, global);
    }
  } catch {
    /* fall through */
  }
  // Same-origin relative — works when host cannot be read
  return buildGlobalPreviewUrl("", global);
}

/**
 * URL the admin iframe loads: the draft-enabling preview route with the target
 * collection and (encoded) public path. Prefer `serverUrl: ""` for same-origin.
 */
export function buildPreviewUrl(
  serverUrl: string,
  collection: PreviewCollection,
  slug: string,
): string {
  const base = serverUrl.replace(/\/$/, "");
  const path = publicPathFor(collection, slug);
  return `${base}/next/preview?collection=${collection}&path=${encodeURIComponent(path)}`;
}

export function buildPreviewUrlFromReq(
  req: unknown,
  collection: PreviewCollection,
  slug: string,
): string {
  try {
    const headers = (req as { headers?: Headers } | null | undefined)?.headers;
    const get =
      headers && typeof (headers as Headers).get === "function"
        ? (k: string) => (headers as Headers).get(k)
        : undefined;
    const host = get?.("x-forwarded-host") || get?.("host");
    if (host) {
      const proto = get?.("x-forwarded-proto") || "http";
      return buildPreviewUrl(`${proto}://${host}`, collection, slug);
    }
  } catch {
    /* fall through */
  }
  return buildPreviewUrl("", collection, slug);
}

/** Shared default for admin livePreview / preview: always same host as the CMS. */
export const PREVIEW_SERVER_URL = "";

/** A path is a safe internal redirect target: single leading slash, no protocol. */
function isSafeInternalPath(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//");
}

/**
 * Validate the query params handed to `/next/preview`. Returns the trusted
 * `{ collection, path }` or null. Guards against open redirects (the `path` is
 * later passed to `redirect()`) and unknown collections.
 */
export function parsePreviewParams(searchParams: URLSearchParams): {
  collection?: PreviewCollection;
  global?: PreviewGlobal;
  path: string;
} | null {
  const collection = searchParams.get("collection");
  const global = searchParams.get("global");
  const path = searchParams.get("path");
  if (!path || !isSafeInternalPath(path)) return null;
  if (collection && PREVIEWABLE.includes(collection as PreviewCollection)) {
    return { collection: collection as PreviewCollection, path };
  }
  if (global && global in PREVIEWABLE_GLOBALS) {
    return { global: global as PreviewGlobal, path };
  }
  return null;
}
