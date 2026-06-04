import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";
import { authenticatedOrPublished } from "../access/authenticatedOrPublished";
import { buildPreviewUrl } from "../lib/preview";

// Pages render at the site root as /<slug>. Bust that path's cache only when the
// published state changes (draft autosaves leave the live site alone).
const revalidateOnChange: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  if (doc?._status !== "published" && previousDoc?._status !== "published") {
    return doc;
  }
  try {
    if (doc?.slug) revalidatePath(`/${doc.slug}`);
    if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
      revalidatePath(`/${previousDoc.slug}`);
    }
  } catch {
    // Payload may call hooks outside a Next.js request (seed/migration/CLI).
  }
  return doc;
};

const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    if (doc?.slug) revalidatePath(`/${doc.slug}`);
  } catch {
    // Payload may call hooks outside a Next.js request.
  }
  return doc;
};

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status"],
    description: "Editable legal/info pages (privacy-policy, etc.). Static HTML still ships from public/; this is for future migration.",
    group: "Marketing",
    components: {
      views: { list: { Component: "/views/lists/PagesList.tsx#default" } },
    },
    // Live Preview — renders the real /<slug> route in an admin iframe.
    livePreview: {
      url: ({ data }) =>
        buildPreviewUrl(process.env.NEXT_PUBLIC_SERVER_URL ?? "", "pages", String(data?.slug ?? "")),
      breakpoints: [
        { name: "mobile", label: "Mobile", width: 390, height: 844 },
        { name: "tablet", label: "Tablet", width: 768, height: 1024 },
        { name: "desktop", label: "Desktop", width: 1440, height: 900 },
      ],
    },
  },
  access: {
    read: authenticatedOrPublished,
  },
  versions: {
    drafts: {
      autosave: { interval: 375 },
    },
  },
  hooks: {
    afterChange: [revalidateOnChange],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    { name: "title", type: "text", required: true },
    { name: "body", type: "richText" },
    {
      name: "seo",
      type: "group",
      fields: [
        { name: "metaTitle", type: "text" },
        { name: "metaDescription", type: "textarea" },
      ],
    },
  ],
};
