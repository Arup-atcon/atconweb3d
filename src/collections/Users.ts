import type { CollectionConfig } from "payload";
import { JWTAuthentication } from "payload";
import { authenticated, isAdmin } from "../access/roles";

/**
 * Email/password login is a LOCAL-DEVELOPMENT convenience only when the
 * developer opts in with ALLOW_DEV_PASSWORD_LOGIN=true.
 *
 * Production (and any deploy without that flag) uses Microsoft Entra ID only.
 */
export const ALLOW_PASSWORD_LOGIN =
  process.env.NODE_ENV !== "production" &&
  process.env.ALLOW_DEV_PASSWORD_LOGIN === "true";

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    group: "Operations",
    useAsTitle: "email",
    components: {
      views: { list: { Component: "/views/lists/UsersList.tsx#default" } },
    },
  },
  access: {
    read: authenticated,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  auth: {
    // Microsoft Entra ID is the ONLY login path unless ALLOW_DEV_PASSWORD_LOGIN
    // is explicitly true in a non-production environment. Deployed builds run
    // with NODE_ENV=production, so password login cannot reach a real host.
    ...(ALLOW_PASSWORD_LOGIN
      ? {}
      : { disableLocalStrategy: { enableFields: true as const } }),
    useSessions: false,
    strategies: [{ name: "entra", authenticate: JWTAuthentication }],
    cookies: {
      sameSite: "Lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
  fields: [
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "viewer",
      access: {
        update: ({ req: { user } }) => user?.role === "admin",
      },
      saveToJWT: true,
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
        { label: "Viewer", value: "viewer" },
      ],
      admin: {
        description:
          "Synced from the user's Entra App Role (CMS.Admin/Editor/Viewer) on every login — Entra is the source of truth. Admins manage users, editors write content, viewers are read-only.",
      },
    },
  ],
};
