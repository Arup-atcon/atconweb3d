import type { Block } from "payload";

// Case-studies grid — pulls the published docs from the case-studies
// collection; only the section header is authored here.
export const CaseStudiesBlock: Block = {
  slug: "caseStudiesBlock",
  labels: { singular: "Case studies", plural: "Case studies sections" },
  fields: [
    {
      name: "eyebrow",
      type: "text",
      admin: {
        description:
          'Small uppercase kicker above the heading, e.g. "CASE STUDIES".',
      },
    },
    {
      name: "heading",
      type: "text",
      admin: {
        description:
          "Section heading. Cards come from the Case Studies collection (published only).",
      },
    },
  ],
};
