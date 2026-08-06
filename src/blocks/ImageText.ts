import type { Block } from "payload";

/**
 * Image + text side-by-side — the flexible "add a section" pattern for
 * custom pages (about a service, a team, a partnership… without code).
 */
export const ImageTextBlock: Block = {
  slug: "imageText",
  labels: {
    singular: "Image + text",
    plural: "Image + text sections",
  },
  interfaceName: "ImageTextBlock",
  fields: [
    {
      name: "heading",
      type: "text",
      required: true,
      admin: {
        description: "Section title shown next to the image.",
      },
    },
    {
      name: "body",
      type: "textarea",
      required: true,
      admin: {
        description: "Paragraph under the title. Press Enter for a new line.",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: {
        description: "Photo or illustration for this section.",
      },
    },
    {
      name: "imageSide",
      type: "select",
      defaultValue: "right",
      options: [
        { label: "Image on the right", value: "right" },
        { label: "Image on the left", value: "left" },
      ],
      admin: {
        description: "Where the image sits on desktop.",
      },
    },
    {
      name: "buttonLabel",
      type: "text",
      admin: {
        description: "Optional button under the text. Leave empty for none.",
      },
    },
    {
      name: "buttonHref",
      type: "text",
      admin: {
        description: 'Button link, e.g. "/contact-us/" or "#form".',
      },
    },
  ],
};
