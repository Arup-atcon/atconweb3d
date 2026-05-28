import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";

const revalidateInsights: CollectionAfterChangeHook = ({ doc }) => {
  try {
    revalidatePath("/insights");
  } catch {
    // Hook may run outside a Next.js request (CLI / migration / seed).
  }
  return doc;
};

const revalidateInsightsOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    revalidatePath("/insights");
  } catch {
    // ignore
  }
  return doc;
};

export const Resources: CollectionConfig = {
  slug: "resources",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "order", "published"],
    description:
      "Downloadable guides shown in the 'Explore Our Resources' section on /insights. Published items are sorted by `order` ascending.",
    group: "Marketing",
    components: {
      views: { list: { Component: "/views/lists/ResourcesList.tsx#default" } },
    },
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    afterChange: [revalidateInsights],
    afterDelete: [revalidateInsightsOnDelete],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: { description: 'e.g. "The Executive\'s Guide to AI Implementation"' },
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { description: "URL-safe identifier, e.g. 'executives-guide-ai'." },
    },
    {
      name: "description",
      type: "textarea",
      required: true,
    },
    {
      name: "file",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: { description: "The downloadable file (PDF). Served directly via Payload media." },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 100,
      admin: { description: "Lower numbers appear first. Use 10/20/30 to leave gaps for reordering." },
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: true,
      index: true,
    },
  ],
};
