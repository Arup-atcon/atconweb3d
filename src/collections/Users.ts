import type { CollectionConfig } from "payload";
import { JWTAuthentication } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    components: {
      views: { list: { Component: "/views/lists/UsersList.tsx#default" } },
    },
  },
  auth: {
    // Microsoft Entra ID is the ONLY login path. The email/password (local)
    // strategy is fully disabled — `enableFields` keeps the `email` field on
    // the collection (and in the DB/types) so we can still match pre-approved
    // users by email when they sign in via Entra.
    disableLocalStrategy: { enableFields: true },
    // Self-contained JWT — no server-side session record to look up. The token
    // minted by /api/auth/entra/callback carries everything the strategy needs.
    useSessions: false,
    // Re-attach Payload's built-in JWT cookie verification (disableLocalStrategy
    // strips it). This reads the `payload-token` cookie our callback sets, so
    // `me` / logout / access control all keep working natively.
    strategies: [{ name: "entra", authenticate: JWTAuthentication }],
    cookies: {
      sameSite: "Lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
  fields: [],
};
