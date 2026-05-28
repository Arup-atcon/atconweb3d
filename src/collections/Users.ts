import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    components: {
      views: { list: { Component: "/views/lists/UsersList.tsx#default" } },
    },
  },
  auth: true,
  fields: [],
};
