import type { Block } from "payload";

export const CtaSectionBlock: Block = {
  slug: "ctaSection",
  labels: {
    singular: "Call to action",
    plural: "Call to action bands",
  },
  fields: [
    {
      name: "eyebrow",
      type: "text",
      admin: {
        description: 'Small kicker above the heading, e.g. "LET\'S TALK".',
      },
    },
    {
      name: "heading",
      type: "text",
      required: true,
      admin: { description: "Main line that invites action." },
    },
    {
      name: "buttonLabel",
      type: "text",
      admin: {
        description: "Button text. Leave empty to hide the button.",
      },
    },
    {
      name: "buttonHref",
      type: "text",
      admin: { description: 'Button link, e.g. "/contact-us/".' },
    },
  ],
};
