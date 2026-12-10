/** Design-phase content (static). Wording follows ATCON's approved company language; CMS wiring comes later. */

export const hero = {
  label: "ATCON Global · Brussels",
  hook: "Growth creates complexity.",
  sub: "Technology isn't the problem. Unclear direction is.",
  problems: ["Too many tools", "Too many opinions", "Too many vendors", "Not enough ownership"],
};

export const chapter = {
  label: "Here comes ATCON",
  lines: ["We sit between strategy and execution.", "One accountable partner, from direction to delivery."],
  body: "Most technology challenges fall into a gap too technical for business consultants and too strategic for development teams. That is where ATCON operates.",
};

/** logo-1 is a masked raster in a white tile and cannot be shown monochrome; needs a clean file. */
export const logos = [2, 3, 4, 5, 6, 7].map((i) => `/home-logos/logo-${i}.svg`);

export const entry = {
  label: "Ways to start",
  heading: "Fix one problem today. Expand on your timetable.",
  cards: [
    {
      tag: "01 · Fast start",
      title: "Take the readiness check",
      body: "Five questions, two minutes, no sign-up. An instant profile of where your technology stands and where we would start.",
      img: "/landing/img/o1-sm.webp",
      cta: "Start the check",
      href: "#readiness",
    },
    {
      tag: "02 · One project",
      title: "Solve one bottleneck",
      body: "Pick the process or system that hurts most. We assess before we advise, then deliver one measurable result.",
      img: "/landing/img/o2-sm.webp",
      cta: "Scope a project",
      href: "#contact",
    },
    {
      tag: "03 · Embedded partner",
      title: "Add senior leadership",
      body: "Solution architects, data and AI specialists and programme leadership inside your team, accountable for the outcome.",
      img: "/landing/img/o3-sm.webp",
      cta: "Meet the team",
      href: "#contact",
    },
  ],
};

export const platform = {
  label: "What we do",
  heading: "Five capabilities. One accountable layer.",
  intro:
    "We combine direction and delivery, so you work with one partner instead of separate strategy and execution vendors. Start with the capability you need most and expand as you grow.",
  services: [
    {
      key: "simplify",
      title: "Simplify Technology",
      body: "Architecture review, tool and vendor rationalisation, technical debt evaluation and system consolidation. The result is a clear, stable digital foundation.",
      chip: "12 tools → 3 systems",
      img: "/landing/img/simplify.webp",
    },
    {
      key: "automate",
      title: "Automate Operations",
      body: "Process analysis, workflow redesign and intelligent integration, with AI where it is justified. Operational efficiency with measurable impact.",
      chip: "Manual steps removed",
      img: "/landing/img/automate-sm.webp",
    },
    {
      key: "data",
      title: "Structure Data Intelligence",
      body: "Data governance, reporting frameworks and executive dashboards. One source of truth and structured decision support.",
      chip: "One source of truth",
      img: "/landing/img/data.webp",
    },
    {
      key: "scale",
      title: "Scale Digital Systems",
      body: "Scalable architecture, integration strategy, risk analysis and governance. Technology that supports growth instead of limiting it.",
      chip: "Built for 10× demand",
      img: "/landing/img/scale.webp",
    },
    {
      key: "embed",
      title: "Embed Technology Partnership",
      body: "Senior architects, specialists and programme leadership embedded with your team. Controlled execution and sustained momentum.",
      chip: "Senior team, embedded",
      img: "/landing/img/embed.webp",
    },
  ],
};

export const work = {
  label: "How we work",
  heading: "We stay until the outcome is delivered.",
  steps: [
    { tag: "01 · At the café", title: "Understand", body: "We assess before we advise: objectives, operational friction, system landscape, data, constraints and risks.", img: "/landing/img/v6/how-1.webp" },
    { tag: "02 · At your table", title: "Design", body: "We structure the right solution: architecture, process redesign, automation opportunities and an implementation roadmap.", img: "/landing/img/v6/how-2.webp" },
    { tag: "03 · Inside your team", title: "Drive", body: "Structured execution: stakeholder alignment, vendor coordination, delivery oversight, risk management and governance.", img: "/landing/img/v6/how-3.webp" },
    { tag: "04 · Week after week", title: "Deliver and optimise", body: "We remain involved until the system performs. We measure impact, not activity.", img: "/landing/img/v6/how-4.webp" },
  ],
};

export const stats = {
  label: "Proof",
  heading: "Built by people who have delivered in complex environments.",
  items: [
    { value: "98%", label: "Client satisfaction and retention" },
    { value: "50+", label: "Software projects co-delivered" },
    { value: "25+", label: "Technology partners in our network" },
    { value: "10+", label: "Years of expertise" },
  ],
};

export const quote = {
  text: "They cut through the noise and shipped a data platform our teams actually use daily. No theatre, just clear architecture and relentless follow-through.",
  name: "Priya Nanda",
  role: "CTO, Northline Retail",
};

export const cases = {
  label: "Case studies",
  heading: "Work that moved the numbers.",
  items: [
    { tag: "Automation", title: "Intelligent Financial Automation Ecosystem", img: "/landing/img/v6/case-1.webp" },
    { tag: "Digital transformation", title: "B2B Valuation Platform Strategy", img: "/landing/img/v6/case-2.webp" },
    { tag: "Automation", title: "Healthcare AI Voice Agent", img: "/landing/img/v6/case-3.webp" },
    { tag: "Digital transformation", title: "Retail and distribution ecosystem for a major mobile brand", img: "/landing/img/v6/case-4.webp" },
  ],
};

export const contact = {
  heading: ["Tell us about your challenge.", "We reply the same day."],
  points: ["30-minute call with a senior partner", "Readiness review of your systems", "A clear first step, no slides"],
};

export const close = {
  heading: "Clarity starts with one conversation.",
  cta: "Book a 30-minute call",
};
