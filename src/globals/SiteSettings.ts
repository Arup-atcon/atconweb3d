import type { GlobalAfterChangeHook, GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";

const revalidateStaticPages: GlobalAfterChangeHook = ({ doc }) => {
  try {
    revalidatePath("/");
    revalidatePath("/career");
    revalidatePath("/contact-us");
    revalidatePath("/privacy-policy");
    revalidatePath("/insights");
    // Home page Framer JS bundle — patched with hero text from CMS.
    revalidatePath(
      "/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/3uK3CXKBNaQmyorORZhx0JieVhksGi_ZwFwhr511YqE.CFh7j26e.mjs",
    );
    // Shared-lib bundle (header + footer + contact info, loaded by all pages).
    revalidatePath(
      "/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/shared-lib.h-DFGwMv.mjs",
    );
    // Career page bundle.
    revalidatePath(
      "/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/9Tg_9GcXIR2rmm0Kd3ZuVBpwkuPJupXgtw-yZirp3rE.CT_Ngurp.mjs",
    );
    // Contact-us page bundle.
    revalidatePath(
      "/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/9C7BbYnucbO579Z6DUqfC2X8EXR4t5eaWd47CnDYH3A.B7hRvZiE.mjs",
    );
    // Privacy-policy page bundle.
    revalidatePath(
      "/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/qQS_bwBV2dzFseXfBye4fNzFD29DyZMJfEDhkulwfEs.CGkj82B8.mjs",
    );
  } catch {
    // Hook may run outside a Next.js request (CLI / migration / seed).
  }
  return doc;
};

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: {
    description:
      "Global site configuration: footer copy, navigation, social links, and analytics.",
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateStaticPages],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General",
          description: "Header + footer text that appears on every page. Saves are patched into Framer's shared bundle and applied across all routes.",
          fields: [
            {
              name: "footerEmail",
              type: "email",
              admin: {
                description:
                  "Email shown in the footer and used as the mailto link.",
              },
            },
            {
              name: "branding",
              type: "group",
              admin: {
                description:
                  "Footer call-to-action and header button text. Applies to all pages.",
              },
              fields: [
                {
                  name: "headerCta",
                  type: "text",
                  maxLength: 20,
                  admin: {
                    description:
                      "Right-side header button. Keep ≤ 20 chars to avoid wrapping. Leave blank to keep \"Let's talk\".",
                  },
                },
                {
                  name: "footerEyebrow",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    description:
                      "Small label above the footer heading (CSS uppercases it). Leave blank to keep \"Let's BUILD Your Digital Future\".",
                  },
                },
                {
                  name: "footerCtaButton",
                  type: "text",
                  maxLength: 40,
                  admin: {
                    description:
                      "Pill button below the footer heading. Keep ≤ 40 chars. Leave blank to keep \"Coffee's on us, let's talk\".",
                  },
                },
              ],
            },
            {
              name: "contact",
              type: "group",
              admin: {
                description:
                  "Contact details shown in the footer and on the Contact Us page.",
              },
              fields: [
                {
                  name: "address",
                  type: "text",
                  admin: {
                    description:
                      "Street address line — replaces 'Avenue Louise 523, 1050 Brussels, Belgium' wherever it appears.",
                  },
                },
                {
                  name: "primaryPhone",
                  type: "text",
                  admin: {
                    description:
                      "Primary phone — replaces '+32 470 20 45 12' wherever it appears.",
                  },
                },
                {
                  name: "secondaryPhone",
                  type: "text",
                  admin: {
                    description:
                      "Secondary phone — replaces '+1 890 123-52-61' wherever it appears.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "SEO",
          description:
            "Per-page title and meta description. Leave blank to keep the current value baked into the static HTML.",
          fields: [
            {
              name: "homeSeo",
              type: "group",
              label: "Home (/)",
              fields: [
                { name: "title", type: "text" },
                { name: "description", type: "textarea" },
              ],
            },
            {
              name: "careerSeo",
              type: "group",
              label: "Career (/career)",
              fields: [
                { name: "title", type: "text" },
                { name: "description", type: "textarea" },
              ],
            },
            {
              name: "contactSeo",
              type: "group",
              label: "Contact (/contact-us)",
              fields: [
                { name: "title", type: "text" },
                { name: "description", type: "textarea" },
              ],
            },
            {
              name: "privacyPolicySeo",
              type: "group",
              label: "Privacy policy (/privacy-policy)",
              fields: [
                { name: "title", type: "text" },
                { name: "description", type: "textarea" },
              ],
            },
          ],
        },
        {
          label: "Insights page",
          description:
            "Copy for the /insights page newsletter and resources sections. Leave any field blank to keep the current text.",
          fields: [
            {
              name: "newsletter",
              type: "group",
              fields: [
                { name: "heading", type: "text", maxLength: 40, admin: { description: "Default: \"Stay Informed\"" } },
                { name: "lead", type: "textarea", maxLength: 200, admin: { description: "Default: \"Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.\"" } },
                { name: "placeholder", type: "text", maxLength: 40, admin: { description: "Default: \"your.email@company.com\"" } },
                { name: "submitLabel", type: "text", maxLength: 20, admin: { description: "Default: \"Subscribe\"" } },
                { name: "note", type: "text", maxLength: 80, admin: { description: "Default: \"No spam. Unsubscribe anytime.\"" } },
              ],
            },
            {
              name: "resources",
              type: "group",
              fields: [
                { name: "eyebrow", type: "text", maxLength: 30, admin: { description: "Default: \"RESOURCES\"" } },
                { name: "heading", type: "text", maxLength: 60, admin: { description: "Default: \"Explore Our Resources\"" } },
                { name: "lead", type: "textarea", maxLength: 200, admin: { description: "Default: \"Dive deeper into insights, tools, and guides to help you navigate the digital landscape\"" } },
                { name: "cardCta", type: "text", maxLength: 20, admin: { description: "Per-card button label. Default: \"Download\"" } },
              ],
            },
          ],
        },
        {
          label: "Home page",
          description:
            "Home page content. All fields below are CMS-editable via Framer JS bundle patching — Framer's React renders YOUR values from first paint with no flash.",
          fields: [
            {
              name: "home",
              type: "group",
              fields: [
                { name: "heroTitle", type: "textarea", maxLength: 120, admin: { description: "Home page hero headline. Default: \"A trusted tech partner for business-led innovation.\"" } },
                { name: "heroSubtitle1", type: "textarea", maxLength: 140, admin: { description: "First line of hero subtitle. Default: \"We partner with ambitious businesses to remove complexity, automate intelligently,\"" } },
                { name: "heroSubtitle2", type: "textarea", maxLength: 140, admin: { description: "Second line of hero subtitle. Default: \"and build scalable digital systems that support long-term growth.\"" } },
                { name: "ctaPrimaryLabel", type: "text", maxLength: 30, admin: { description: "White pill button. Default: \"Start a Conversation\"" } },
                { name: "ctaSecondaryLabel", type: "text", maxLength: 30, admin: { description: "Outlined button. Default: \"See How We Work\"" } },
                { name: "trustedEyebrow", type: "text", maxLength: 80, admin: { description: "Eyebrow above logos strip. Default: \"Trusted by brands shaping the world\"" } },
                { name: "service4Title", type: "text", maxLength: 30, admin: { description: "Service card title. Default: \"Build an app\"" } },
                { name: "service5Title", type: "text", maxLength: 30, admin: { description: "Service card title. Default: \"Automate Operations\"" } },
                { name: "processStep1", type: "textarea", maxLength: 120, admin: { description: "Default: \"Co-create solutions that align with your strategic goals\"" } },
                { name: "processStep2", type: "textarea", maxLength: 120, admin: { description: "Default: \"Build and deploy with transparent milestones and accountability\"" } },
                { name: "processStep3", type: "textarea", maxLength: 120, admin: { description: "Default: \"Continuously improve and scale based on real-world results\"" } },
                { name: "pillarDeepPartnerships", type: "text", maxLength: 30, admin: { description: "Default: \"Deep Partnerships\"" } },
                { name: "testimonialsHeading", type: "text", maxLength: 60, admin: { description: "Testimonials section heading (CSS may uppercase it). Default: \"WHAT PEOPLE HAVE TO SAY\"" } },
                { name: "service5Description", type: "textarea", maxLength: 140, admin: { description: "Description for the \"Automate Operations\" service card. Default: \"Reduce friction and manual effort intelligently.\"" } },
                { name: "growthHeading", type: "text", maxLength: 80, admin: { description: "Section heading above the problem grid. Default: \"GROWTH CREATES COMPLEXITY.\"" } },
                { name: "problem01Label", type: "text", maxLength: 40, admin: { description: "Problem 01 label. Default: \"Too Many Tools\". NOTE: replacing this also affects Problem 03 because Framer's bundle uses it as the shared component default for both." } },
                { name: "problem02Label", type: "text", maxLength: 40, admin: { description: "Problem 02 label. Default: \"Too Many Opinions\"" } },
                { name: "problem04Label", type: "text", maxLength: 40, admin: { description: "Problem 04 label. Default: \"Not enough Ownership\"" } },
                { name: "atconGapBody", type: "textarea", maxLength: 400, admin: { description: "Body copy under \"THIS IS WHERE ATCON COMES IN\". Default: \"We sit between strategy and execution. Most technology challenges fall into a gap too technical for business consultants, too strategic for dev teams. That's where ATCON operates.\"" } },
                { name: "whatWeOfferHeading", type: "text", maxLength: 60, admin: { description: "Section heading for the services row. Default: \"WHAT WE OFFER?\"" } },
                { name: "whatWeOfferSubline", type: "text", maxLength: 80, admin: { description: "Subline under WHAT WE OFFER. Default: \"Offering a complete range of tech solution\"" } },
                { name: "pillar2Title", type: "text", maxLength: 40, admin: { description: "Pillar 2 title. Default: \"Simplify Technology\"" } },
                { name: "pillar2Description", type: "textarea", maxLength: 140, admin: { description: "Pillar 2 description. Default: \"Create structural clarity across systems and vendors.\"" } },
                { name: "pillar3Title", type: "text", maxLength: 40, admin: { description: "Pillar 3 title. Default: \"Embed Technology Partnership\"" } },
                { name: "pillar3Description", type: "textarea", maxLength: 140, admin: { description: "Pillar 3 description. Default: \"Provide accountable leadership and execution oversight.\"" } },
                { name: "pillar4Title", type: "text", maxLength: 40, admin: { description: "Pillar 4 title. Default: \"Scale Digital Systems\"" } },
                { name: "pillar4Description", type: "textarea", maxLength: 140, admin: { description: "Pillar 4 description. Default: \"Design architecture that evolves with growth.\"" } },
                { name: "pillar5Title", type: "text", maxLength: 40, admin: { description: "Pillar 5 title. Default: \"Structure Data Intelligence\"" } },
                { name: "pillar5Description", type: "textarea", maxLength: 140, admin: { description: "Pillar 5 description. Default: \"Turn fragmented data into reliable decision support.\"" } },
                { name: "pillar1Description", type: "textarea", maxLength: 160, admin: { description: "Pillar 1 (Deep Partnerships) description — pairs with pillarDeepPartnerships. Default: \"Long-term collaboration built on trust, ownership, and shared success.\"" } },
                { name: "stat1Prefix", type: "text", maxLength: 40, admin: { description: "Stat 1 first line. Default: \"Client Satisfaction\"" } },
                { name: "stat1Suffix", type: "text", maxLength: 40, admin: { description: "Stat 1 second line. Default: \"& Retention\"" } },
                { name: "stat2Prefix", type: "text", maxLength: 40, admin: { description: "Stat 2 first line. Default: \"Technology Partners\"" } },
                { name: "stat2Suffix", type: "text", maxLength: 40, admin: { description: "Stat 2 second line. Default: \"in our Network\"" } },
                { name: "stat3Prefix", type: "text", maxLength: 40, admin: { description: "Stat 3 first line. Default: \"Software Projects\"" } },
                { name: "stat3Suffix", type: "text", maxLength: 40, admin: { description: "Stat 3 second line. Default: \"Co Delivered\"" } },
                { name: "stat4Prefix", type: "text", maxLength: 40, admin: { description: "Stat 4 first line. Default: \"Years navigating\"" } },
                { name: "stat4Suffix", type: "text", maxLength: 40, admin: { description: "Stat 4 second line. Default: \"Expertise\"" } },
              ],
            },
            {
              name: "tailoredSolution",
              type: "group",
              label: "Custom Strategy / Tailored Solution card",
              admin: {
                description: "5-step questionnaire card on the home page. Text labels only — the option labels themselves are state-keys and must stay in sync with the wizard's recommendation logic, so they are not CMS-editable.",
              },
              fields: [
                { name: "eyebrow", type: "text", maxLength: 60, admin: { description: "Small eyebrow above the headline. Default: \"CUSTOM STRATEGY\"" } },
                { name: "headingLine1", type: "text", maxLength: 60, admin: { description: "First line of the headline (with trailing space). Default: \"Discover \"" } },
                { name: "headingLine2", type: "text", maxLength: 60, admin: { description: "Second line of the headline. Default: \"your tailored solution\"" } },
                { name: "step1Title", type: "text", maxLength: 120, admin: { description: "Step 1 question. Default: \"What's your primary business challenge?\"" } },
                { name: "step2Title", type: "text", maxLength: 120, admin: { description: "Step 2 question. Default: \"What's your preferred timeline?\"" } },
                { name: "step3Title", type: "text", maxLength: 120, admin: { description: "Step 3 question. Default: \"What's your team size?\"" } },
                { name: "step4Title", type: "text", maxLength: 120, admin: { description: "Step 4 question. Default: \"What's your budget range?\"" } },
                { name: "step5Title", type: "text", maxLength: 120, admin: { description: "Step 5 (contact) heading. Default: \"Let's connect\"" } },
                { name: "optionsSubtitle", type: "text", maxLength: 200, admin: { description: "Shared subtitle for steps 1–4. Default: \"Select the option that best describes your situation\"" } },
                { name: "step5Subtitle", type: "text", maxLength: 200, admin: { description: "Subtitle for step 5. Default: \"Share your details to receive your personalized recommendation\"" } },
              ],
            },
          ],
        },
        {
          label: "Career page",
          description: "Career page hero + value-props copy. CMS-editable via Framer JS bundle patching.",
          fields: [
            {
              name: "careerHero",
              type: "group",
              fields: [
                { name: "title", type: "textarea", maxLength: 120, admin: { description: "Default: \"Work With People Who Solve Real Problems.\"" } },
                { name: "subtitle", type: "textarea", maxLength: 200, admin: { description: "Default: \"We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.\"" } },
                { name: "ctaPrimaryLabel", type: "text", maxLength: 30, admin: { description: "Default: \"Join Us\"" } },
                { name: "ctaSecondaryLabel", type: "text", maxLength: 30, admin: { description: "Default: \"See Opportunities\"" } },
              ],
            },
            {
              name: "careerContent",
              type: "group",
              fields: [
                { name: "valueProp1", type: "text", maxLength: 80, admin: { description: "Default: \"A network of like-minded professionals\"" } },
                { name: "valueProp2Title", type: "text", maxLength: 40, admin: { description: "Default: \"Senior Experts\"" } },
                { name: "valueProp2Body", type: "textarea", maxLength: 140, admin: { description: "Default: \"People who can think, advise, and deliver.\"" } },
                { name: "valueProp3", type: "text", maxLength: 80, admin: { description: "Default: \"Think in systems, not tasks\"" } },
              ],
            },
          ],
        },
        {
          label: "Contact page",
          description: "Contact page hero + intro copy. CMS-editable via Framer JS bundle patching.",
          fields: [
            {
              name: "contactHero",
              type: "group",
              fields: [
                { name: "title", type: "textarea", maxLength: 120, admin: { description: "Default: \"Let's Simplify What's Slowing You Down\"" } },
                { name: "subtitle", type: "textarea", maxLength: 200, admin: { description: "Default: \"If operational complexity is increasing and your systems aren't keeping up, let's talk.\"" } },
              ],
            },
            {
              name: "contactContent",
              type: "group",
              fields: [
                { name: "introHeading", type: "text", maxLength: 60, admin: { description: "Default: \"WHo we work with\"" } },
                { name: "introBody", type: "textarea", maxLength: 240, admin: { description: "Default: \"We work best with leaders who see the gap between where they are and where they need to be and are serious about closing it.\"" } },
              ],
            },
          ],
        },
        {
          label: "Privacy page",
          description: "Privacy policy page metadata. Body text remains in the Framer export.",
          fields: [
            {
              name: "privacyContent",
              type: "group",
              fields: [
                { name: "lastUpdated", type: "text", maxLength: 60, admin: { description: "Default: \"Last updated 21/01/2026\"" } },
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
