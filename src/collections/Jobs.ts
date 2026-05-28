import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";

const revalidateOnChange: CollectionAfterChangeHook = ({ doc }) => {
  try {
    revalidatePath("/career");
  } catch {
    // Hook may run outside a Next.js request (CLI / migration / seed).
  }
  return doc;
};

const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    revalidatePath("/career");
  } catch {
    // ignore
  }
  return doc;
};

export const Jobs: CollectionConfig = {
  slug: "jobs",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "department", "location", "order", "published"],
    description:
      "Open roles shown on the /career page. Published jobs are sorted by `order` ascending. Add or delete entries here and the website's career section updates automatically.",
    group: "Marketing",
    components: {
      views: { list: { Component: "/views/lists/JobsList.tsx#default" } },
    },
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    afterChange: [revalidateOnChange],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: { description: 'Role name, e.g. "Business Analyst".' },
    },
    {
      name: "subtitle",
      type: "text",
      admin: {
        description:
          'Optional gray suffix in parentheses next to the title, e.g. "(Full-stack / Data / AI)".',
      },
    },
    {
      name: "experience",
      type: "text",
      required: true,
      admin: { description: 'e.g. "2-5 years".' },
    },
    {
      name: "department",
      type: "text",
      required: true,
      admin: { description: 'e.g. "Engineering" or "Engineering – AI".' },
    },
    {
      name: "location",
      type: "text",
      required: true,
      defaultValue: "Remote",
      admin: { description: 'e.g. "Remote" or "Brussels, Belgium".' },
    },
    {
      name: "applyUrl",
      type: "text",
      admin: {
        description:
          'Optional. If empty, "Apply Now" opens the built-in CV upload modal scoped to this role.',
      },
    },
    {
      name: "aboutRole",
      type: "textarea",
      admin: {
        description: '"About the Role" paragraph shown at the top of the More details modal.',
      },
    },
    {
      name: "whatYoullDo",
      type: "richText",
      admin: {
        description:
          '"What You\'ll Do" section. Use bold for the bullet key (e.g. "**Applied AI & Modeling:**") followed by the description on the same line.',
      },
    },
    {
      name: "requirements",
      type: "richText",
      admin: {
        description: '"Requirements" column — shown on the left of the two-column footer.',
      },
    },
    {
      name: "qualifications",
      type: "richText",
      admin: {
        description: '"Qualifications (Nice to Have)" column — shown on the right.',
      },
    },
    {
      name: "moreDetails",
      type: "richText",
      admin: {
        description:
          "Legacy free-form description. If the structured fields above are empty, this is rendered instead.",
        condition: () => false,
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 100,
      admin: {
        description: "Lower numbers appear first. Use 10/20/30 to leave gaps for reordering.",
      },
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: true,
      index: true,
    },
  ],
};
