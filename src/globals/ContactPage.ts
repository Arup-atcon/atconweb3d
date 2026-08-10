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

const revalidateContact: GlobalAfterChangeHook = ({ doc }) => {
  if (doc?._status !== "published") return doc;
  try {
    revalidatePath("/contact-us");
  } catch {
    /* running outside a Next.js request (CLI seed / migration) */
  }
  return doc;
};

// All editable content for the /contact-us page. The form's field labels and
// validation stay in code (they're wired to the FormSubmissions collection);
// every piece of visible copy around them is editable here.
export const ContactPage: GlobalConfig = {
  slug: "contact-page",
  label: "Contact Page",
  admin: {
    group: "Pages",
    description: "All content for the /contact-us page.",
    preview: ({ req }) => buildGlobalPreviewUrlFromReq(req, "contact-page"),
    livePreview: {
      url: ({ req }) => buildGlobalPreviewUrlFromReq(req, "contact-page"),
      breakpoints: livePreviewBreakpoints,
    },
    // Payload 3.84 has no built-in Live Preview doc tab — see
    // src/lib/livePreviewTab.ts. This registers one.
    components: { views: { edit: livePreviewDocView } },
  },
  versions: { drafts: { autosave: { interval: 1500 } }, max: 50 },
  access: { read: authenticatedOrPublishedGlobal, update: isEditor },
  hooks: { afterChange: [revalidateContact] },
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
                  defaultValue: "Let's Simplify What's Slowing You Down",
                  admin: { description: "Big hero headline." },
                },
                {
                  name: "subtitle",
                  type: "textarea",
                  defaultValue:
                    "If operational complexity is increasing and your systems aren't keeping up, let's talk.",
                  admin: { description: "Line under the headline." },
                },
              ],
            },
          ],
        },
        {
          label: "Intro",
          fields: [
            {
              name: "intro",
              type: "group",
              admin: {
                description: "“Who we work with” section beside the form.",
              },
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  defaultValue: "Who we work with",
                  admin: {
                    description: "Small label (CSS uppercases it).",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  defaultValue:
                    "Built for growth focused organizations ready for structured transformation.",
                  admin: { description: "Section headline." },
                },
                {
                  name: "body",
                  type: "textarea",
                  defaultValue:
                    "We work best with leaders who see the gap between where they are and where they need to be and are serious about closing it.",
                  admin: { description: "Paragraph under the headline." },
                },
              ],
            },
          ],
        },
        {
          label: "Form",
          fields: [
            {
              name: "form",
              type: "group",
              admin: {
                description:
                  "Copy on and around the inquiry form. Submissions land in Form Submissions.",
              },
              fields: [
                {
                  name: "heading",
                  type: "text",
                  defaultValue: "Share your challenge.",
                  admin: { description: "Heading on the form card." },
                },
                {
                  name: "subheading",
                  type: "text",
                  defaultValue: "We review every inquiry personally.",
                  admin: {
                    description: "Line under the form heading.",
                  },
                },
                {
                  name: "nameLabel",
                  type: "text",
                  defaultValue: "Name",
                },
                {
                  name: "namePlaceholder",
                  type: "text",
                  defaultValue: "John Smith",
                },
                {
                  name: "emailLabel",
                  type: "text",
                  defaultValue: "Email",
                },
                {
                  name: "emailPlaceholder",
                  type: "text",
                  defaultValue: "your@email.com",
                },
                {
                  name: "companyLabel",
                  type: "text",
                  defaultValue: "Company",
                },
                {
                  name: "companyPlaceholder",
                  type: "text",
                  defaultValue: "Company name",
                },
                {
                  name: "roleLabel",
                  type: "text",
                  defaultValue: "Role",
                },
                {
                  name: "rolePlaceholder",
                  type: "text",
                  defaultValue: "Your role",
                },
                {
                  name: "challengeLabel",
                  type: "text",
                  defaultValue: "Brief description of your challenge",
                },
                {
                  name: "challengePlaceholder",
                  type: "text",
                  defaultValue: "Tell us what you’re facing…",
                },
                {
                  name: "note",
                  type: "text",
                  defaultValue: "• We review every inquiry personally.",
                  admin: {
                    description: "Fine print under the fields (before submit).",
                  },
                },
                {
                  name: "validationError",
                  type: "text",
                  defaultValue:
                    "Please fill in your name, a valid email, and your challenge.",
                },
                {
                  name: "networkError",
                  type: "text",
                  defaultValue: "Network error. Please try again.",
                },
                {
                  name: "genericError",
                  type: "text",
                  defaultValue: "Something went wrong. Please try again.",
                },
                {
                  name: "submittingLabel",
                  type: "text",
                  defaultValue: "Sending…",
                },
                {
                  name: "submitLabel",
                  type: "text",
                  defaultValue: "Send Inquiry",
                  admin: { description: "Submit button label." },
                },
                {
                  name: "successTitle",
                  type: "text",
                  defaultValue: "Thank you.",
                  admin: { description: "Shown after a successful submit." },
                },
                {
                  name: "successBody",
                  type: "textarea",
                  defaultValue:
                    "Your inquiry is in. We review every message personally and will get back to you shortly.",
                  admin: { description: "Sub-line of the success state." },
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
                  "Search-engine title and description for /contact-us.",
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  defaultValue: "Contact Us — ATCON",
                },
                {
                  name: "description",
                  type: "textarea",
                  defaultValue:
                    "Tell us what's slowing you down. We review every inquiry personally and reply fast.",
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
