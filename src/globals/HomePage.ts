import type { GlobalAfterChangeHook, GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";
import { pageBlocks } from "../blocks";
import { isEditor } from "../access/roles";
import { seoSharedFields } from "../fields/seo";
import {
  livePreviewBreakpoints,
  livePreviewDocView,
} from "../lib/livePreviewTab";
import {
  buildGlobalPreviewUrl,
  buildGlobalPreviewUrlFromReq,
} from "../lib/preview";
import {
  DEFAULT_BUDGETS,
  DEFAULT_CHALLENGES,
  DEFAULT_TEAM_SIZES,
  DEFAULT_TIMELINES,
} from "../lib/solution-wizard-defaults";

// With drafts enabled, afterChange fires on every autosave too. Only bust the
// home page cache when the PUBLISHED content changes — pure draft autosaves
// leave the live site untouched. Wrapped in try/catch because the hook can
// also fire outside a Next.js request (CLI seed / migration).
const revalidateHome: GlobalAfterChangeHook = ({ doc }) => {
  if (doc?._status !== "published") return doc;
  try {
    revalidatePath("/");
  } catch {
    /* running outside a Next.js request context */
  }
  return doc;
};

export const HomePage: GlobalConfig = {
  slug: "home-page",
  label: "Home Page",
  admin: {
    group: "Pages",
    description:
      "All content on the home page (/), section by section. Case-study rows come from the Case Studies collection and testimonial quotes from the Testimonials collection — this global holds those sections' headings.",
    preview: ({ req }) => buildGlobalPreviewUrlFromReq(req, "home-page"),
    livePreview: {
      url: ({ req }) => buildGlobalPreviewUrlFromReq(req, "home-page"),
      breakpoints: livePreviewBreakpoints,
    },
    components: { views: { edit: livePreviewDocView } },
  },
  access: {
    read: () => true,
    update: isEditor,
  },
  versions: {
    drafts: {
      autosave: { interval: 1500 },
    },
    max: 50,
  },
  hooks: {
    afterChange: [revalidateHome],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          description:
            "The full-screen opening section: headline, subtitle, the two buttons, and the client-logo strip at the bottom.",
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
                    "A trusted tech partner for business-led innovation.",
                  admin: {
                    description:
                      "Big hero headline — the first thing visitors read.",
                  },
                },
                {
                  name: "subtitle",
                  type: "textarea",
                  required: true,
                  defaultValue:
                    "We partner with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems that support long-term growth.",
                  admin: {
                    description:
                      "Sentence under the headline. Write it as one full sentence — the design wraps it automatically.",
                  },
                },
                {
                  name: "primaryCta",
                  type: "group",
                  label: "Primary button",
                  admin: {
                    description: "The filled (white) hero button.",
                  },
                  fields: [
                    {
                      name: "label",
                      type: "text",
                      required: true,
                      defaultValue: "Start a Conversation",
                      admin: { description: "Button text." },
                    },
                    {
                      name: "href",
                      type: "text",
                      required: true,
                      defaultValue: "/contact-us/",
                      admin: {
                        description:
                          'Where the button goes — an internal path like "/contact-us/" or an on-page anchor like "#case-studies".',
                      },
                    },
                  ],
                },
                {
                  name: "secondaryCta",
                  type: "group",
                  label: "Secondary button",
                  admin: {
                    description: "The outlined hero button.",
                  },
                  fields: [
                    {
                      name: "label",
                      type: "text",
                      required: true,
                      defaultValue: "See How We Work",
                      admin: { description: "Button text." },
                    },
                    {
                      name: "href",
                      type: "text",
                      required: true,
                      defaultValue: "#how-we-work",
                      admin: {
                        description:
                          'Where the button goes — an on-page anchor like "#how-we-work" or an internal path.',
                      },
                    },
                  ],
                },
                {
                  name: "video",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Optional background video for the home hero only. Leave empty to use the site-wide hero video from Site Settings → General.",
                  },
                },
              ],
            },
            {
              name: "trustedBy",
              type: "group",
              label: "Trusted-by logo strip",
              admin: {
                description:
                  "The scrolling client-logo ticker at the bottom of the hero.",
              },
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  defaultValue: "Trusted by brands shaping the world",
                  admin: {
                    description:
                      "Short line above the logo ticker, between the two horizontal rules.",
                  },
                },
                {
                  name: "logos",
                  type: "array",
                  labels: { singular: "Logo", plural: "Logos" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      "Client logos in the ticker, looping left to right. Upload light/white logo files — they sit on the dark hero video. Drag to reorder.",
                  },
                  fields: [
                    {
                      name: "image",
                      type: "upload",
                      relationTo: "media",
                      required: true,
                      admin: {
                        description:
                          "The logo file (SVG or PNG with transparency works best).",
                      },
                    },
                    {
                      name: "name",
                      type: "text",
                      required: true,
                      admin: {
                        description:
                          "Company name — used as the image's accessible label, not shown visually.",
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Problems",
          description:
            'The "Growth creates complexity" section: four problem cards with animated illustrations.',
          fields: [
            {
              name: "problems",
              type: "group",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "GROWTH CREATES COMPLEXITY.",
                  admin: {
                    description: "Small label above the section heading.",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue:
                    "Technology isn’t the problem, unclear direction is",
                  admin: { description: "Section heading." },
                },
                {
                  name: "items",
                  type: "array",
                  labels: { singular: "Problem card", plural: "Problem cards" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      'The problem cards. Each card shows "Problem 01", "Problem 02", … generated automatically from its position — drag to reorder and the numbering follows.',
                  },
                  defaultValue: [
                    { title: "Too Many Tools", illustration: "tools" },
                    { title: "Too Many Opinions", illustration: "opinions" },
                    { title: "Too Many Vendors", illustration: "vendors" },
                    {
                      title: "Not enough Ownership",
                      illustration: "ownership",
                    },
                  ],
                  fields: [
                    {
                      name: "title",
                      type: "text",
                      required: true,
                      admin: {
                        description: 'Card title, e.g. "Too Many Tools".',
                      },
                    },
                    {
                      name: "illustration",
                      type: "select",
                      required: true,
                      options: [
                        { label: "Tools", value: "tools" },
                        { label: "Opinions", value: "opinions" },
                        { label: "Vendors", value: "vendors" },
                        { label: "Ownership", value: "ownership" },
                      ],
                      admin: {
                        description:
                          "Which of the four built-in animated illustrations the card shows. Used unless a custom animation is uploaded below.",
                      },
                    },
                    {
                      name: "animation",
                      type: "upload",
                      relationTo: "media",
                      admin: {
                        description:
                          "Optional Lottie animation (.json) that overrides the built-in illustration for this card. Leave empty to keep the built-in one.",
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Statement",
          description:
            'The pinned "THIS IS WHERE ATCON COMES IN" section with the word-by-word reveal paragraph.',
          fields: [
            {
              name: "statement",
              type: "group",
              fields: [
                {
                  name: "lead",
                  type: "text",
                  required: true,
                  defaultValue: "THIS IS WHERE ATCON COMES IN",
                  admin: {
                    description:
                      "The short lead line shown before the reveal paragraph.",
                  },
                },
                {
                  name: "highlight",
                  type: "text",
                  defaultValue: "ATCON",
                  admin: {
                    description:
                      "A word inside the lead line to render with the gradient effect. Must match a word in the lead exactly; leave empty for no highlight.",
                  },
                },
                {
                  name: "body",
                  type: "textarea",
                  required: true,
                  defaultValue:
                    "We sit between strategy and execution. Most technology challenges fall into a gap too technical for business consultants, too strategic for dev teams. That’s where ATCON operates.",
                  admin: {
                    description:
                      "The paragraph that reveals word by word as visitors scroll.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Services",
          description:
            'The "What we offer" bento grid of service cards with animated mini-graphics.',
          fields: [
            {
              name: "services",
              type: "group",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "WHAT WE OFFER?",
                  admin: {
                    description: "Small label above the section heading.",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue: "Offering a complete range of tech solution",
                  admin: { description: "Section heading." },
                },
                {
                  name: "buildAppLabel",
                  type: "text",
                  defaultValue: "Build an app",
                  admin: {
                    description:
                      'The prompt text typed inside the mock UI on the "Scale Digital Systems" card.',
                  },
                },
                {
                  name: "cards",
                  type: "array",
                  maxRows: 5,
                  labels: { singular: "Service card", plural: "Service cards" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      "The five service cards, in display order. The design expects two wide cards (610×415) on the first row, then three tall cards (400×491) on the second row — the middle tall card sits lower than its neighbours.",
                  },
                  defaultValue: [
                    {
                      title: "Simplify Technology",
                      description:
                        "Create structural clarity across systems and vendors.",
                      mini: "simplify",
                      layout: "wide",
                      reveal: "fromLeft",
                    },
                    {
                      title: "Embed Technology Partnership",
                      description:
                        "Provide accountable leadership and execution oversight.",
                      mini: "embed",
                      layout: "wide",
                      reveal: "fromRight",
                    },
                    {
                      title: "Structure Data Intelligence",
                      description:
                        "Turn fragmented data into reliable decision support.",
                      mini: "data",
                      layout: "tall",
                      column: "data",
                      reveal: "fromLeft",
                    },
                    {
                      title: "Scale Digital Systems",
                      description:
                        "Design architecture that evolves with growth.",
                      mini: "scale",
                      layout: "tall",
                      column: "scale",
                      reveal: "fromUp",
                    },
                    {
                      title: "Automate Operations",
                      description:
                        "Reduce friction and manual effort intelligently.",
                      mini: "automate",
                      layout: "tall",
                      column: "automate",
                      reveal: "fromRight",
                    },
                  ],
                  fields: [
                    {
                      name: "title",
                      type: "text",
                      required: true,
                      admin: { description: "Card title." },
                    },
                    {
                      name: "description",
                      type: "textarea",
                      required: true,
                      admin: {
                        description: "One short sentence under the title.",
                      },
                    },
                    {
                      name: "mini",
                      type: "select",
                      required: true,
                      options: [
                        { label: "Simplify / untangle", value: "simplify" },
                        { label: "Embedded partnership", value: "embed" },
                        { label: "Data intelligence", value: "data" },
                        { label: "Scaling systems", value: "scale" },
                        { label: "Automation", value: "automate" },
                      ],
                      admin: {
                        description:
                          "Which built-in animated mini-graphic the card shows. These five artworks are the ones implemented in the design.",
                      },
                    },
                    {
                      name: "layout",
                      type: "select",
                      required: true,
                      options: [
                        { label: "Wide — 610×415 (row 1)", value: "wide" },
                        { label: "Tall — 400×491 (row 2)", value: "tall" },
                      ],
                      admin: {
                        description:
                          "Card shape. The design uses two wide cards on the first row and three tall cards on the second.",
                      },
                    },
                    {
                      name: "column",
                      type: "select",
                      options: [
                        { label: "Data column", value: "data" },
                        {
                          label: "Scale column (offset lower)",
                          value: "scale",
                        },
                        { label: "Automate column", value: "automate" },
                      ],
                      admin: {
                        description:
                          'Which of the three tall-column styles to use — only applies to "Tall" cards. The Scale column is the middle one, offset downward.',
                      },
                    },
                    {
                      name: "reveal",
                      type: "select",
                      required: true,
                      defaultValue: "fromUp",
                      options: [
                        { label: "Slide in from the left", value: "fromLeft" },
                        {
                          label: "Slide in from the right",
                          value: "fromRight",
                        },
                        { label: "Slide in from above", value: "fromUp" },
                      ],
                      admin: {
                        description:
                          "Direction the card slides in from when it scrolls into view.",
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Process",
          description:
            'The "How we work" section: the numbered steps along the gradient timeline.',
          fields: [
            {
              name: "process",
              type: "group",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "How We Work",
                  admin: {
                    description: "Small label above the section heading.",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue:
                    "A partnership approach that ensures your success at every step",
                  admin: { description: "Section heading." },
                },
                {
                  name: "steps",
                  type: "array",
                  labels: { singular: "Step", plural: "Steps" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      'The steps down the timeline, in order. Each shows "Step 1", "Step 2", … generated automatically from its position.',
                  },
                  defaultValue: [
                    {
                      title: "Understand",
                      description:
                        "We dive deep into your business challenges and objectives",
                    },
                    {
                      title: "Design",
                      description:
                        "Co-create solutions that align with your strategic goals",
                    },
                    {
                      title: "Deliver",
                      description:
                        "Build and deploy with transparent milestones and accountability",
                    },
                    {
                      title: "Optimize",
                      description:
                        "Continuously improve and scale based on real-world results",
                    },
                  ],
                  fields: [
                    {
                      name: "title",
                      type: "text",
                      required: true,
                      admin: {
                        description: 'Step name, e.g. "Understand".',
                      },
                    },
                    {
                      name: "description",
                      type: "textarea",
                      required: true,
                      admin: {
                        description: "One-line explanation of the step.",
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Trust",
          description:
            'The dark "Why trust us" band with the scrolling ticker of value cards.',
          fields: [
            {
              name: "trust",
              type: "group",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "WHY TRUST US?",
                  admin: {
                    description: "Small label above the section heading.",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue: "Where design meets reliable engineering",
                  admin: { description: "Section heading." },
                },
                {
                  name: "cards",
                  type: "array",
                  labels: { singular: "Trust card", plural: "Trust cards" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      "Cards in the scrolling ticker, looping in this order. Drag to reorder.",
                  },
                  defaultValue: [
                    {
                      icon: "handshake",
                      title: "Deep Partnerships",
                      description:
                        "Long-term collaboration built on trust, ownership, and shared success.",
                    },
                    {
                      icon: "compass",
                      title: "Clarity Over Complexity",
                      description:
                        "We simplify the complex to deliver clear, actionable direction.",
                    },
                    {
                      icon: "target",
                      title: "Outcome-Led Delivery",
                      description:
                        "Every solution is measured by tangible business impact.",
                    },
                    {
                      icon: "lightbulb",
                      title: "Innovation First",
                      description:
                        "We apply forward-thinking tech to keep you ahead of change.",
                    },
                    {
                      icon: "shield",
                      title: "Security by Design",
                      description:
                        "Protection is engineered into every layer from day one.",
                    },
                    {
                      icon: "lightning",
                      title: "Agile Excellence",
                      description:
                        "Adaptive execution that moves fast without compromising quality.",
                    },
                  ],
                  fields: [
                    {
                      name: "icon",
                      type: "select",
                      required: true,
                      options: [
                        { label: "Handshake", value: "handshake" },
                        { label: "Compass", value: "compass" },
                        { label: "Target", value: "target" },
                        { label: "Lightbulb", value: "lightbulb" },
                        { label: "Shield", value: "shield" },
                        { label: "Lightning", value: "lightning" },
                      ],
                      admin: {
                        description: "Which built-in icon the card shows.",
                      },
                    },
                    {
                      name: "title",
                      type: "text",
                      required: true,
                      admin: { description: "Card title." },
                    },
                    {
                      name: "description",
                      type: "textarea",
                      required: true,
                      admin: {
                        description: "One short sentence under the title.",
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Impact",
          description:
            'The "Our impact" section: the four stat cards plus the two closing paragraphs.',
          fields: [
            {
              name: "impact",
              type: "group",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "Our Impact",
                  admin: {
                    description: "Small label above the section heading.",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue: "Our proven performance indicators",
                  admin: { description: "Section heading." },
                },
                {
                  name: "stats",
                  type: "array",
                  labels: { singular: "Stat", plural: "Stats" },
                  admin: {
                    components: {
                      RowLabel: "/components/ArrayRowLabel.tsx#ArrayRowLabel",
                    },
                    initCollapsed: true,
                    description:
                      "The stat cards, shown left to right in this order. Drag to reorder.",
                  },
                  defaultValue: [
                    {
                      value: "98%",
                      captionLine1: "Client Satisfaction",
                      captionLine2: "& Retention",
                      cardHeight: 224,
                    },
                    {
                      value: "50+",
                      captionLine1: "Software Projects",
                      captionLine2: "Co Delivered",
                      cardHeight: 320,
                    },
                    {
                      value: "25+",
                      captionLine1: "Technology Partners",
                      captionLine2: "in our Network",
                      cardHeight: 282,
                    },
                    {
                      value: "10+",
                      captionLine1: "Years navigating",
                      captionLine2: "Expertise",
                      cardHeight: 398,
                    },
                  ],
                  fields: [
                    {
                      name: "value",
                      type: "text",
                      required: true,
                      admin: {
                        description: 'The big number, e.g. "98%" or "50+".',
                      },
                    },
                    {
                      name: "captionLine1",
                      type: "text",
                      required: true,
                      admin: {
                        description:
                          'First caption line under the number, e.g. "Client Satisfaction".',
                      },
                    },
                    {
                      name: "captionLine2",
                      type: "text",
                      admin: {
                        description:
                          'Optional second caption line, e.g. "& Retention".',
                      },
                    },
                    {
                      name: "cardHeight",
                      type: "number",
                      defaultValue: 224,
                      admin: {
                        description:
                          "px, desktop — the live skyline is 224/320/282/398.",
                      },
                    },
                  ],
                },
                {
                  name: "lead",
                  type: "textarea",
                  defaultValue:
                    "We’ve worked in complex enterprise environments where the stakes are high and the answers aren't obvious.",
                  admin: {
                    description: "The larger paragraph under the stat cards.",
                  },
                },
                {
                  name: "body",
                  type: "textarea",
                  defaultValue:
                    "Our clients range from venture-backed startups to established enterprises. What they have in common: a commitment to building technology that actually serves their business, not the other way around.",
                  admin: {
                    description: "The smaller paragraph after the lead.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Case studies",
          description:
            "Heading for the case-studies section. The rows themselves are managed in the Case Studies collection (published entries, in their drag-and-drop order).",
          fields: [
            {
              name: "caseStudiesSection",
              type: "group",
              label: "Case studies section",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "Case Studies",
                  admin: {
                    description: "Small label above the section heading.",
                  },
                },
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue: "Real results from real partnerships",
                  admin: { description: "Section heading." },
                },
                {
                  name: "ctaLabel",
                  label: "Button label",
                  type: "text",
                  defaultValue: "View case study",
                  admin: {
                    description: "Button label shown on every case-study row.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Testimonials",
          description:
            "Heading for the testimonials slider. The quotes themselves are managed in the Testimonials collection.",
          fields: [
            {
              name: "testimonialsSection",
              type: "group",
              label: "Testimonials section",
              fields: [
                {
                  name: "heading",
                  type: "text",
                  required: true,
                  defaultValue: "What people have to say",
                  admin: {
                    description:
                      "Section heading above the slider (the design may uppercase it).",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Wizard",
          description:
            'The multi-step "Discover your tailored solution" questionnaire — titles, options, recommendation packages, form labels, and result copy.',
          fields: [
            {
              name: "wizard",
              type: "group",
              fields: [
                {
                  name: "eyebrow",
                  type: "text",
                  required: true,
                  defaultValue: "CUSTOM Strategy",
                  admin: {
                    description: "Small label above the wizard heading.",
                  },
                },
                {
                  name: "heading",
                  type: "textarea",
                  required: true,
                  defaultValue: "Discover\nyour tailored solution",
                  admin: {
                    description:
                      "Wizard heading. Press Enter to force a line break — each line renders on its own row.",
                  },
                },
                {
                  name: "optionsSubtitle",
                  type: "text",
                  defaultValue:
                    "Select the option that best describes your situation",
                  admin: {
                    description: "Subtitle under step 1–4 questions.",
                  },
                },
                {
                  name: "challengeTitle",
                  type: "text",
                  defaultValue: "What's your primary business challenge?",
                },
                {
                  name: "timelineTitle",
                  type: "text",
                  defaultValue: "What's your preferred timeline?",
                },
                {
                  name: "teamTitle",
                  type: "text",
                  defaultValue: "What's your team size?",
                },
                {
                  name: "budgetTitle",
                  type: "text",
                  defaultValue: "What's your budget range?",
                },
                {
                  name: "connectTitle",
                  type: "text",
                  defaultValue: "Let's connect",
                },
                {
                  name: "connectSubtitle",
                  type: "text",
                  defaultValue:
                    "Share your details to receive your personalized recommendation",
                },
                {
                  name: "challenges",
                  type: "array",
                  labels: {
                    singular: "Challenge option",
                    plural: "Step 1 — challenges (+ packages)",
                  },
                  admin: {
                    description:
                      "Each option shows as a radio. Its recommendation package is shown after the visitor submits.",
                    initCollapsed: true,
                  },
                  defaultValue: DEFAULT_CHALLENGES.map((c) => ({
                    label: c.label,
                    recTitle: c.recommendation.title,
                    recDescription: c.recommendation.description,
                    recTimeline: c.recommendation.timeline,
                    recServices: c.recommendation.services.map((s) => ({
                      label: s,
                    })),
                  })),
                  fields: [
                    { name: "label", type: "text", required: true },
                    {
                      name: "recTitle",
                      type: "text",
                      required: true,
                      label: "Recommendation title",
                    },
                    {
                      name: "recDescription",
                      type: "textarea",
                      required: true,
                      label: "Recommendation description",
                    },
                    {
                      name: "recTimeline",
                      type: "text",
                      required: true,
                      label: "Recommendation timeline line",
                    },
                    {
                      name: "recServices",
                      type: "array",
                      labels: {
                        singular: "Service",
                        plural: "Included services",
                      },
                      fields: [{ name: "label", type: "text", required: true }],
                    },
                  ],
                },
                {
                  name: "timelines",
                  type: "array",
                  labels: {
                    singular: "Timeline option",
                    plural: "Step 2 — timeline options",
                  },
                  defaultValue: DEFAULT_TIMELINES.map((label) => ({ label })),
                  fields: [{ name: "label", type: "text", required: true }],
                },
                {
                  name: "teamSizes",
                  type: "array",
                  labels: {
                    singular: "Team size option",
                    plural: "Step 3 — team size options",
                  },
                  defaultValue: DEFAULT_TEAM_SIZES.map((label) => ({ label })),
                  fields: [{ name: "label", type: "text", required: true }],
                },
                {
                  name: "budgets",
                  type: "array",
                  labels: {
                    singular: "Budget option",
                    plural: "Step 4 — budget options",
                  },
                  defaultValue: DEFAULT_BUDGETS.map((label) => ({ label })),
                  fields: [{ name: "label", type: "text", required: true }],
                },
                {
                  name: "backLabel",
                  type: "text",
                  defaultValue: "Back",
                },
                {
                  name: "submitLabel",
                  type: "text",
                  defaultValue: "Get my recommendation",
                },
                {
                  name: "submittingLabel",
                  type: "text",
                  defaultValue: "Working…",
                },
                {
                  name: "nameLabel",
                  type: "text",
                  defaultValue: "Name",
                },
                {
                  name: "namePlaceholder",
                  type: "text",
                  defaultValue: "Your name",
                },
                {
                  name: "emailLabel",
                  type: "text",
                  defaultValue: "Email",
                },
                {
                  name: "emailPlaceholder",
                  type: "text",
                  defaultValue: "you@company.com",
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
                  name: "nameRequiredError",
                  type: "text",
                  defaultValue: "Name is required.",
                },
                {
                  name: "emailRequiredError",
                  type: "text",
                  defaultValue: "Email is required.",
                },
                {
                  name: "emailInvalidError",
                  type: "text",
                  defaultValue: "Please enter a valid email address",
                },
                {
                  name: "companyRequiredError",
                  type: "text",
                  defaultValue: "Company name is required.",
                },
                {
                  name: "resultThanks",
                  type: "text",
                  defaultValue:
                    "Thanks, {name}! Here's what we suggest for {company}",
                  admin: {
                    description:
                      "Use {name} and {company} — replaced after submit.",
                  },
                },
                {
                  name: "resultServicesLabel",
                  type: "text",
                  defaultValue: "Included",
                },
                {
                  name: "resultTimelineLabel",
                  type: "text",
                  defaultValue: "Timeline",
                },
                {
                  name: "resultReachOut",
                  type: "textarea",
                  defaultValue:
                    "We'll reach out to {email} within 24 hours to discuss next steps.",
                  admin: {
                    description: "Use {email} for the visitor’s address.",
                  },
                },
                {
                  name: "restartLabel",
                  type: "text",
                  defaultValue: "Start over",
                },
              ],
            },
          ],
        },
        {
          label: "Extra sections",
          description:
            "Optional free-form sections below the fixed home layout (FAQ, CTA, stats, etc.). Drag to reorder.",
          fields: [
            {
              name: "extraSections",
              type: "blocks",
              blocks: pageBlocks,
              admin: {
                initCollapsed: true,
              },
            },
          ],
        },
        {
          label: "SEO",
          description:
            "Search-engine settings for the home page. Leave blank to use the site-wide defaults from Site Settings → SEO.",
          fields: [
            {
              name: "seo",
              label: "SEO",
              type: "group",
              fields: [
                {
                  name: "title",
                  type: "text",
                  admin: {
                    description:
                      "Browser-tab / search-result title for the home page.",
                  },
                },
                {
                  name: "description",
                  type: "textarea",
                  admin: {
                    description:
                      "Meta description for the home page — the snippet search engines show. Aim for one or two sentences (~155 characters).",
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
