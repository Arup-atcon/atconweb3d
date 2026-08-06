import { cache } from "react";

import { getInsightsPage } from "@/lib/cms";
import { INSIGHT_CATEGORIES, type InsightCategory } from "@/lib/insights";

export type InsightsCopy = {
  newsletter: {
    heading: string;
    lead: string;
    placeholder: string;
    submitLabel: string;
    submittingLabel: string;
    note: string;
    emailAriaLabel: string;
    successMessage: string;
    errorMessage: string;
    invalidEmailMessage: string;
  };
  resources: {
    eyebrow: string;
    heading: string;
    lead: string;
    cardCta: string;
  };
  categories: { value: InsightCategory; label: string }[];
  allCategoriesLabel: string;
};

const DEFAULTS: InsightsCopy = {
  newsletter: {
    heading: "Stay Informed",
    lead: "Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.",
    placeholder: "your.email@company.com",
    submitLabel: "Subscribe",
    submittingLabel: "Subscribing…",
    note: "No spam. Unsubscribe anytime.",
    emailAriaLabel: "Email address",
    successMessage: "You’re subscribed. Welcome aboard.",
    errorMessage: "Something went wrong. Please try again.",
    invalidEmailMessage: "Please enter a valid email address.",
  },
  resources: {
    eyebrow: "RESOURCES",
    heading: "Explore Our Resources",
    lead: "Dive deeper into insights, tools, and guides to help you navigate the digital landscape",
    cardCta: "Download",
  },
  categories: [...INSIGHT_CATEGORIES],
  allCategoriesLabel: "All",
};

function pick(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

export const getInsightsCopy = cache(async (): Promise<InsightsCopy> => {
  const page = await getInsightsPage();
  if (!page) return DEFAULTS;
  const newsletter = page.newsletter ?? {};
  const resources = page.resources ?? {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = page as any;
  const overrides = Array.isArray(p.categoryLabels)
    ? (p.categoryLabels as { value?: string; label?: string }[])
    : [];
  const labelMap = new Map(
    overrides
      .filter((r) => r?.value && r?.label)
      .map((r) => [r.value as InsightCategory, String(r.label)]),
  );
  const categories = INSIGHT_CATEGORIES.map((c) => ({
    value: c.value,
    label: labelMap.get(c.value) || c.label,
  }));

  return {
    newsletter: {
      heading: pick(newsletter?.heading, DEFAULTS.newsletter.heading),
      lead: pick(newsletter?.lead, DEFAULTS.newsletter.lead),
      placeholder: pick(
        newsletter?.placeholder,
        DEFAULTS.newsletter.placeholder,
      ),
      submitLabel: pick(
        newsletter?.submitLabel,
        DEFAULTS.newsletter.submitLabel,
      ),
      submittingLabel: pick(
        (newsletter as { submittingLabel?: string })?.submittingLabel,
        DEFAULTS.newsletter.submittingLabel,
      ),
      note: pick(newsletter?.note, DEFAULTS.newsletter.note),
      emailAriaLabel: pick(
        (newsletter as { emailAriaLabel?: string })?.emailAriaLabel,
        DEFAULTS.newsletter.emailAriaLabel,
      ),
      successMessage: pick(
        (newsletter as { successMessage?: string })?.successMessage,
        DEFAULTS.newsletter.successMessage,
      ),
      errorMessage: pick(
        (newsletter as { errorMessage?: string })?.errorMessage,
        DEFAULTS.newsletter.errorMessage,
      ),
      invalidEmailMessage: pick(
        (newsletter as { invalidEmailMessage?: string })?.invalidEmailMessage,
        DEFAULTS.newsletter.invalidEmailMessage,
      ),
    },
    resources: {
      eyebrow: pick(resources?.eyebrow, DEFAULTS.resources.eyebrow),
      heading: pick(resources?.heading, DEFAULTS.resources.heading),
      lead: pick(resources?.lead, DEFAULTS.resources.lead),
      cardCta: pick(resources?.cardCta, DEFAULTS.resources.cardCta),
    },
    categories,
    allCategoriesLabel: pick(p.allCategoriesLabel, DEFAULTS.allCategoriesLabel),
  };
});
