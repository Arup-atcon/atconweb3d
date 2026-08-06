import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";
import { authenticatedOrPublished } from "../access/authenticatedOrPublished";
import { isEditor } from "../access/roles";

/* Bust the public ISR cache when this content changes. Without it an editor
   saves, reloads the site, sees the old content, and reasonably concludes the
   CMS is broken — the page would not pick the change up for up to 60s.
   With drafts enabled afterChange also fires on autosave, so only published
   transitions matter; a pure draft edit leaves the live cache alone. */
const revalidatePublic: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  if (doc?._status !== "published" && previousDoc?._status !== "published") {
    return doc;
  }
  try {
    revalidatePath("/");
  } catch {
    // Payload also calls hooks outside a Next request (seed/migration/CLI).
  }
  return doc;
};

const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    revalidatePath("/");
  } catch {
    /* see above */
  }
  return doc;
};

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  hooks: {
    afterChange: [revalidatePublic],
    afterDelete: [revalidateOnDelete],
  },
  admin: {
    useAsTitle: "authorName",
    defaultColumns: ["authorName", "authorTitle"],
    description:
      "Client quotes shown in the home page 'What people have to say' slider. Drag rows to reorder — the counter and slider auto-adjust as you add or remove entries.",
    group: "Content",
    components: {
      views: {
        list: { Component: "/views/lists/TestimonialsList.tsx#default" },
      },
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
  fields: [
    {
      name: "quote",
      type: "textarea",
      required: true,
      admin: {
        description:
          "The testimonial text. No surrounding quotes needed — the UI adds them.",
      },
    },
    {
      name: "authorName",
      type: "text",
      required: true,
      admin: { description: 'e.g. "Kith Williams"' },
    },
    {
      name: "authorTitle",
      type: "text",
      required: true,
      admin: {
        description: 'e.g. "CEO, Sinquc" or "Principal Architect at SEL"',
      },
    },
    {
      name: "authorPhoto",
      type: "upload",
      relationTo: "media",
      required: false,
      admin: {
        description:
          "Headshot, square crop recommended. Falls back to a placeholder if empty.",
      },
    },
  ],
};
