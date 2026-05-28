import type { CollectionConfig } from "payload";

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "published"],
    description: "Editable legal/info pages (privacy-policy, etc.). Static HTML still ships from public/; this is for future migration.",
    group: "Marketing",
    components: {
      views: { list: { Component: "/views/lists/PagesList.tsx#default" } },
    },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    { name: "title", type: "text", required: true },
    { name: "body", type: "richText" },
    {
      name: "seo",
      type: "group",
      fields: [
        { name: "metaTitle", type: "text" },
        { name: "metaDescription", type: "textarea" },
      ],
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: false,
    },
  ],
};
