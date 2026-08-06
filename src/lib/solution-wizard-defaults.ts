/**
 * Code defaults for the home-page solution wizard.
 * CMS overrides via Home Page → Wizard; these ensure the widget never blanks.
 */

export type WizardRecommendation = {
  title: string;
  description: string;
  services: string[];
  timeline: string;
};

export type WizardChallengeOption = {
  label: string;
  recommendation: WizardRecommendation;
};

export const DEFAULT_CHALLENGES: WizardChallengeOption[] = [
  {
    label: "Data insights and analytics",
    recommendation: {
      title: "Data Analytics Partnership",
      description:
        "We'll help you unlock the power of your data with modern analytics infrastructure and actionable insights.",
      services: [
        "Data Infrastructure Setup",
        "Analytics Dashboard",
        "Predictive Models",
        "Training & Support",
      ],
      timeline: "Initial insights dashboard within 4–6 weeks",
    },
  },
  {
    label: "Process automation",
    recommendation: {
      title: "Automation & Efficiency Suite",
      description:
        "Streamline your workflows with intelligent automation that saves time and reduces errors.",
      services: [
        "Workflow Mapping",
        "RPA Implementation",
        "Integration Setup",
        "Monitoring & Alerts",
      ],
      timeline: "First automated workflow live within 3–4 weeks",
    },
  },
  {
    label: "Custom software development",
    recommendation: {
      title: "Custom Build Program",
      description:
        "End-to-end software development tailored to your unique requirements and stack.",
      services: [
        "Discovery & Scoping",
        "UI/UX Design",
        "Full-Stack Development",
        "QA & Deployment",
      ],
      timeline: "MVP delivered within 6–10 weeks",
    },
  },
  {
    label: "Team augmentation",
    recommendation: {
      title: "Embedded Team Partnership",
      description:
        "Senior engineers who integrate seamlessly with your team and ramp up in days, not months.",
      services: [
        "Talent Matching",
        "Onboarding Sprint",
        "Ongoing Support",
        "Flexible Scaling",
      ],
      timeline: "First resource onboarded within 1–2 weeks",
    },
  },
  {
    label: "All of the above",
    recommendation: {
      title: "Enterprise Transformation Package",
      description:
        "A holistic engagement covering data, automation, development, and team scaling — all under one roof.",
      services: [
        "Full Audit & Roadmap",
        "Data + Automation",
        "Custom Development",
        "Team Augmentation",
      ],
      timeline: "Phased rollout starting within 2 weeks",
    },
  },
];

export const DEFAULT_TIMELINES = [
  "Urgent – Within 1 month",
  "Short-term – 1–3 months",
  "Medium-term – 3–6 months",
  "Long-term – 6+ months",
  "Just exploring options",
];

export const DEFAULT_TEAM_SIZES = [
  "Solo / Small team (1–10)",
  "Mid-size (11–50)",
  "Large (51–200)",
  "Enterprise (200+)",
];

export const DEFAULT_BUDGETS = [
  "Under $50k",
  "$50k – $150k",
  "$150k – $500k",
  "$500k+",
  "Prefer to discuss",
];

export const DEFAULT_FALLBACK_REC: WizardRecommendation = {
  title: "Custom Solution",
  description: "We'll craft a bespoke plan based on your needs.",
  services: ["Discovery Call", "Scoping", "Delivery", "Support"],
  timeline: "To be defined after initial consultation",
};
