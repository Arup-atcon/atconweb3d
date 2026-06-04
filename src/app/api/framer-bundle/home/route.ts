import {
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  renderBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME =
  "3uK3CXKBNaQmyorORZhx0JieVhksGi_ZwFwhr511YqE.CFh7j26e.mjs";

const ORIGINALS = {
  heroTitle: "A trusted tech partner for business-led innovation.",
  heroSubtitle1:
    "We partner with ambitious businesses to remove complexity, automate intelligently,",
  heroSubtitle2:
    "and build scalable digital systems that support long-term growth.",
  ctaPrimaryLabel: "Start a Conversation",
  ctaSecondaryLabel: "See How We Work",
  trustedEyebrow: "Trusted by brands shaping the world",
  service4Title: "Build an app",
  service5Title: "Automate Operations",
  service5Description: "Reduce friction and manual effort intelligently.",
  processStep1: "Co-create solutions that align with your strategic goals",
  processStep2: "Build and deploy with transparent milestones and accountability",
  processStep3: "Continuously improve and scale based on real-world results",
  pillarDeepPartnerships: "Deep Partnerships",
  testimonialsHeading: "What people have to say",
  growthHeading: "GROWTH CREATES COMPLEXITY.",
  problem01Label: "Too Many Tools",
  problem02Label: "Too Many Opinions",
  // NOTE: double space between "Many" and "Vendors" is intentional — that's how the bundle stores it.
  problem03Label: "Too Many  Vendors",
  problem04Label: "Not enough   Ownership",
  atconGapBody:
    "We sit between strategy and execution. Most technology challenges fall into a gap too technical for business consultants, too strategic for dev teams. That's where ATCON operates.",
  whatWeOfferHeading: "WHAT WE OFFER?",
  whatWeOfferSubline: "Offering a complete range of tech solution",
  pillar2Title: "Simplify Technology",
  pillar2Description: "Create structural clarity across systems and vendors.",
  pillar3Title: "Embed Technology Partnership",
  pillar3Description: "Provide accountable leadership and execution oversight.",
  pillar4Title: "Scale Digital Systems",
  pillar4Description: "Design architecture that evolves with growth.",
  pillar5Title: "Structure Data Intelligence",
  pillar5Description: "Turn fragmented data into reliable decision support.",
  pillar1Description:
    "Long-term collaboration built on trust, ownership, and shared success.",
  stat1Prefix: "Client Satisfaction",
  stat1Suffix: "& Retention",
  stat2Prefix: "Technology Partners",
  stat2Suffix: "in our Network",
  stat3Prefix: "Software Projects",
  stat3Suffix: "Co Delivered",
  stat4Prefix: "Years navigating",
  // NOTE: trailing space is intentional — that's how the bundle has it.
  stat4Suffix: "Expertise ",
  // Tailored-Solution card (5-step questionnaire). Headline is split into
  // two spans with a <br> between, so the two halves are patched separately.
  tsEyebrow: "CUSTOM Strategy",
  tsHeadingLine1: "Discover ",
  tsHeadingLine2: "your tailored solution",
  tsStep1Title: "What's your primary business challenge?",
  tsStep2Title: "What's your preferred timeline?",
  tsStep3Title: "What's your team size?",
  tsStep4Title: "What's your budget range?",
  tsStep5Title: "Let's connect",
  tsOptionsSubtitle: "Select the option that best describes your situation",
  tsStep5Subtitle: "Share your details to receive your personalized recommendation",
};

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSiteSettingsRaw();
  const home = ((settings?.home ?? {}) as Record<string, unknown>);
  // Payload flattens nested groups one level deep — `tailoredSolution` lives
  // at the root of site_settings, not under `home`, despite its place in
  // SiteSettings.ts. Keep this read in sync with the schema flattening.
  const ts = ((settings?.tailoredSolution ?? {}) as Record<string, unknown>);
  const get = (k: string) => trimOrNull(home[k]);
  const getTs = (k: string) => trimOrNull(ts[k]);

  const patched = await renderBundle("home", FILENAME, settings, () => [
      { key: "heroTitle", original: ORIGINALS.heroTitle, newValue: get("heroTitle") },
      { key: "heroSubtitle1", original: ORIGINALS.heroSubtitle1, newValue: get("heroSubtitle1") },
      { key: "heroSubtitle2", original: ORIGINALS.heroSubtitle2, newValue: get("heroSubtitle2") },
      { key: "ctaPrimaryLabel", original: ORIGINALS.ctaPrimaryLabel, newValue: get("ctaPrimaryLabel") },
      { key: "ctaSecondaryLabel", original: ORIGINALS.ctaSecondaryLabel, newValue: get("ctaSecondaryLabel") },
      { key: "trustedEyebrow", original: ORIGINALS.trustedEyebrow, newValue: get("trustedEyebrow") },
      { key: "service4Title", original: ORIGINALS.service4Title, newValue: get("service4Title") },
      { key: "service5Title", original: ORIGINALS.service5Title, newValue: get("service5Title") },
      { key: "processStep1", original: ORIGINALS.processStep1, newValue: get("processStep1") },
      { key: "processStep2", original: ORIGINALS.processStep2, newValue: get("processStep2") },
      { key: "processStep3", original: ORIGINALS.processStep3, newValue: get("processStep3") },
      { key: "pillarDeepPartnerships", original: ORIGINALS.pillarDeepPartnerships, newValue: get("pillarDeepPartnerships") },
      { key: "testimonialsHeading", original: ORIGINALS.testimonialsHeading, newValue: get("testimonialsHeading") },
      { key: "service5Description", original: ORIGINALS.service5Description, newValue: get("service5Description") },
      { key: "growthHeading", original: ORIGINALS.growthHeading, newValue: get("growthHeading") },
      { key: "problem01Label", original: ORIGINALS.problem01Label, newValue: get("problem01Label") },
      { key: "problem02Label", original: ORIGINALS.problem02Label, newValue: get("problem02Label") },
      { key: "problem03Label", original: ORIGINALS.problem03Label, newValue: get("problem03Label") },
      { key: "problem04Label", original: ORIGINALS.problem04Label, newValue: get("problem04Label") },
      { key: "atconGapBody", original: ORIGINALS.atconGapBody, newValue: get("atconGapBody") },
      { key: "whatWeOfferHeading", original: ORIGINALS.whatWeOfferHeading, newValue: get("whatWeOfferHeading") },
      { key: "whatWeOfferSubline", original: ORIGINALS.whatWeOfferSubline, newValue: get("whatWeOfferSubline") },
      { key: "pillar2Title", original: ORIGINALS.pillar2Title, newValue: get("pillar2Title") },
      { key: "pillar2Description", original: ORIGINALS.pillar2Description, newValue: get("pillar2Description") },
      { key: "pillar3Title", original: ORIGINALS.pillar3Title, newValue: get("pillar3Title") },
      { key: "pillar3Description", original: ORIGINALS.pillar3Description, newValue: get("pillar3Description") },
      { key: "pillar4Title", original: ORIGINALS.pillar4Title, newValue: get("pillar4Title") },
      { key: "pillar4Description", original: ORIGINALS.pillar4Description, newValue: get("pillar4Description") },
      { key: "pillar5Title", original: ORIGINALS.pillar5Title, newValue: get("pillar5Title") },
      { key: "pillar5Description", original: ORIGINALS.pillar5Description, newValue: get("pillar5Description") },
      { key: "pillar1Description", original: ORIGINALS.pillar1Description, newValue: get("pillar1Description") },
      { key: "stat1Prefix", original: ORIGINALS.stat1Prefix, newValue: get("stat1Prefix") },
      { key: "stat1Suffix", original: ORIGINALS.stat1Suffix, newValue: get("stat1Suffix") },
      { key: "stat2Prefix", original: ORIGINALS.stat2Prefix, newValue: get("stat2Prefix") },
      { key: "stat2Suffix", original: ORIGINALS.stat2Suffix, newValue: get("stat2Suffix") },
      { key: "stat3Prefix", original: ORIGINALS.stat3Prefix, newValue: get("stat3Prefix") },
      { key: "stat3Suffix", original: ORIGINALS.stat3Suffix, newValue: get("stat3Suffix") },
      { key: "stat4Prefix", original: ORIGINALS.stat4Prefix, newValue: get("stat4Prefix") },
      { key: "stat4Suffix", original: ORIGINALS.stat4Suffix, newValue: get("stat4Suffix") },
      { key: "tsEyebrow", original: ORIGINALS.tsEyebrow, newValue: getTs("eyebrow") },
      { key: "tsHeadingLine1", original: ORIGINALS.tsHeadingLine1, newValue: getTs("headingLine1") },
      { key: "tsHeadingLine2", original: ORIGINALS.tsHeadingLine2, newValue: getTs("headingLine2") },
      { key: "tsStep1Title", original: ORIGINALS.tsStep1Title, newValue: getTs("step1Title") },
      { key: "tsStep2Title", original: ORIGINALS.tsStep2Title, newValue: getTs("step2Title") },
      { key: "tsStep3Title", original: ORIGINALS.tsStep3Title, newValue: getTs("step3Title") },
      { key: "tsStep4Title", original: ORIGINALS.tsStep4Title, newValue: getTs("step4Title") },
      { key: "tsStep5Title", original: ORIGINALS.tsStep5Title, newValue: getTs("step5Title") },
      { key: "tsOptionsSubtitle", original: ORIGINALS.tsOptionsSubtitle, newValue: getTs("optionsSubtitle") },
      { key: "tsStep5Subtitle", original: ORIGINALS.tsStep5Subtitle, newValue: getTs("step5Subtitle") },
  ]);

  if (patched === null) return notFoundResponse();
  return jsResponse(patched);
}
