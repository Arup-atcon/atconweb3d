import type { GlobalAfterChangeHook, GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";

import { pageBlocks } from "../blocks";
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

const revalidateCareer: GlobalAfterChangeHook = ({ doc }) => {
  if (doc?._status !== "published") return doc;
  try {
    revalidatePath("/career");
  } catch {
    /* running outside a Next.js request (CLI seed / migration) */
  }
  return doc;
};

const media = (name: string, description?: string) => ({
  name,
  type: "upload" as const,
  relationTo: "media" as const,
  admin: description ? { description } : undefined,
});

// All editable content for the /career page. Jobs stay dynamic in the Jobs
// collection. Every section's text is a field and every illustration/photo is
// a Media upload so editors can swap images. Arrays let editors add/remove/
// reorder items.
export const CareerPage: GlobalConfig = {
  slug: "career-page",
  label: "Career Page",
  admin: {
    group: "Pages",
    description: "Career page content. Jobs list lives in Jobs.",
    preview: ({ req }) => buildGlobalPreviewUrlFromReq(req, "career-page"),
    livePreview: {
      url: ({ req }) => buildGlobalPreviewUrlFromReq(req, "career-page"),
      breakpoints: livePreviewBreakpoints,
    },
    // Payload 3.84 has no built-in Live Preview doc tab — see
    // src/lib/livePreviewTab.ts. This registers one.
    components: { views: { edit: livePreviewDocView } },
  },
  versions: { drafts: { autosave: { interval: 1500 } }, max: 50 },
  access: { read: authenticatedOrPublishedGlobal, update: isEditor },
  hooks: { afterChange: [revalidateCareer] },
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
              admin: {
                description:
                  "Top-of-page hero. The background video is shared site-wide (Site Settings → General).",
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  required: true,
                  defaultValue: "Work With People Who Solve Real Problems.",
                  admin: { description: "Big hero headline." },
                },
                {
                  name: "subtitle",
                  type: "textarea",
                  defaultValue:
                    "We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.",
                  admin: { description: "Line under the headline." },
                },
                {
                  name: "primaryCta",
                  label: "Primary button",
                  type: "group",
                  fields: [
                    {
                      name: "label",
                      type: "text",
                      defaultValue: "Join Us",
                    },
                    {
                      name: "href",
                      type: "text",
                      defaultValue: "#lets-connect",
                    },
                  ],
                },
                {
                  name: "secondaryCta",
                  label: "Secondary button",
                  type: "group",
                  fields: [
                    {
                      name: "label",
                      type: "text",
                      defaultValue: "See Opportunities",
                    },
                    {
                      name: "href",
                      type: "text",
                      defaultValue: "#opportunities",
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Who we are",
          fields: [
            {
              name: "orbitalEyebrow",
              type: "text",
              defaultValue: "WHO WE ARE",
            },
            {
              name: "orbitalHeading",
              type: "text",
              defaultValue: "Builders, operators and advisors who execute",
            },
            {
              name: "orbitalPills",
              type: "array",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                },
              },
              labels: { singular: "Pill", plural: "Pills" },
              fields: [{ name: "label", type: "text", required: true }],
            },
          ],
        },
        {
          label: "Traits",
          fields: [
            {
              name: "traitsHeading",
              type: "text",
              defaultValue: "We collaborate with professionals who",
            },
            {
              name: "traitsIntro",
              type: "textarea",
              defaultValue: "This is not for everyone and that’s intentional.",
            },
            {
              name: "traitCards",
              type: "array",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                },
              },
              labels: { singular: "Trait card", plural: "Trait cards" },
              fields: [
                { name: "title", type: "text", required: true },
                media("image"),
              ],
            },
          ],
        },
        {
          label: "Who we work with",
          fields: [
            {
              name: "audiencesHeading",
              type: "text",
              defaultValue: "Who we work with",
            },
            {
              name: "audienceCards",
              type: "array",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                },
              },
              labels: { singular: "Audience", plural: "Audiences" },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "description", type: "text" },
                media("icon"),
              ],
            },
          ],
        },
        {
          label: "Values",
          fields: [
            media(
              "valuesImage",
              "Fallback for the large pinned image beside the value statements — used for any value below that has no image of its own.",
            ),
            {
              name: "valueItems",
              type: "array",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                },
              },
              labels: { singular: "Value", plural: "Values" },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "description", type: "textarea" },
                media(
                  "image",
                  "Background image the pinned panel shows for this value.",
                ),
                media(
                  "icon",
                  "Small brand icon shown with this value (SVG or PNG).",
                ),
              ],
            },
          ],
        },
        {
          label: "What you get",
          fields: [
            {
              name: "benefitsHeading",
              type: "text",
              defaultValue: "What you get",
            },
            {
              name: "benefits",
              type: "array",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                },
              },
              labels: { singular: "Benefit", plural: "Benefits" },
              fields: [{ name: "text", type: "text", required: true }],
            },
          ],
        },
        {
          label: "Ways to work",
          fields: [
            {
              name: "waysHeading",
              type: "text",
              defaultValue: "Ways to work with us",
            },
            {
              name: "waysSubtitle",
              type: "textarea",
              defaultValue:
                "We don’t hire for volume.\nWe bring in the right people when it matters.",
            },
            media("waysPhoto", "Photo beside the ways-to-work options."),
            {
              name: "wayItems",
              type: "array",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                },
              },
              labels: { singular: "Option", plural: "Options" },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "description", type: "text" },
              ],
            },
          ],
        },
        {
          label: "Opportunities",
          fields: [
            {
              name: "oppsHeading",
              type: "text",
              defaultValue: "Current opportunities",
            },
            {
              name: "oppsSubtitle",
              type: "textarea",
              defaultValue:
                "We don’t hire for volume.\nWe bring in the right people when it matters.",
            },
          ],
        },
        {
          label: "Let’s connect",
          fields: [
            {
              name: "connectEyebrow",
              type: "text",
              defaultValue: "CUSTOM STRATEGY",
            },
            {
              name: "connectHeading",
              type: "textarea",
              defaultValue: "Discover\nyour tailored solution",
            },
            {
              name: "formHeading",
              type: "text",
              defaultValue: "Let's connect",
            },
            {
              name: "formNote",
              type: "textarea",
              defaultValue:
                "Opportunities evolve! If you didn’t find a match above, send us your resume and stay on our radar at careers@atconglobal.com",
            },
            {
              name: "formEmail",
              type: "text",
              defaultValue: "careers@atconglobal.com",
            },
            {
              name: "formNameLabel",
              type: "text",
              defaultValue: "Name",
            },
            {
              name: "formNamePlaceholder",
              type: "text",
              defaultValue: "John Smith",
            },
            {
              name: "formEmailLabel",
              type: "text",
              defaultValue: "Email",
            },
            {
              name: "formEmailPlaceholder",
              type: "text",
              defaultValue: "john@company.com",
            },
            {
              name: "formCvLabel",
              label: "Form CV label",
              type: "text",
              defaultValue: "Resume",
            },
            {
              name: "formCvHint",
              label: "Form CV hint",
              type: "text",
              defaultValue: "Max file size: 5MB (PDF, DOC, DOCX)",
            },
            {
              name: "formSubmitLabel",
              type: "text",
              defaultValue: "Send Application",
            },
            {
              name: "formSuccessTitle",
              type: "text",
              defaultValue: "Thanks — you’re on our radar.",
            },
            {
              name: "formSuccessBody",
              type: "textarea",
              defaultValue:
                "We’ll reach out if a role fits. Great people don’t wait long.",
            },
            {
              name: "formSubmittingLabel",
              type: "text",
              defaultValue: "Sending…",
            },
            {
              name: "formValidationError",
              type: "text",
              defaultValue: "Please enter your name and a valid email.",
            },
            {
              name: "formCvRequiredError",
              label: "Form CV required error",
              type: "text",
              defaultValue: "Please attach your CV.",
            },
            {
              name: "formCvSizeError",
              label: "Form CV size error",
              type: "text",
              defaultValue: "CV exceeds 5 MB.",
            },
            {
              name: "formNetworkError",
              type: "text",
              defaultValue: "Network error. Please try again.",
            },
            {
              name: "formGenericError",
              type: "text",
              defaultValue: "Something went wrong. Please try again.",
            },
            {
              name: "jobsEmpty",
              type: "text",
              defaultValue: "New roles are posted here. Check back soon.",
              admin: {
                description:
                  "Shown in Opportunities when there are no open jobs.",
              },
            },
            {
              name: "applyKicker",
              type: "text",
              defaultValue: "Applying for",
              admin: {
                description: "Label above the role title in the apply modal.",
              },
            },
            {
              name: "applyCloseLabel",
              type: "text",
              defaultValue: "Close",
            },
            {
              name: "applySubmitLabel",
              type: "text",
              defaultValue: "Send application →",
              admin: {
                description:
                  "Submit button in the per-role Apply modal (can differ from the bottom form).",
              },
            },
            {
              name: "applySuccessBody",
              type: "textarea",
              defaultValue:
                "We received your application for {role}. We’ll reach out if it’s a fit.",
              admin: {
                description:
                  "Success body in the per-role modal. Use {role} for the job title.",
              },
            },
          ],
        },
        {
          label: "Extra sections",
          description:
            "Optional free-form sections below the fixed career layout.",
          fields: [
            {
              name: "extraSections",
              type: "blocks",
              blocks: pageBlocks,
              admin: { initCollapsed: true },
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
                description: "Search-engine title and description for /career.",
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  defaultValue: "Careers — ATCON",
                },
                {
                  name: "description",
                  type: "textarea",
                  defaultValue:
                    "Work with people who solve real problems. A collective of senior experts, builders, and problem solvers.",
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
