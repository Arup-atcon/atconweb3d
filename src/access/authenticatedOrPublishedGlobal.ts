import type { Access } from "payload";

/**
 * Read access for draft-enabled **globals** (home-page, career-page, …).
 *
 * Unlike collections, returning a where-query from access breaks Payload 3.x
 * global REST reads (empty body / 500). For globals, draft=false (the public
 * default) already resolves the published version; we only need to deny
 * unauthenticated `?draft=true` probes.
 *
 * Collections keep using `authenticatedOrPublished` (where `_status`).
 */
export const authenticatedOrPublishedGlobal: Access = ({ req }) => {
  if (req.user) return true;
  const draft =
    // REST / query
    (req as { query?: { draft?: string | boolean } }).query?.draft === "true" ||
    (req as { query?: { draft?: string | boolean } }).query?.draft === true ||
    // data shape in some handlers
    (req as { data?: { draft?: boolean } }).data?.draft === true;
  if (draft) return false;
  return true;
};
