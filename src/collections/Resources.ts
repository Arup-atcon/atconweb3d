import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";
import { authenticatedOrPublished } from "../access/authenticatedOrPublished";
import { isEditor } from "../access/roles";

const revalidateInsights: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
}) => {
  if (doc?._status !== "published" && previousDoc?._status !== "published") {
    return doc;
  }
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
    defaultColumns: ["title", "slug"],
    description:
      "Downloadable guides shown in the 'Explore Our Resources' section on /insights. Drag rows to reorder.",
    group: "Content",
    components: {
      views: { list: { Component: "/views/lists/ResourcesList.tsx#default" } },
    },
  },
  access: {
    read: authenticatedOrPublished,
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  versions: {
    drafts: true,
  },
  orderable: true,
  hooks: {
    afterChange: [revalidateInsights],
    afterDelete: [revalidateInsightsOnDelete],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description: 'e.g. "The Executive\'s Guide to AI Implementation"',
      },
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        description: "URL-safe identifier, e.g. 'executives-guide-ai'.",
      },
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
      admin: {
        description:
          "The downloadable file (PDF). Served directly via Payload media.",
      },
    },
  ],
};
