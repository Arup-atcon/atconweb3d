import type { CollectionConfig } from "payload";

export const NewsletterSubscriptions: CollectionConfig = {
  slug: "newsletter-subscriptions",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "status", "source", "createdAt"],
    description: "Newsletter sign-ups from the /insights page.",
    group: "Submissions",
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
