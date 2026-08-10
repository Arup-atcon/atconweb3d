import type { GlobalAfterChangeHook, GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";

import { isEditor } from "../access/roles";
import { authenticatedOrPublishedGlobal } from "../access/authenticatedOrPublishedGlobal";
import {
  livePreviewBreakpoints,
  livePreviewDocView,
} from "../lib/livePreviewTab";
import {
  buildGlobalPreviewUrl,
  buildGlobalPreviewUrlFromReq,
} from "../lib/preview";
import { seoSharedFields } from "../fields/seo";

// Only bust public ISR when published content changes (draft autosave is local).
const revalidatePrivacy: GlobalAfterChangeHook = ({ doc }) => {
  if (doc?._status !== "published") return doc;
  try {
    revalidatePath("/privacy-policy");
  } catch {
    /* running outside a Next.js request context */
  }
  return doc;
};

// Fixed-layout, editable-content model for the Privacy Policy page. The design
// is locked in the Next.js page; editors change the title, the "last updated"
// line, and the ordered heading + rich-text sections (paragraphs, bullet lists,
// bold — full Lexical), and can add/remove/reorder sections.
export const PrivacyPolicy: GlobalConfig = {
  slug: "privacy-policy",
  label: "Privacy Policy",
  admin: {
    group: "Pages",
    description:
      "Content for the /privacy-policy page. Layout is fixed; edit the title, last-updated line, and the heading + body sections.",
    preview: ({ req }) => buildGlobalPreviewUrlFromReq(req, "privacy-policy"),
    livePreview: {
      url: ({ req }) => buildGlobalPreviewUrlFromReq(req, "privacy-policy"),
      breakpoints: livePreviewBreakpoints,
    },
    // Payload 3.84 has no built-in Live Preview doc tab — see
    // src/lib/livePreviewTab.ts. This registers one.
    components: { views: { edit: livePreviewDocView } },
  },
  versions: { drafts: { autosave: { interval: 1500 } }, max: 50 },
  access: {
    read: authenticatedOrPublishedGlobal,
    update: isEditor,
  },
  hooks: {
    afterChange: [revalidatePrivacy],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      defaultValue: "Privacy Policy",
      admin: { description: "Page heading." },
    },
    {
      name: "lastUpdated",
      type: "text",
      defaultValue: "Last updated 21/01/2026",
      admin: {
        description:
          "Sub-line under the title, e.g. “Last updated 21/01/2026”.",
      },
    },
    {
      name: "sections",
      type: "array",
      labels: { singular: "Section", plural: "Sections" },
      admin: {
        components: { RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel" },
        description:
          "Each section is a bold heading followed by rich-text body (paragraphs, bullet lists, bold).",
        initCollapsed: true,
      },
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
        },
        {
          name: "body",
          type: "richText",
        },
      ],
    },
    {
      name: "seo",
      label: "SEO",
      type: "group",
      admin: {
        description: "Search-engine title and description for /privacy-policy.",
      },
      fields: [
        { name: "title", type: "text", defaultValue: "Privacy Policy" },
        {
          name: "description",
          type: "textarea",
          defaultValue:
            "How ATCON Global collects, uses, and protects your personal data.",
        },
        ...seoSharedFields,
      ],
    },
  ],
};
