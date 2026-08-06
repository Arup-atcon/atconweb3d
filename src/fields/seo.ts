import type { Field } from "payload";

/**
 * The share-image and indexing controls every page's SEO group carries.
 *
 * Factored out so the six SEO groups (five page globals + the Pages
 * collection) can't drift apart — an editor who learns the SEO tab on one page
 * knows it everywhere, and `readSeoGroup` in `lib/seo.ts` has one shape to read.
 *
 * Deliberately NOT included:
 * - meta keywords — ignored by every major search engine since 2009.
 * - a canonical-URL override — with one page per URL there is nothing to point
 *   at, and a hand-typed canonical is the single easiest way to de-index a page
 *   by accident. The filtered /insights views that genuinely need one set it in
 *   code, where it can't be mistyped.
 */
export const seoSharedFields: Field[] = [
  {
    name: "ogImage",
    type: "upload",
    relationTo: "media",
    label: "Social share image",
    admin: {
      description:
        "Image shown when this page is shared on LinkedIn, X, Slack, or WhatsApp. Recommended 1200×630 (any 1.91:1 image works). Leave empty to use the site-wide default from Site Settings → SEO.",
    },
  },
  {
    name: "noIndex",
    type: "checkbox",
    label: "Hide from search engines",
    defaultValue: false,
    admin: {
      description:
        "Keeps this page out of Google and removes it from sitemap.xml. The page stays live and reachable by anyone with the link — use it for pages that aren't ready to be found, not for anything confidential.",
    },
  },
];
