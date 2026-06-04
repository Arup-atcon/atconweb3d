/**
 * Pure helpers for the Live Preview flow — shared by the collection
 * `admin.livePreview.url` builders and the `/next/preview` route. Kept free of
 * Payload/Next imports so it's fully unit-testable (see preview.test.ts).
 */

/** Collections that expose Live Preview. */
export const PREVIEWABLE = ["insights", "pages"] as const;
export type PreviewCollection = (typeof PREVIEWABLE)[number];

/** The public, browser-facing path a given document renders at. */
export function publicPathFor(collection: PreviewCollection, slug: string): string {
  if (collection === "insights") return slug ? `/insights/${slug}` : "/insights";
  return slug ? `/${slug}` : "/";
}

/**
 * URL the admin iframe loads: the draft-enabling preview route with the target
 * collection and (encoded) public path. `serverUrl` may be empty for a
 * relative URL.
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

/** A path is a safe internal redirect target: single leading slash, no protocol. */
function isSafeInternalPath(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//");
}

/**
 * Validate the query params handed to `/next/preview`. Returns the trusted
 * `{ collection, path }` or null. Guards against open redirects (the `path` is
 * later passed to `redirect()`) and unknown collections.
 */
export function parsePreviewParams(
  searchParams: URLSearchParams,
): { collection: PreviewCollection; path: string } | null {
  const collection = searchParams.get("collection");
  const path = searchParams.get("path");
  if (!collection || !PREVIEWABLE.includes(collection as PreviewCollection)) return null;
  if (!path || !isSafeInternalPath(path)) return null;
  return { collection: collection as PreviewCollection, path };
}
