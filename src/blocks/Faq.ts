import type { Block } from "payload";

// Expandable question/answer list.
export const FaqBlock: Block = {
  slug: "faq",
  labels: { singular: "FAQ", plural: "FAQs" },
  fields: [
    { name: "heading", type: "text" },
    {
      name: "items",
      type: "array",
      admin: {
        initCollapsed: true,
        components: { RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel" },
      },
      minRows: 1,
      labels: { singular: "Question", plural: "Questions" },
      fields: [
        { name: "question", type: "text", required: true },
        {
          name: "answer",
          type: "textarea",
          required: true,
          admin: {
            description: "Plain text; blank lines become paragraph breaks.",
          },
        },
      ],
    },
  ],
};
