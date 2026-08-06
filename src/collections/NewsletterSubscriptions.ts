import type { CollectionConfig } from "payload";
import { notifySubmission } from "@/lib/notify";

export const NewsletterSubscriptions: CollectionConfig = {
  slug: "newsletter-subscriptions",
  hooks: {
    /* Notify on creation only — an editor changing status to "contacted" must
       not re-send. Lives here rather than in the API route so a submission
       created by any path (admin, REST, GraphQL, seed) is announced too. */
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== "create") return;
        await notifySubmission(req.payload, "newsletter", doc);
      },
    ],
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "status", "source", "createdAt"],
    description: "Newsletter sign-ups from the /insights page.",
    group: "Inbox",
    components: {
      views: { list: { Component: "/views/lists/NewsletterSubscriptionsList.tsx#default" } },
    },
  },
  labels: { singular: "Newsletter Subscriber", plural: "Newsletter Subscribers" },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: "email", type: "email", required: true, index: true },
    {
      name: "status",
      type: "select",
      defaultValue: "subscribed",
      admin: {
        components: {
          Cell: "/components/cells/StatusCell.tsx#StatusCell",
        },
      },
      options: [
        { label: "Subscribed", value: "subscribed" },
        { label: "Unsubscribed", value: "unsubscribed" },
        { label: "Bounced", value: "bounced" },
      ],
    },
    {
      name: "source",
      type: "text",
      admin: { description: "Where the sign-up came from (e.g. 'insights-page')." },
    },
    {
      name: "ipHash",
      type: "text",
      admin: { readOnly: true, description: "SHA-256 of submitter IP." },
    },
  ],
};
