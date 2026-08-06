import type { Access } from "payload";

/**
 * Role-based access helpers (see docs/CMS-SPEC.md "Users & access").
 *
 * Users carry a `role` of admin | editor | viewer (synced from Entra App
 * Roles on every login — see src/collections/Users.ts). These guards read
 * `req.user.role` straight off the JWT (`saveToJWT: true`), so no DB
 * round-trip is needed.
 */

/** Admins only — user management, role changes. */
export const isAdmin: Access = ({ req: { user } }) => user?.role === "admin";

/** Editors and admins — write access to editorial content. Viewers are read-only. */
export const isEditor: Access = ({ req: { user } }) =>
  user?.role === "admin" || user?.role === "editor";

/** Any logged-in user, regardless of role. */
export const authenticated: Access = ({ req: { user } }) => Boolean(user);

/** Public reads published only; authenticated users see drafts too.
 *  Implementation lives in `./authenticatedOrPublished` (kept as a separate
 *  module so collection configs can import one file without circular noise). */
export { authenticatedOrPublished } from "./authenticatedOrPublished";
