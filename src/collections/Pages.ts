import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";
import { authenticatedOrPublished } from "../access/authenticatedOrPublished";
import { isEditor } from "../access/roles";
import { pageBlocks } from "../blocks";
import {
  livePreviewBreakpoints,
  livePreviewDocView,
} from "../lib/livePreviewTab";
import { isReservedPageSlug, slugifyPagePath } from "../lib/page-slugs";
import { buildPreviewUrlFromReq } from "../lib/preview";
import { seoSharedFields } from "../fields/seo";

const revalidateOnChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
}) => {
  if (doc?._status !== "published" && previousDoc?._status !== "published") {
    return doc;
  }
  try {
    if (doc?.slug) revalidatePath(`/${doc.slug}`);
    if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
      revalidatePath(`/${previousDoc.slug}`);
    }
  } catch {
    /* outside Next request */
  }
  return doc;
};

const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    if (doc?.slug) revalidatePath(`/${doc.slug}`);
  } catch {
    /* ignore */
  }
  return doc;
};

/**
 * Pages an admin invents for new URLs — stacked from ready-made sections.
 *
 * Do not invent new Payload collections; invent structure here instead.
 * Core marketing URLs (home, career, contact…) stay under “Main website pages”.
 */
export const Pages: CollectionConfig = {
  slug: "pages",
  labels: {
    singular: "Page",
    plural: "Pages",
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status", "updatedAt"],
    description:
      "Invent new website URLs and section layouts when the business needs them (About, services, campaigns…). Stack sections freely. You never invent technical collections — only content structure.",
    group: "Pages",
    components: {
      views: {
        list: { Component: "/views/lists/PagesList.tsx#default" },
        edit: livePreviewDocView,
      },
    },
    livePreview: {
      url: ({ data, req }) =>
        buildPreviewUrlFromReq(req, "pages", String(data?.slug ?? "")),
      breakpoints: livePreviewBreakpoints,
    },
  },
  access: {
    read: authenticatedOrPublished,
    create: isEditor,
    update: isEditor,
    delete: isEditor,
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
      type: "tabs",
      tabs: [
        {
          label: "Page",
          description:
            "Name, web address, and the stack of sections shown top to bottom.",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              admin: {
                description:
                  "Internal name and default browser title. Example: “About us”.",
              },
            },
            {
              name: "slug",
              type: "text",
              required: true,
              unique: true,
              index: true,
              admin: {
                description:
                  "Web address path after the domain. Example: about-us → yoursite.com/about-us/. Avoid paths already used by Home, Career, Contact, Insights, Privacy.",
              },
              hooks: {
                beforeValidate: [
                  ({ value, data }) => {
                    const raw =
                      typeof value === "string" && value.trim()
                        ? value
                        : typeof data?.title === "string"
                          ? data.title
                          : "";
                    return slugifyPagePath(String(raw));
                  },
                ],
              },
              validate: (value: unknown) => {
                if (typeof value !== "string" || !value.trim()) {
                  return "Add a URL path for this page.";
                }
                if (isReservedPageSlug(value)) {
                  return `"${slugifyPagePath(value)}" is already used by a main site page or system route. Pick another path.`;
                }
                return true;
              },
            },
            {
              name: "layout",
              type: "blocks",
              labels: {
                singular: "Section",
                plural: "Sections",
              },
              blocks: pageBlocks,
              admin: {
                description:
                  "Invent the page layout: Add Section as many times as you need (hero, image + text, FAQ…). Drag to reorder. Draft while editing; Publish when the public should see it.",
                initCollapsed: false,
              },
              defaultValue: [
                {
                  blockType: "hero",
                  title: "Your headline here",
                  subtitle:
                    "One short sentence that explains who this page is for.",
                  ctas: [
                    {
                      label: "Contact us",
                      href: "/contact-us/",
                      variant: "primary",
                    },
                  ],
                },
                {
                  blockType: "ctaSection",
                  eyebrow: "NEXT STEP",
                  heading: "Ready to talk?",
                  buttonLabel: "Get in touch",
                  buttonHref: "/contact-us/",
                },
              ],
            },
          ],
        },
        {
          label: "SEO",
          description: "How this page appears in Google and social shares.",
          fields: [
            {
              name: "seo",
              label: "SEO",
              type: "group",
              admin: {
                description:
                  "Optional. Leave blank to use the page title and site-wide SEO defaults.",
              },
              fields: [
                {
                  name: "metaTitle",
                  type: "text",
                  admin: {
                    description:
                      'Search result title. Shown as "<your title> — Atcon" unless you use a full custom string in templates.',
                  },
                },
                {
                  name: "metaDescription",
                  type: "textarea",
                  admin: {
                    description: "Snippet under the title (~155 characters).",
                  },
                },
                ...seoSharedFields,
              ],
            },
          ],
        },
      ],
    },
  ],
};
