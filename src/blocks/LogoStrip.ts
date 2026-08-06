import type { Block } from "payload";

// Horizontal strip of client/partner logos with an optional label.
export const LogoStripBlock: Block = {
  slug: "logoStrip",
  labels: { singular: "Logo strip", plural: "Logo strips" },
  fields: [
    {
      name: "eyebrow",
      type: "text",
      admin: {
        description:
          'Small uppercase label above the logos, e.g. "TRUSTED BY TEAMS AT".',
      },
    },
    {
      name: "logos",
      type: "array",
      admin: {
        initCollapsed: true,
        components: { RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel" },
      },
      labels: { singular: "Logo", plural: "Logos" },
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
          admin: { description: "SVG or transparent PNG works best." },
        },
        {
          name: "name",
          type: "text",
          admin: { description: "Company name (used as the image alt text)." },
        },
      ],
    },
  ],
};
