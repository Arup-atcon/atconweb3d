import type { CollectionConfig } from "payload";
import { notifySubmission } from "@/lib/notify";

export const FormSubmissions: CollectionConfig = {
  slug: "form-submissions",
  hooks: {
    /* Notify on creation only — an editor changing status to "contacted" must
       not re-send. Lives here rather than in the API route so a submission
       created by any path (admin, REST, GraphQL, seed) is announced too. */
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== "create") return;
        await notifySubmission(req.payload, "contact", doc);
      },
    ],
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "company", "status", "createdAt"],
    description: "Contact form submissions from /contact-us.",
    group: "Inbox",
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
