import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";
import { isEditor } from "../access/roles";

/* Bust the public ISR cache when this content changes. Without it an editor
   saves, reloads the site, sees the old content, and reasonably concludes the
   CMS is broken. This collection has no drafts, so every change is live. */
const revalidatePublic: CollectionAfterChangeHook = ({ doc }) => {
  try {
    revalidatePath("/insights");
  } catch {
    // Payload also calls hooks outside a Next request (seed/migration/CLI).
  }
  return doc;
};

const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    revalidatePath("/insights");
  } catch {
    /* see above */
  }
  return doc;
};

export const Authors: CollectionConfig = {
  slug: "authors",
  hooks: {
    afterChange: [revalidatePublic],
    afterDelete: [revalidateOnDelete],
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "role"],
    description:
      "Article authors referenced by Insights. Create a person once and reuse them across posts.",
    components: {
      views: {
        list: { Component: "/views/lists/AuthorsList.tsx#default" },
      },
    },
    group: "Content",
  },
  access: {
    read: () => true,
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      admin: { description: 'Full name, e.g. "Sarah Chen".' },
    },
    {
      name: "role",
      type: "text",
      admin: {
        description:
          'Optional role shown under the name, e.g. "Strategy Director".',
      },
    },
    {
      name: "avatar",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Square portrait. Falls back to a placeholder if empty.",
      },
    },
  ],
};
