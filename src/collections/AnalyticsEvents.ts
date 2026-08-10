import type { CollectionConfig } from "payload";
import { isEditor } from "../access/roles";

export const AnalyticsEvents: CollectionConfig = {
  slug: "analytics-events",
  admin: {
    useAsTitle: "path",
    defaultColumns: ["path", "browser", "os", "device", "country", "createdAt"],
    description:
      "Built-in pageview log. Each row is one visit, written by /api/track. View aggregated charts at /stats.",
    group: "Operations",
    components: {
      views: {
        list: { Component: "/views/lists/AnalyticsEventsList.tsx#default" },
      },
    },
  },
  access: {
    // Anonymous POST from the tracker script — must allow create without a user.
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: () => false,
    // Cleanup is an operations job, not something a read-only viewer should touch.
    delete: isEditor,
  },
  fields: [
    { name: "path", type: "text", required: true, index: true },
    { name: "referrer", type: "text" },
    {
      name: "visitorHash",
      type: "text",
      index: true,
      admin: {
        description:
          "Daily-rotating salted SHA-256 of (IP + User-Agent). Used to approximate unique visitors without storing PII. Resets every midnight UTC.",
      },
    },
    { name: "browser", type: "text" },
    { name: "os", type: "text" },
    { name: "device", type: "text" },
    { name: "country", type: "text" },
    {
      name: "userAgent",
      type: "text",
      admin: {
        description:
          "Raw User-Agent header. Useful for debugging unknown bots.",
      },
    },
  ],
  timestamps: true,
};
