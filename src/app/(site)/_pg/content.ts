/**
 * Design-phase copy for the inner pages (static, like the home page's _ti/content.ts).
 * Wording builds on ATCON's approved language; CMS wiring comes back after design sign-off.
 */
import { platform, work } from "../_ti/content";

const img = (n: string) => ({ src: `/landing/pages/${n}.webp`, sm: `/landing/pages/${n}-sm.webp` });

export type IntroTag = { x: number; y: number; w: number; h: number; tag: string; label: string };

export const capabilitiesPage = {
  intro: {
    label: "Capabilities",
    title: "Five capabilities. One accountable layer.",
    lede: platform.intro,
    image: img("cap-data"),
    meta: ["05 capabilities", "One partner", "Brussels · EU"],
    tags: [
      { x: 50, y: 50, w: 7, h: 12, tag: "Source of truth", label: "1 system · owned" },
      { x: 80, y: 30, w: 14, h: 30, tag: "Inputs", label: "27 tools → 6" },
    ] satisfies IntroTag[],
  },
  statement:
    "Most technology problems are not technical. They live in the gap between the people who set direction and the people who deliver. We work in that gap, end to end.",
  chapters: [
    {
      key: "simplify",
      image: img("cap-simplify"),
      what: ["Architecture review", "Tool and vendor rationalisation", "Technical debt evaluation", "System consolidation"],
    },
    {
      key: "automate",
      image: img("cap-automate"),
      what: ["Process analysis", "Workflow redesign", "Intelligent integration", "AI where it is justified"],
    },
    {
      key: "data",
      image: img("cap-data"),
      what: ["Data governance", "Reporting frameworks", "Executive dashboards", "Decision support"],
    },
    {
      key: "scale",
      image: img("cap-scale"),
      what: ["Scalable architecture", "Integration strategy", "Risk analysis", "Technology governance"],
    },
    {
      key: "embed",
      image: img("cap-embed"),
      what: ["Senior architects", "Data and AI specialists", "Programme leadership", "Controlled execution"],
    },
  ].map((c) => {
    const s = platform.services.find((x) => x.key === c.key);
    return { ...c, title: s?.title ?? c.key, body: s?.body ?? "", chip: s?.chip ?? "" };
  }),
  steps: work,
};

export const companyPage = {
  intro: {
    label: "Company · Brussels",
    title: "Between strategy and execution.",
    lede: "Most technology challenges fall into a gap too technical for business consultants and too strategic for development teams. That is where ATCON operates.",
    image: img("about-brussels"),
    meta: ["Avenue Louise · Brussels", "Founded on delivery", "EU · Global network"],
    tags: [
      { x: 30, y: 50, w: 22, h: 60, tag: "Headquarters", label: "Avenue Louise 523" },
    ] satisfies IntroTag[],
  },
  mark: {
    label: "The idea in our name",
    left: { k: "Direction", d: "Strategy, architecture, the plan that holds." },
    right: { k: "Delivery", d: "Execution, integration, the result that ships." },
    together: "Two strokes, one shape. Direction and delivery, held by one accountable partner.",
  },
  beliefs: [
    { n: "01", t: "Outcomes, not roles", d: "We work directly with decision-makers and measure impact, not activity." },
    { n: "02", t: "Ownership over hierarchy", d: "The people who design your solution are the people who deliver it." },
    { n: "03", t: "Thinking and execution", d: "From strategy to delivery, without hand-offs between vendors." },
    { n: "04", t: "No unnecessary complexity", d: "Simple structures, clear decisions, no corporate noise." },
  ],
  team: {
    label: "The team",
    heading: "Senior people around one table.",
    body: "Solution architects, data and AI specialists and programme leaders who have delivered in complex environments, with a network of trusted partners when a project needs more hands.",
    image: img("career-floor"),
  },
};

export const careerIntro = {
  label: "Career",
  title: "Work with people who solve real problems.",
  lede: "We are a collective of senior experts, builders and problem solvers, working together to deliver real outcomes for our clients.",
  image: img("career-floor"),
  meta: ["Brussels · Remote-friendly", "Senior teams", "Ownership first"],
  tags: [
    { x: 54, y: 58, w: 10, h: 34, tag: "Team floor", label: "Senior · hands-on" },
  ] satisfies IntroTag[],
};

export const contactIntro = {
  label: "Contact",
  title: "Your project, at the centre.",
  lede: "Share your challenge. A senior partner replies the same day with a clear first step, no slides.",
  image: img("contact-place"),
  meta: ["Avenue Louise 523 · 1050 Brussels", "Same-day reply", "connect@atconglobal.com"],
  tags: [{ x: 50, y: 50, w: 8, h: 14, tag: "Your project", label: "Placed · owned" }] satisfies IntroTag[],
};

export const insightsIntro = {
  label: "Insights",
  title: "Notes from the gap between strategy and delivery.",
  lede: "Perspectives on AI, architecture and transformation from the people who build it.",
  image: img("chapter-light"),
  meta: ["AI · Architecture · Strategy", "Written by practitioners", "Monthly"],
  tags: [{ x: 50, y: 52, w: 6, h: 70, tag: "One thread", label: "Clarity" }] satisfies IntroTag[],
};

export const closing = {
  label: "Next step",
  heading: "Tell us about your challenge.",
  body: "A 30-minute call with a senior partner. A clear first step, no slides.",
  cta: { label: "Start the conversation", href: "/contact-us/" },
  image: img("chapter-light"),
};
