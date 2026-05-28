import type { CollectionConfig } from "payload";

export const FormSubmissions: CollectionConfig = {
  slug: "form-submissions",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "company", "status", "createdAt"],
    description: "Contact form submissions from /contact-us.",
    group: "Submissions",
    components: {
      views: { list: { Component: "/views/lists/FormSubmissionsList.tsx#default" } },
    },
  },
  labels: { singular: "Contact Inquiry", plural: "Contact Inquiries" },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "company", type: "text" },
    { name: "role", type: "text" },
    { name: "challenge", type: "textarea", required: true },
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
