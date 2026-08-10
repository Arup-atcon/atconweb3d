import type { GlobalAfterChangeHook, GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isEditor } from "../access/roles";

const revalidateEverything: GlobalAfterChangeHook = ({ doc }) => {
  try {
    revalidatePath("/", "layout");
  } catch {
    /* CLI / migration */
  }
  return doc;
};

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site Settings",
  admin: {
    group: "Settings",
    description:
      "Site-wide chrome: header, footer, logos, notifications, SEO defaults, analytics, optional chatbot, and 404 page. Page body copy lives in each page’s own global.",
  },
  access: {
    read: () => true,
    update: isEditor,
  },
  versions: { max: 50 },
  hooks: {
    afterChange: [revalidateEverything],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General",
          description:
            "Header, footer, logos, favicon, and the shared hero background video.",
          fields: [
            {
              name: "favicon",
              type: "upload",
              relationTo: "media",
              admin: {
                description:
                  "Browser tab and Google search icon. Use a square image (512×512 PNG, or an SVG) — non-square icons get cropped. Leave empty for the built-in ATCON mark. Google refreshes its copy on its own recrawl, so search results can lag by days.",
              },
            },
            {
              name: "heroBackgroundVideo",
              type: "upload",
              relationTo: "media",
              admin: {
                description:
                  "Background video behind the big page heroes. Home Page can override for the home hero only.",
              },
            },
            {
              name: "header",
              type: "group",
              admin: {
                description:
                  "Sticky navigation bar on every page (desktop + mobile).",
              },
              fields: [
                {
                  name: "logo",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Header logo. Leave empty to use the built-in ATCON SVG.",
                  },
                },
                {
                  name: "logoAlt",
                  type: "text",
                  defaultValue: "Atcon",
                  admin: {
                    description: "Alt text for the header logo.",
                  },
                },
                {
                  name: "logoWidth",
                  type: "number",
                  defaultValue: 131,
                  admin: {
                    description: "Displayed width in pixels (height scales).",
                  },
                },
                {
                  name: "navLinks",
                  type: "array",
                  labels: { singular: "Nav link", plural: "Nav links" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      "Top nav links (desktop and mobile menu). Drag to reorder.",
                  },
                  defaultValue: [
                    { label: "HOME", href: "/" },
                    { label: "INSIGHTS", href: "/insights/" },
                    { label: "CAREER", href: "/career/" },
                    { label: "CONTACT US", href: "/contact-us/" },
                  ],
                  fields: [
                    { name: "label", type: "text", required: true },
                    { name: "href", type: "text", required: true },
                  ],
                },
                {
                  name: "ctaLabel",
                  label: "Button label",
                  type: "text",
                  maxLength: 30,
                  defaultValue: "Let’s talk",
                  admin: {
                    description: "Header button text.",
                  },
                },
                {
                  name: "ctaHref",
                  label: "Button link",
                  type: "text",
                  defaultValue: "/contact-us/",
                  admin: {
                    description: "Header button link (path or full URL).",
                  },
                },
              ],
            },
            {
              name: "footer",
              type: "group",
              admin: {
                description:
                  "Footer CTA, contact block, navigation column, and brand wordmark.",
              },
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  maxLength: 80,
                  defaultValue: "Let’s BUILD Your Digital Future",
                },
                {
                  name: "heading",
                  type: "textarea",
                  defaultValue: "Do you have\nany questions?",
                },
                {
                  name: "ctaButton",
                  label: "Button label",
                  type: "text",
                  maxLength: 60,
                  defaultValue: "Coffee’s on us, let’s talk",
                },
                {
                  name: "ctaHref",
                  label: "Button link",
                  type: "text",
                  defaultValue: "/contact-us/",
                  admin: {
                    description: "Footer CTA button link.",
                  },
                },
                {
                  name: "email",
                  type: "email",
                  defaultValue: "connect@atconglobal.com",
                },
                {
                  name: "addressLabel",
                  type: "text",
                  defaultValue: "Brussels, Belgium",
                },
                {
                  name: "address",
                  type: "text",
                  defaultValue: "Avenue Louise 523, 1050 Brussels, Belgium",
                },
                {
                  name: "primaryPhone",
                  type: "text",
                  defaultValue: "+32 470 20 45 12",
                },
                {
                  name: "secondaryPhone",
                  type: "text",
                  admin: {
                    description:
                      "Optional second phone under Contact Number. Empty = hide.",
                  },
                },
                {
                  name: "addressFieldLabel",
                  type: "text",
                  defaultValue: "Address",
                  admin: {
                    description:
                      'Label above the address block (e.g. "Address").',
                  },
                },
                {
                  name: "phoneFieldLabel",
                  type: "text",
                  defaultValue: "Contact Number",
                  admin: {
                    description: "Label above phone numbers.",
                  },
                },
                {
                  name: "emailFieldLabel",
                  type: "text",
                  defaultValue: "Email",
                  admin: {
                    description: "Label above the email.",
                  },
                },
                {
                  name: "wordmark",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Large footer brand wordmark. Leave empty for the built-in PNG.",
                  },
                },
                {
                  name: "wordmarkAlt",
                  type: "text",
                  admin: {
                    description:
                      "Optional alt text for the wordmark. Leave empty if decorative.",
                  },
                },
                {
                  name: "navLinks",
                  type: "array",
                  labels: { singular: "Footer link", plural: "Footer links" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                  },
                  defaultValue: [
                    { label: "HOME", href: "/" },
                    { label: "INSIGHTS", href: "/insights/" },
                    { label: "CAREER", href: "/career/" },
                    { label: "CONTACT US", href: "/contact-us/" },
                    { label: "PRIVACY & COOKIES", href: "/privacy-policy/" },
                  ],
                  fields: [
                    { name: "label", type: "text", required: true },
                    { name: "href", type: "text", required: true },
                  ],
                },
              ],
            },
            {
              name: "notFound",
              type: "group",
              label: "404 page",
              admin: {
                description:
                  "Shown when a visitor hits a missing URL. Keeps header + footer from this layout.",
              },
              fields: [
                {
                  name: "heading",
                  type: "text",
                  defaultValue: "We couldn’t find that page",
                },
                {
                  name: "body",
                  type: "textarea",
                  defaultValue:
                    "The link may be out of date, or the page may have moved. Here are some places that might help.",
                },
                {
                  name: "primaryLabel",
                  type: "text",
                  defaultValue: "Back to home",
                },
                {
                  name: "primaryHref",
                  type: "text",
                  defaultValue: "/",
                },
                {
                  name: "secondaryLabel",
                  type: "text",
                  defaultValue: "Talk to us",
                },
                {
                  name: "secondaryHref",
                  type: "text",
                  defaultValue: "/contact-us/",
                },
                {
                  name: "suggestedLinks",
                  type: "array",
                  labels: {
                    singular: "Suggested link",
                    plural: "Suggested links",
                  },
                  admin: {
                    description: "“Popular pages” links under the buttons.",
                    initCollapsed: true,
                  },
                  defaultValue: [
                    { label: "Home", href: "/" },
                    { label: "Insights", href: "/insights/" },
                    { label: "Career", href: "/career/" },
                    { label: "Contact us", href: "/contact-us/" },
                    { label: "Privacy & cookies", href: "/privacy-policy/" },
                  ],
                  fields: [
                    { name: "label", type: "text", required: true },
                    { name: "href", type: "text", required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "SEO",
          description:
            "Site-wide search defaults and organization/social graph hints.",
          fields: [
            {
              name: "seoDefaults",
              type: "group",
              label: "SEO defaults",
              fields: [
                {
                  name: "defaultTitle",
                  type: "text",
                  defaultValue:
                    "Atcon — A trusted tech partner for business-led innovation",
                },
                {
                  name: "titleTemplate",
                  type: "text",
                  defaultValue: "%s — Atcon",
                },
                {
                  name: "defaultDescription",
                  type: "textarea",
                },
                {
                  name: "ogImage",
                  label: "Social share image",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Default Open Graph image (1200×630). Pages without their own share image use this.",
                  },
                },
                {
                  name: "ogHeading",
                  label: "Social share heading",
                  type: "text",
                  admin: {
                    description:
                      "Headline drawn on the auto-generated share card. Leave empty to reuse the default title.",
                  },
                },
                {
                  name: "siteName",
                  type: "text",
                  defaultValue: "Atcon",
                  admin: {
                    description:
                      "Short brand name for social cards (og:site_name) and structured data. Keep it short — the full legal name goes in Organization name below.",
                  },
                },
                {
                  name: "organizationName",
                  type: "text",
                  defaultValue: "Atcon Global",
                  admin: {
                    description: "Organization name for structured data / SEO.",
                  },
                },
                {
                  name: "organizationLogo",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Logo Google may show beside the brand in search results. Must be at least 112×112 and square, and must read on a WHITE background — a white or light logo will look blank there. Leave empty to fall back to the header logo.",
                  },
                },
                {
                  name: "linkedinUrl",
                  label: "LinkedIn URL",
                  type: "text",
                  admin: {
                    description: "Company LinkedIn URL (JSON-LD sameAs).",
                  },
                },
                {
                  name: "xUrl",
                  label: "X (Twitter) URL",
                  type: "text",
                  admin: {
                    description: "X / Twitter profile URL (JSON-LD sameAs).",
                  },
                },
                {
                  name: "twitterHandle",
                  type: "text",
                  admin: {
                    description: 'Twitter card site handle, e.g. "@atcon".',
                  },
                },
                {
                  name: "googleSiteVerification",
                  type: "text",
                  admin: {
                    description:
                      "Google Search Console verification token only (the content= value from the meta tag Google gives you — not the whole HTML tag).",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Notifications",
          description:
            "Who gets email when a visitor submits a form. Falls back to FORM_NOTIFY_TO env if empty.",
          fields: [
            {
              name: "notifications",
              type: "group",
              fields: [
                {
                  name: "formNotifyTo",
                  type: "array",
                  labels: {
                    singular: "Recipient",
                    plural: "Form alert recipients",
                  },
                  admin: {
                    description:
                      "Inbox emails for contact, career, solution wizard, and newsletter signups.",
                  },
                  fields: [
                    {
                      name: "email",
                      type: "email",
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Chatbot",
          description:
            "Optional site-wide chat widget. Off by default — nothing loads until you enable it and set a script URL. No hard-coded fallbacks on the public site.",
          fields: [
            {
              name: "chatbot",
              type: "group",
              fields: [
                {
                  name: "enabled",
                  type: "checkbox",
                  defaultValue: false,
                  label: "Load chatbot script",
                  admin: {
                    description:
                      "When off, visitors never load a chat widget — even if URLs are filled in.",
                  },
                },
                {
                  name: "scriptSrc",
                  type: "text",
                  label: "Script source URL",
                  admin: {
                    condition: (_, s) => Boolean(s?.enabled),
                    description:
                      "Required when enabled. Full URL to the widget.js (no default).",
                    placeholder: "https://example.com/widget.js",
                  },
                },
                {
                  name: "tenant",
                  type: "text",
                  label: "Tenant (data-tenant)",
                  admin: {
                    condition: (_, s) => Boolean(s?.enabled),
                    description: "Optional attribute on the script tag.",
                  },
                },
                {
                  name: "apiUrl",
                  type: "text",
                  label: "API URL (data-api)",
                  admin: {
                    condition: (_, s) => Boolean(s?.enabled),
                    description: "Optional attribute on the script tag.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Analytics",
          description:
            "Privacy-aware analytics. Toggles take effect on the next page load.",
          fields: [
            {
              name: "analytics",
              type: "group",
              fields: [
                {
                  type: "collapsible",
                  label: "Plausible Analytics (recommended)",
                  admin: { initCollapsed: false },
                  fields: [
                    {
                      name: "plausibleEnabled",
                      type: "checkbox",
                      label: "Enable Plausible",
                      defaultValue: false,
                    },
                    {
                      name: "plausibleDomain",
                      type: "text",
                      label: "Plausible site domain",
                      admin: {
                        condition: (_, siblingData) =>
                          Boolean(siblingData?.plausibleEnabled),
                      },
                    },
                    {
                      name: "plausibleScriptSrc",
                      type: "text",
                      label: "Script source URL",
                      defaultValue: "https://plausible.io/js/script.js",
                      admin: {
                        condition: (_, siblingData) =>
                          Boolean(siblingData?.plausibleEnabled),
                      },
                    },
                  ],
                },
                {
                  type: "collapsible",
                  label: "Google Analytics 4",
                  admin: { initCollapsed: true },
                  fields: [
                    {
                      name: "gaEnabled",
                      type: "checkbox",
                      label: "Enable Google Analytics 4",
                      defaultValue: false,
                    },
                    {
                      name: "gaMeasurementId",
                      type: "text",
                      label: "Measurement ID",
                      admin: {
                        placeholder: "G-XXXXXXXXXX",
                        condition: (_, siblingData) =>
                          Boolean(siblingData?.gaEnabled),
                      },
                      validate: (value: unknown, args: unknown) => {
                        const siblingData = (
                          args as
                            | { siblingData?: { gaEnabled?: boolean } }
                            | undefined
                        )?.siblingData;
                        if (!siblingData?.gaEnabled) return true;
                        if (!value)
                          return "Measurement ID is required when GA4 is enabled.";
                        if (
                          typeof value !== "string" ||
                          !/^G-[A-Z0-9]{4,}$/i.test(value)
                        )
                          return "Measurement ID must look like 'G-XXXXXXXX'.";
                        return true;
                      },
                    },
                  ],
                },
                {
                  type: "collapsible",
                  label: "Atcon built-in (self-hosted, free)",
                  admin: { initCollapsed: true },
                  fields: [
                    {
                      name: "atconAnalyticsEnabled",
                      type: "checkbox",
                      label: "Enable Atcon built-in analytics",
                      defaultValue: false,
                    },
                  ],
                },
                {
                  type: "collapsible",
                  label: "Privacy & cookie banner",
                  admin: { initCollapsed: false },
                  fields: [
                    {
                      name: "cookieConsentEnabled",
                      type: "checkbox",
                      label: "Show cookie consent banner",
                      defaultValue: false,
                    },
                    {
                      name: "cookieBannerBody",
                      type: "textarea",
                      defaultValue:
                        "We use cookies / analytics to understand how the site is used. You can accept or decline non-essential tracking.",
                      admin: {
                        condition: (_, s) => Boolean(s?.cookieConsentEnabled),
                      },
                    },
                    {
                      name: "cookieAcceptLabel",
                      type: "text",
                      defaultValue: "Accept",
                      admin: {
                        condition: (_, s) => Boolean(s?.cookieConsentEnabled),
                      },
                    },
                    {
                      name: "cookieDeclineLabel",
                      type: "text",
                      defaultValue: "Decline",
                      admin: {
                        condition: (_, s) => Boolean(s?.cookieConsentEnabled),
                      },
                    },
                    {
                      name: "respectDoNotTrack",
                      type: "checkbox",
                      label: "Respect 'Do Not Track' browser signal",
                      defaultValue: true,
                    },
                    {
                      name: "productionOnly",
                      type: "checkbox",
                      label: "Only load on production hosts",
                      defaultValue: true,
                    },
                    {
                      name: "debugLog",
                      type: "checkbox",
                      label: "Log analytics decisions to console",
                      defaultValue: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
