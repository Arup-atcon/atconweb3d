import type { CollectionConfig } from "payload";

export const Insights: CollectionConfig = {
  slug: "insights",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "date", "published"],
    group: "Marketing",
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
      admin: {
        description: "URL slug, e.g. 'specialized-medical-ai' (used in /insights/<slug>)",
      },
    },
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "date",
      type: "date",
      required: true,
      admin: {
        date: { pickerAppearance: "dayOnly", displayFormat: "MMM d, yyyy" },
      },
    },
    {
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "Cybersecurity", value: "cybersecurity" },
        { label: "Finance", value: "finance" },
        { label: "Healthcare", value: "healthcare" },
        { label: "Strategy", value: "strategy" },
        { label: "eCommerce", value: "ecommerce" },
        { label: "Engineering", value: "engineering" },
      ],
    },
    {
      name: "tags",
      type: "array",
      labels: { singular: "Tag", plural: "Tags" },
      fields: [{ name: "label", type: "text", required: true }],
      admin: {
        description: 'Small chips shown on the card (e.g. "AI").',
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      required: false,
    },
    {
      name: "excerpt",
      type: "textarea",
      admin: {
        description: "Short summary for cards and SEO.",
      },
    },
    {
      name: "body",
      type: "richText",
    },
    {
      name: "readTime",
      type: "number",
      admin: { description: "Minutes" },
    },
    {
      name: "authorName",
      type: "text",
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: false,
      index: true,
    },
  ],
};
