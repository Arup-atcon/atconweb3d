import type { CollectionConfig } from "payload";

export const SolutionInquiries: CollectionConfig = {
  slug: "solution-inquiries",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "company", "challenge", "timeline", "budget", "status", "createdAt"],
    description: "Multi-step solution wizard submissions from the home page.",
    group: "Submissions",
    components: {
      views: { list: { Component: "/views/lists/SolutionInquiriesList.tsx#default" } },
    },
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "company", type: "text", required: true },
    { name: "challenge", type: "text" },
    { name: "timeline", type: "text" },
    { name: "teamSize", type: "text" },
    { name: "budget", type: "text" },
    {
      name: "recommendation",
      type: "text",
      admin: { description: "Auto-generated recommendation title returned to the visitor." },
    },
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      admin: {
        components: {
          Cell: "/components/cells/StatusCell.tsx#StatusCell",
        },
      },
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Archived", value: "archived" },
      ],
    },
    {
      name: "ipHash",
      type: "text",
      admin: { readOnly: true, description: "SHA-256 of submitter IP." },
    },
  ],
};
