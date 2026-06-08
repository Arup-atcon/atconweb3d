import type { Access } from "payload";

/**
 * Read access for draft-enabled collections (Insights, Pages).
 *
 * Logged-in admins see everything (drafts included, so Live Preview can render
 * unpublished work). Anonymous requests via the public REST/GraphQL API are
 * constrained to published documents only — this is what stops drafts leaking
 * off the back of `/api/insights` etc.
 *
 * NOTE: the public site's own fetchers (src/lib/insights.ts, src/lib/pages.ts)
 * use the Local API with `overrideAccess: true`, so they bypass this and filter
 * `_status` explicitly. This guard is the safety net for the exposed API.
 */
export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (user) return true;
  return { _status: { equals: "published" } };
};
