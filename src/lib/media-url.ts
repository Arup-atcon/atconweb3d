/**
 * Resolving a Payload upload field to a URL — kept in its own module because it
 * is pure.
 *
 * `lib/cms.ts` re-exports this, so `import { mediaUrl } from "@/lib/cms"` keeps
 * working everywhere. The split exists so `lib/seo.ts` can read upload fields
 * without importing the CMS data layer, which pulls in `@payload-config` and
 * with it the entire Payload runtime — that made the SEO helpers impossible to
 * unit test and dragged the config into any bundle that touched a canonical URL.
 */

/**
 * Resolve an upload field (a populated Media relation, or a bare ID when the
 * query used `depth: 0`) to its URL, else the fallback.
 */
export function mediaUrl(m: unknown, fallback = ""): string {
  if (
    m &&
    typeof m === "object" &&
    "url" in m &&
    typeof (m as { url?: unknown }).url === "string"
  ) {
    return ((m as { url: string }).url || fallback) as string;
  }
  return fallback;
}
