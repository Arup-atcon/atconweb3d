import type { Block } from "payload";

// Full-bleed top of a custom page — same design as designed pages.
export const HeroBlock: Block = {
  slug: "hero",
  labels: {
    singular: "Page hero",
    plural: "Page heroes",
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description:
          "Big headline at the top of the page. Press Enter to split onto two lines.",
      },
    },
    {
      name: "subtitle",
      type: "textarea",
      admin: { description: "Supporting sentence under the headline." },
    },
    {
      name: "ctas",
      type: "array",
      labels: { singular: "Button", plural: "Buttons" },
      admin: {
        description: "Buttons under the subtitle (optional).",
        components: { RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel" },
        initCollapsed: true,
      },
      fields: [
        { name: "label", type: "text", required: true },
        {
          name: "href",
          type: "text",
          required: true,
          admin: {
            description: 'Where it goes — e.g. "/contact-us/" or "#section".',
          },
        },
        {
          name: "variant",
          type: "select",
          defaultValue: "primary",
          options: [
            { label: "Primary (filled)", value: "primary" },
            { label: "Secondary (outline)", value: "secondary" },
          ],
        },
      ],
    },
  ],
};
