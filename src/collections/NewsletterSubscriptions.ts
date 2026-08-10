import type { CollectionConfig } from "payload";
import { notifySubmission } from "@/lib/notify";
import { isEditor } from "../access/roles";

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
      views: {
        list: {
          Component: "/views/lists/NewsletterSubscriptionsList.tsx#default",
        },
      },
    },
  },
  labels: {
    singular: "Newsletter Subscriber",
    plural: "Newsletter Subscribers",
  },
  access: {
    // Public create serves the insights sign-up form.
    // Viewers stay read-only after that.
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: isEditor,
    delete: isEditor,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Subscriber",
          description:
            "Their address and how they signed up. The field below stays editable.",
          fields: [
            {
              name: "subscriberReview",
              type: "ui",
              admin: {
                components: {
                  Field: {
                    path: "/components/InquiryReview.tsx",
                    exportName: "default",
                    clientProps: {
                      stages: [
                        { value: "subscribed", label: "Subscribed" },
                        { value: "unsubscribed", label: "Unsubscribed" },
                        { value: "bounced", label: "Bounced" },
                      ],
                      // A mailing list has a delivery state, not a sales pipeline.
                      stageLabel: "Mailing state",
                      // No name is collected, so the address is the heading.
                      titleField: "email",
                      contactFields: [{ path: "email", label: "Email" }],
                      briefFields: [
                        { path: "source", label: "Signed up from" },
                      ],
                    },
                  },
                },
              },
            },
            { name: "email", type: "email", required: true, index: true },
            {
              name: "source",
              type: "text",
              admin: {
                description:
                  "Where the sign-up came from (e.g. 'insights-page').",
              },
            },
          ],
        },
        {
          label: "Audit",
          description: "Kept for abuse investigations, not normally edited.",
          fields: [
            {
              name: "ipHash",
              label: "IP hash",
              type: "text",
              admin: {
                readOnly: true,
                description: "SHA-256 of submitter IP.",
              },
            },
          ],
        },
      ],
    },
    // Sidebar so the state sits beside Save, matching the other Inbox screens.
    {
      name: "status",
      type: "select",
      defaultValue: "subscribed",
      admin: {
        position: "sidebar",
        description: "Delivery state for this address.",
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
  ],
};
