import type { GlobalConfig } from "payload";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: {
    description:
      "Global site configuration: footer copy, navigation, social links, and analytics.",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General",
          description: "Site identity, footer, navigation, and social links.",
          fields: [
            { name: "companyName", type: "text", defaultValue: "Atcon" },
            {
              name: "footerEmail",
              type: "email",
              admin: {
                description:
                  "Email displayed in the footer 'Get in touch' block.",
              },
            },
            {
              name: "navigation",
              type: "array",
              labels: { singular: "Nav link", plural: "Nav links" },
              fields: [
                { name: "label", type: "text", required: true },
                { name: "href", type: "text", required: true },
              ],
            },
            {
              name: "socialLinks",
              type: "array",
              labels: { singular: "Social link", plural: "Social links" },
              fields: [
                { name: "platform", type: "text", required: true },
                { name: "url", type: "text", required: true },
              ],
            },
          ],
        },
        {
          label: "Analytics",
          description:
            "Privacy-aware analytics providers. Toggles take effect on the next page load — no code deploy needed.",
          fields: [
            {
              name: "analytics",
              type: "group",
              admin: {
                description:
                  "Configure one or more analytics providers. Each provider is opt-in via its own checkbox.",
              },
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
                      admin: {
                        description:
                          "Lightweight, privacy-friendly, cookie-less analytics. No GDPR banner needed in the EU.",
                      },
                    },
                    {
                      name: "plausibleDomain",
                      type: "text",
                      label: "Plausible site domain",
                      admin: {
                        description:
                          "The site domain as configured in your Plausible account (e.g. atconglobal.com). Required when enabled.",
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
                        description:
                          "Advanced — leave default unless self-hosting or using a feature variant (e.g. script.outbound-links.js to track outbound clicks).",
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
                      admin: {
                        description:
                          "Adds gtag.js. Requires a cookie consent banner in EU/UK if you also enable advertising features.",
                      },
                    },
                    {
                      name: "gaMeasurementId",
                      type: "text",
                      label: "Measurement ID",
                      admin: {
                        description:
                          "Starts with 'G-'. Find it in your GA4 property → Admin → Data Streams.",
                        placeholder: "G-XXXXXXXXXX",
                        condition: (_, siblingData) =>
                          Boolean(siblingData?.gaEnabled),
                      },
                      validate: (value: unknown, args: unknown) => {
                        const siblingData = (args as { siblingData?: { gaEnabled?: boolean } } | undefined)?.siblingData;
                        if (!siblingData?.gaEnabled) return true;
                        if (!value) return "Measurement ID is required when GA4 is enabled.";
                        if (typeof value !== "string" || !/^G-[A-Z0-9]{4,}$/i.test(value))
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
                      admin: {
                        description:
                          "Records pageviews into your own Postgres. View aggregated stats at /stats (login required). $0/mo, no third-party. Privacy-friendly — stores only a daily-rotating salted hash, never raw IPs.",
                      },
                    },
                  ],
                },
                {
                  type: "collapsible",
                  label: "Privacy & behavior",
                  admin: { initCollapsed: true },
                  fields: [
                    {
                      name: "cookieConsentEnabled",
                      type: "checkbox",
                      label: "Show cookie consent banner",
                      defaultValue: false,
                      admin: {
                        description:
                          "When on, visitors see a consent banner and analytics scripts only load after they click Accept. Plausible is cookie-less and does not legally require consent — leave off if Plausible is your only provider.",
                      },
                    },
                    {
                      name: "respectDoNotTrack",
                      type: "checkbox",
                      label: "Respect 'Do Not Track' browser signal",
                      defaultValue: true,
                      admin: {
                        description:
                          "Skip loading any analytics scripts when the visitor's browser sends Do-Not-Track.",
                      },
                    },
                    {
                      name: "productionOnly",
                      type: "checkbox",
                      label: "Only load on production hosts",
                      defaultValue: true,
                      admin: {
                        description:
                          "Skip loading on localhost, 127.0.0.1, and *.local hosts. Keeps dev traffic out of your stats.",
                      },
                    },
                    {
                      name: "debugLog",
                      type: "checkbox",
                      label: "Log analytics decisions to console",
                      defaultValue: false,
                      admin: {
                        description:
                          "Useful while wiring things up. Prints which providers loaded and which were skipped (and why).",
                      },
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
