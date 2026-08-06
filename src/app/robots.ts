import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * robots.txt for the public site.
 *
 * The previous version allowed everything, which let crawlers wander into the
 * Payload admin, the REST/GraphQL API, the draft-preview entrypoint, and the
 * analytics dashboard. None of those should ever appear in a search result:
 * `/admin` and `/stats` are login-gated (so they'd index as a login screen),
 * `/api` returns JSON, and `/next/preview` mints a draft-mode cookie.
 *
 * `/_next/` is deliberately NOT blocked — Google needs the CSS and JS bundles
 * to render the page it's indexing, and blocking them makes every page look
 * unstyled to the crawler.
 *
 * AI crawlers are also left allowed: for a consultancy, being quotable in an
 * AI answer is a channel, not a leak. Block them here (add per-user-agent rules
 * for GPTBot, CCBot, ClaudeBot, PerplexityBot) if that call changes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin", // Payload admin panel (login-gated)
          "/api/", // REST + GraphQL + form endpoints
          "/next/preview", // draft-mode entrypoint
          "/stats", // analytics dashboard (login-gated)
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

/* Note on the ?category= filter views: they are handled with `noindex` plus a
   canonical back to /insights/ (see insights/page.tsx), NOT a Disallow here.
   Blocking them in robots.txt would stop Google from ever reading those tags,
   and a blocked URL can still be indexed from an inbound link — so the two
   approaches are mutually exclusive, and only the meta-tag one actually
   removes the duplicates from the index. */
