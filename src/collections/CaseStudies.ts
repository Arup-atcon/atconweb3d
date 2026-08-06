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

export const CaseStudies: CollectionConfig = {
  slug: "case-studies",
  hooks: {
    afterChange: [revalidatePublic],
    afterDelete: [revalidateOnDelete],
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category"],
    description:
      "Rows in the home page 'Real results from real partnerships' section. Drag rows to reorder. The image appears on hover over the row.",
    components: {
      views: {
        list: { Component: "/views/lists/CaseStudiesList.tsx#default" },
      },
    },
    group: "Content",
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
      name: "title",
      type: "text",
      required: true,
      admin: {
        description: 'e.g. "Intelligent Financial Automation Ecosystem"',
      },
    },
    {
      name: "category",
      type: "text",
      required: true,
      admin: {
        description:
          'Uppercase label, e.g. "AUTOMATION" or "DIGITAL TRANSFORMATION"',
      },
    },
    {
      name: "description",
      type: "textarea",
      required: true,
      admin: { description: "One-line summary shown under the title." },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      required: false,
      admin: { description: "Shown on hover (288×160 crop, 3:2 works best)." },
    },
    {
      name: "link",
      type: "text",
      required: false,
      admin: {
        description:
          "Optional URL for the 'View case study' button. Leave empty while case-study pages don't exist yet (matches the live site).",
      },
    },
  ],
};
