import type { Block } from "payload";

// Testimonials slider — pulls the published docs from the testimonials
// collection; only the heading is authored here.
export const TestimonialsBlock: Block = {
  slug: "testimonialsBlock",
  labels: { singular: "Testimonials", plural: "Testimonials sections" },
  fields: [
    {
      name: "heading",
      type: "text",
      admin: {
        description:
          "Heading above the slider. Quotes come from the Testimonials collection (published only).",
      },
    },
  ],
};
