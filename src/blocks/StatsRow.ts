import type { Block } from "payload";

// Row of headline numbers — same card style as the home "Our Impact" section.
export const StatsRowBlock: Block = {
  slug: "statsRow",
  labels: { singular: "Stats row", plural: "Stats rows" },
  fields: [
    {
      name: "stats",
      type: "array",
      labels: { singular: "Stat", plural: "Stats" },
      admin: {
        description: "Cards render left to right in this order.",
        components: { RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel" },
        initCollapsed: true,
      },
      fields: [
        {
          name: "value",
          type: "text",
          required: true,
          admin: { description: 'The big number, e.g. "98%" or "50+".' },
        },
        {
          name: "captionLine1",
          type: "text",
          admin: {
            description: 'First caption line, e.g. "Client Satisfaction".',
          },
        },
        {
          name: "captionLine2",
          type: "text",
          admin: {
            description: 'Optional second caption line, e.g. "& Retention".',
          },
        },
      ],
    },
  ],
};
