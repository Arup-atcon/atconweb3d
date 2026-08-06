import type { CollectionConfig } from "payload";
import { authenticated } from "../access/roles";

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
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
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
