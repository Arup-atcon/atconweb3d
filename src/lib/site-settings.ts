import { cache } from "react";
import { getPayloadSafe } from "@/lib/payload-safe";

export type InsightsCopy = {
  newsletter: {
    heading: string;
    lead: string;
    placeholder: string;
    submitLabel: string;
    note: string;
  };
  resources: {
    eyebrow: string;
    heading: string;
    lead: string;
    cardCta: string;
  };
};

const DEFAULTS: InsightsCopy = {
  newsletter: {
    heading: "Stay Informed",
    lead: "Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.",
    placeholder: "your.email@company.com",
    submitLabel: "Subscribe",
    note: "No spam. Unsubscribe anytime.",
  },
  resources: {
    eyebrow: "RESOURCES",
    heading: "Explore Our Resources",
    lead: "Dive deeper into insights, tools, and guides to help you navigate the digital landscape",
    cardCta: "Download",
  },
};

function pick(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

export const getInsightsCopy = cache(async (): Promise<InsightsCopy> => {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return DEFAULTS;
    const s = (await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
    })) as unknown as Record<string, unknown>;

    const newsletter = (s.newsletter ?? {}) as Record<string, unknown>;
    const resources = (s.resources ?? {}) as Record<string, unknown>;

    return {
      newsletter: {
        heading: pick(newsletter.heading, DEFAULTS.newsletter.heading),
        lead: pick(newsletter.lead, DEFAULTS.newsletter.lead),
        placeholder: pick(newsletter.placeholder, DEFAULTS.newsletter.placeholder),
        submitLabel: pick(newsletter.submitLabel, DEFAULTS.newsletter.submitLabel),
        note: pick(newsletter.note, DEFAULTS.newsletter.note),
      },
      resources: {
        eyebrow: pick(resources.eyebrow, DEFAULTS.resources.eyebrow),
        heading: pick(resources.heading, DEFAULTS.resources.heading),
        lead: pick(resources.lead, DEFAULTS.resources.lead),
        cardCta: pick(resources.cardCta, DEFAULTS.resources.cardCta),
      },
    };
  } catch {
    return DEFAULTS;
  }
});
