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

const revalidateInsights: GlobalAfterChangeHook = ({ doc }) => {
  if (doc?._status !== "published") return doc;
  try {
    revalidatePath("/insights");
  } catch {
    /* running outside a Next.js request (CLI seed / migration) */
  }
  return doc;
};

// Page-level copy for /insights. Articles live in the Insights collection;
// downloadable resources in the Resources collection.
export const InsightsPage: GlobalConfig = {
  slug: "insights-page",
  label: "Insights Page",
  admin: {
    group: "Pages",
    description: "Insights page hero, newsletter & resources band.",
    preview: ({ req }) => buildGlobalPreviewUrlFromReq(req, "insights-page"),
    livePreview: {
      url: ({ req }) => buildGlobalPreviewUrlFromReq(req, "insights-page"),
      breakpoints: livePreviewBreakpoints,
    },
    // Payload 3.84 has no built-in Live Preview doc tab — see
    // src/lib/livePreviewTab.ts. This registers one.
    components: { views: { edit: livePreviewDocView } },
  },
  versions: { drafts: { autosave: { interval: 1500 } }, max: 50 },
  access: { read: authenticatedOrPublishedGlobal, update: isEditor },
  hooks: { afterChange: [revalidateInsights] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          fields: [
            {
              name: "hero",
              type: "group",
              fields: [
                {
                  name: "title",
                  type: "text",
                  required: true,
                  defaultValue:
                    "Expert Insights That Drive Innovation and Progress",
                  admin: { description: "Big hero headline." },
                },
                {
                  name: "subtitle",
                  type: "textarea",
                  defaultValue:
                    "Discover expert perspectives to spark ideas and strengthen your expertise",
                  admin: { description: "Line under the headline." },
                },
                {
                  name: "video",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Optional hero background video (WebM/MP4). Falls back to the bundled insights video when empty.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Newsletter",
          fields: [
            {
              name: "newsletter",
              type: "group",
              admin: {
                description:
                  "Newsletter signup band. Subscriptions land in Newsletter Subscriptions.",
              },
              fields: [
                {
                  name: "heading",
                  type: "text",
                  defaultValue: "Stay Informed",
                },
                {
                  name: "lead",
                  type: "textarea",
                  defaultValue:
                    "Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.",
                },
                {
                  name: "placeholder",
                  type: "text",
                  defaultValue: "your.email@company.com",
                  admin: { description: "Email input placeholder." },
                },
                {
                  name: "submitLabel",
                  type: "text",
                  defaultValue: "Subscribe",
                },
                {
                  name: "submittingLabel",
                  type: "text",
                  defaultValue: "Subscribing…",
                },
                {
                  name: "note",
                  type: "text",
                  defaultValue: "No spam. Unsubscribe anytime.",
                  admin: { description: "Small line under the form." },
                },
                {
                  name: "emailAriaLabel",
                  type: "text",
                  defaultValue: "Email address",
                  admin: {
                    description: "Accessible name for the email field.",
                  },
                },
                {
                  name: "successMessage",
                  type: "text",
                  defaultValue: "You’re subscribed. Welcome aboard.",
                },
                {
                  name: "errorMessage",
                  type: "text",
                  defaultValue: "Something went wrong. Please try again.",
                },
                {
                  name: "invalidEmailMessage",
                  type: "text",
                  defaultValue: "Please enter a valid email address.",
                },
              ],
            },
          ],
        },
        {
          label: "Categories",
          description:
            "Labels for the insight category filter chips. Values match the Insights collection category field.",
          fields: [
            {
              name: "categoryLabels",
              type: "array",
              labels: {
                singular: "Category label",
                plural: "Category labels",
              },
              admin: {
                description:
                  "Override display labels. Leave empty to use the built-in English defaults.",
                initCollapsed: true,
              },
              fields: [
                {
                  name: "value",
                  type: "select",
                  required: true,
                  options: [
                    { label: "AI", value: "ai" },
                    { label: "Cybersecurity", value: "cybersecurity" },
                    { label: "Finance", value: "finance" },
                    { label: "Healthcare", value: "healthcare" },
                    { label: "Strategy", value: "strategy" },
                    { label: "eCommerce", value: "ecommerce" },
                    { label: "Engineering", value: "engineering" },
                  ],
                },
                {
                  name: "label",
                  type: "text",
                  required: true,
                },
              ],
            },
            {
              name: "allCategoriesLabel",
              type: "text",
              defaultValue: "All",
              admin: {
                description: "Label for the “show all” filter chip.",
              },
            },
          ],
        },
        {
          label: "Resources",
          fields: [
            {
              name: "resources",
              type: "group",
              admin: {
                description:
                  "Downloadable-resources section. The cards come from the Resources collection.",
              },
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  defaultValue: "RESOURCES",
                },
                {
                  name: "heading",
                  type: "text",
                  defaultValue: "Explore Our Resources",
                },
                {
                  name: "lead",
                  type: "textarea",
                  defaultValue:
                    "Dive deeper into insights, tools, and guides to help you navigate the digital landscape",
                },
                {
                  name: "cardCta",
                  label: "Card button",
                  type: "text",
                  defaultValue: "Download",
                  admin: { description: "Per-card button label." },
                },
              ],
            },
          ],
        },
        {
          label: "SEO",
          fields: [
            {
              name: "seo",
              label: "SEO",
              type: "group",
              admin: {
                description:
                  "Search-engine title and description for /insights.",
              },
              fields: [
                { name: "title", type: "text", defaultValue: "Insights" },
                {
                  name: "description",
                  type: "textarea",
                  defaultValue:
                    "Sharper thinking for the AI-native enterprise. Articles, guides, and tools on AI, digital transformation, and technology strategy from Atcon.",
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
