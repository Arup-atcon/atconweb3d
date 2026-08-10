import type { CollectionConfig } from "payload";
import { isEditor } from "../access/roles";

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    useAsTitle: "alt",
    description:
      "Images, videos and files used across the site. Uploads are stored in Azure Blob Storage in production. Always fill in the alt text — it doubles as the media title and powers accessibility/SEO.",
    group: "Content",
    components: {
      views: { list: { Component: "/views/lists/MediaList.tsx#default" } },
    },
  },
  access: {
    // Public read so `<img>` and same-origin media URLs work without a session.
    // Write is editor-only — public form routes create media with overrideAccess.
    read: () => true,
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      admin: {
        description:
          "Alternative text describing the file (required — used for accessibility and as the title).",
      },
    },
  ],
  upload: {
    focalPoint: true,
    imageSizes: [
      {
        name: "thumbnail",
        width: 480,
        height: undefined,
        position: "centre",
        withoutEnlargement: true,
      },
      {
        name: "card",
        width: 1024,
        height: undefined,
        position: "centre",
        withoutEnlargement: true,
      },
      {
        name: "hero",
        width: 1920,
        height: undefined,
        position: "centre",
        withoutEnlargement: true,
      },
    ],
  },
};
