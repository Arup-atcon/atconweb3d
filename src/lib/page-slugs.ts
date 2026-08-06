/**
 * URLs already owned by dedicated site routes (not free for Custom Pages).
 * Keep in sync with app/(site) static segments.
 */
export const RESERVED_PAGE_SLUGS = new Set([
  "admin",
  "api",
  "career",
  "careers",
  "contact",
  "contact-us",
  "insights",
  "media",
  "privacy",
  "privacy-policy",
  "stats",
  "next",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

/** Normalise a free-typed title or path into a URL slug. */
export function slugifyPagePath(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isReservedPageSlug(slug: string): boolean {
  const s = slugifyPagePath(slug);
  if (!s) return true;
  if (RESERVED_PAGE_SLUGS.has(s)) return true;
  // Block multi-segment paths that start with a reserved first part.
  const first = s.split("/")[0] ?? s;
  return RESERVED_PAGE_SLUGS.has(first);
}
