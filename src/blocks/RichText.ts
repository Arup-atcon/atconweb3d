import type { Block } from "payload";

export const RichTextBlock: Block = {
  slug: "richText",
  labels: {
    singular: "Text section",
    plural: "Text sections",
  },
  fields: [
    {
      name: "content",
      type: "richText",
      required: true,
      admin: {
        description:
          "Free-form copy: headings, paragraphs, lists, links. Use for policies or long explanations.",
      },
    },
  ],
};
