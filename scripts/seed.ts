/**
 * Master content seed for the v3 CMS — populates every global and the
 * editorial collections with the real production copy so the site renders
 * fully CMS-driven out of the box.
 *
 *   npx tsx --env-file=.env.local scripts/seed.ts
 *
 * Idempotent: media is upserted by filename, docs by natural key, globals are
 * replaced in place. Safe to re-run — but note it OVERWRITES editor changes to
 * the seeded fields; it is a bootstrap tool, not a sync job.
 *
 * Insights/articles + resources have their own seeders (also invoked at the
 * end of this script when present):
 *   npx tsx --env-file=.env.local scripts/seed-all-insights.ts
 *   npx tsx --env-file=.env.local scripts/seed-resources.ts
 * Privacy is always seeded via this master run (same content as seed-privacy.ts).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPayload, type Payload } from "payload";
import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  webm: "video/webm",
  mp4: "video/mp4",
  json: "application/json",
};

async function ensureMedia(
  payload: Payload,
  publicPath: string,
  alt: string,
): Promise<number> {
  const name = path.basename(publicPath);
  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: name } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id as number;

  const filePath = path.join(publicDir, publicPath.replace(/^\//, ""));
  const buffer = await fs.readFile(filePath);
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: {
      data: buffer,
      name,
      size: buffer.length,
      mimetype: MIME[ext] ?? "application/octet-stream",
    },
  });
  console.log(`media    ${name}`);
  return doc.id as number;
}

const NAV = [
  { label: "HOME", href: "/" },
  { label: "INSIGHTS", href: "/insights/" },
  { label: "CAREER", href: "/career/" },
  { label: "CONTACT US", href: "/contact-us/" },
];

/**
 * The four problem cards. Each carries the original Lottie .json that the live
 * site plays — uploaded into Media and attached to `animation`, which overrides
 * the built-in `illustration` fallback.
 */
const PROBLEM_CARDS = [
  {
    title: "Too Many Tools",
    illustration: "tools" as const,
    lottie: "/framerusercontent.com/assets/Q0LnOsDYq0IriFSPftmLZDj2c.json",
  },
  {
    title: "Too Many Opinions",
    illustration: "opinions" as const,
    lottie: "/framerusercontent.com/assets/GaBRloO4gWENUOEVdrxwrg7s.json",
  },
  {
    title: "Too Many Vendors",
    illustration: "vendors" as const,
    lottie: "/framerusercontent.com/assets/dBBwDT95SZjLVaCOkFmCVW6J2ho.json",
  },
  {
    title: "Not enough Ownership",
    illustration: "ownership" as const,
    lottie: "/framerusercontent.com/assets/ptoXO8i6oHIwbW19eflrF59SpI.json",
  },
];

/**
 * True when a global already holds *real* stored content.
 *
 * Deliberately not `findGlobal`: for a global with no row Payload returns the
 * config's defaultValues, which look like real content and would skip the seed
 * forever. The stored row is the only honest signal.
 *
 * Also treats known Payload field defaults (e.g. contact hero “Let's Simplify…”)
 * as empty. Those often land in the DB when admin first opens a global or a
 * draft is created — then `IS NOT NULL` alone permanently skipped seed and left
 * the public contact page on code fallbacks (deploy content-assert failed).
 */
async function globalHasContent(
  payload: Payload,
  table: string,
  columns: string[],
): Promise<boolean> {
  const { rowHasRealContent } = await import("../src/lib/seed-globals");
  const select = columns.map((c) => `"${c}"`).join(", ");
  const res = await (payload as any).db.pool
    ?.query(`SELECT ${select} FROM "${table}" LIMIT 1`)
    .catch(() => null);
  const row = res?.rows?.[0] as Record<string, unknown> | undefined;
  return rowHasRealContent(table, columns, row);
}

async function run(
  existingPayload?: Payload,
  { onlyIfEmpty = false }: { onlyIfEmpty?: boolean } = {},
) {
  const payload = existingPayload ?? (await getPayload({ config }));

  const filled: string[] = [];
  const kept: string[] = [];

  /**
   * Writes a global only when it has nothing stored, so each one is independent.
   *
   * Per-global rather than one flag for the whole run, for two reasons: a run cut
   * short (Azure's request cutoff during media uploads) must still fill the
   * globals it never reached, and a v2 database that already has site settings
   * must keep them instead of being reset to seed copy.
   */
  const shouldFill = async (
    slug: string,
    table: string,
    ...columns: string[]
  ): Promise<boolean> => {
    if (onlyIfEmpty && (await globalHasContent(payload, table, columns))) {
      kept.push(slug);
      console.log(`kept     ${slug} (already has content)`);
      return false;
    }
    filled.push(slug);
    return true;
  };

  // ---------- media ----------
  const heroVideo = await ensureMedia(
    payload,
    "/framerusercontent.com/assets/QzBU7pm6G0WYWuULxKcm522qCrU.webm",
    "Abstract background video behind the page heroes",
  );
  const logoIds: number[] = [];
  for (let i = 1; i <= 7; i++) {
    logoIds.push(
      await ensureMedia(
        payload,
        `/home-logos/logo-${i}.svg`,
        `Client logo ${i}`,
      ),
    );
  }
  const problemItems = [] as {
    title: string;
    illustration: "tools" | "opinions" | "vendors" | "ownership";
    animation: number;
  }[];
  for (const p of PROBLEM_CARDS) {
    problemItems.push({
      title: p.title,
      illustration: p.illustration,
      animation: await ensureMedia(
        payload,
        p.lottie,
        `${p.title} — animated illustration`,
      ),
    });
  }

  // ---------- site settings ----------
  if (
    await shouldFill(
      "site-settings",
      "site_settings",
      "footer_address",
      "header_cta_label",
    )
  ) {
    await payload.updateGlobal({
      slug: "site-settings",
      data: {
        heroBackgroundVideo: heroVideo,
        header: { navLinks: NAV, ctaLabel: "Let’s talk" },
        footer: {
          eyebrow: "Let’s BUILD Your Digital Future",
          heading: "Do you have\nany questions?",
          ctaButton: "Coffee’s on us, let’s talk",
          ctaHref: "/contact-us/",
          addressFieldLabel: "Address",
          addressLabel: "Brussels, Belgium",
          address: "Avenue Louise 523, 1050 Brussels, Belgium",
          phoneFieldLabel: "Contact Number",
          primaryPhone: "+32 470 20 45 12",
          secondaryPhone: "+1 890 123-52-61",
          emailFieldLabel: "Email",
          email: "connect@atconglobal.com",
          navLinks: [
            ...NAV,
            { label: "PRIVACY & COOKIES", href: "/privacy-policy/" },
          ],
          wordmarkAlt: "ATCON",
        },
        seoDefaults: {
          defaultTitle:
            "Atcon — A trusted tech partner for business-led innovation",
          titleTemplate: "%s — Atcon",
          defaultDescription:
            "Atcon partners with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
        },
      },
    });
    console.log("global   site-settings");
  }

  // ---------- home page ----------
  if (await shouldFill("home-page", "home_page", "hero_title")) {
    await payload.updateGlobal({
      slug: "home-page",
      draft: false,
      data: {
        _status: "published",
        hero: {
          title: "A trusted tech partner for business-led innovation.",
          /* The \n is meaningful: PageHero renders explicit newlines as <br>, and
           the live hero breaks after "intelligently," onto exactly two lines.
           Without it the string reflows to three lines at 1440px. */
          subtitle:
            "We partner with ambitious businesses to remove complexity, automate intelligently,\nand build scalable digital systems that support long-term growth.",
          primaryCta: { label: "Start a Conversation", href: "/contact-us/" },
          secondaryCta: { label: "See How We Work", href: "#how-we-work" },
        },
        trustedBy: {
          eyebrow: "Trusted by brands shaping the world",
          logos: logoIds.map((id, i) => ({
            image: id,
            name: `Client ${i + 1}`,
          })),
        },
        problems: {
          eyebrow: "GROWTH CREATES COMPLEXITY.",
          heading: "Technology isn’t the problem, unclear direction is",
          items: problemItems,
        },
        statement: {
          lead: "THIS IS WHERE ATCON COMES IN",
          highlight: "ATCON",
          body: "We sit between strategy and execution. Most technology challenges fall into a gap too technical for business consultants, too strategic for dev teams. That’s where ATCON operates.",
        },
        services: {
          eyebrow: "WHAT WE OFFER?",
          heading: "Offering a complete range of tech solution",
          buildAppLabel: "Build an app",
          // Row 1: two wide cards (610×415). Row 2: three tall cards (400×491),
          // the middle "scale" column offset downward. Each slides in from a
          // different direction.
          cards: [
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
              description: "Design architecture that evolves with growth.",
              mini: "scale",
              layout: "tall",
              column: "scale",
              reveal: "fromUp",
            },
            {
              title: "Automate Operations",
              description: "Reduce friction and manual effort intelligently.",
              mini: "automate",
              layout: "tall",
              column: "automate",
              reveal: "fromRight",
            },
          ],
        },
        process: {
          eyebrow: "How We Work",
          heading:
            "A partnership approach that ensures your success at every step",
          steps: [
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
        },
        trust: {
          eyebrow: "WHY TRUST US?",
          heading: "Where design meets reliable engineering",
          cards: [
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
        },
        impact: {
          eyebrow: "Our Impact",
          heading: "Our proven \nperformance indicators",
          // cardHeight is the desktop px height of each card — the live skyline
          // steps 224 / 320 / 282 / 398 across the four stats.
          stats: [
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
          lead: "We’ve worked in complex enterprise environments where the stakes are high and the answers aren't obvious.",
          body: "Our clients range from venture-backed startups to established enterprises. What they have in common: a commitment to building technology that actually serves their business, not the other way around.",
        },
        caseStudiesSection: {
          eyebrow: "Case Studies",
          heading: "Real results from real partnerships",
          ctaLabel: "View case study",
        },
        testimonialsSection: { heading: "What people have to say" },
        wizard: {
          eyebrow: "CUSTOM Strategy",
          heading: "Discover\nyour tailored solution",
          optionsSubtitle:
            "Select the option that best describes your situation",
          challengeTitle: "What's your primary business challenge?",
          timelineTitle: "What's your preferred timeline?",
          teamTitle: "What's your team size?",
          budgetTitle: "What's your budget range?",
          connectTitle: "Let's connect",
          connectSubtitle:
            "Share your details to receive your personalized recommendation",
        },
        seo: {
          title: "ATCON — A trusted tech partner for business-led innovation",
          description:
            "We partner with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems for long-term growth.",
        },
      },
    });
    console.log("global   home-page");
  }

  // ---------- career page ----------
  const valueImages = [
    "/framerusercontent.com/images/3X24n23XfjCIs0tgMW9tJYgYjA.png",
    "/framerusercontent.com/images/kv7iaVLgrQmCFEhNgrwaO2FQLgg.png",
    "/framerusercontent.com/images/amZ6ZRmJBnpiV0uDFCbf0hY3q7M.png",
    "/framerusercontent.com/images/zQJT0h43YLWwQNm4udGSE5GDHf0.png",
    "/framerusercontent.com/images/aUGjeuvyoEkplm5sB7YPfwbnKgE.png",
  ];
  const VALUES = [
    {
      title: "We focus on outcomes, not roles",
      description:
        "Work directly with decision-makers to drive meaningful business impact.",
    },
    {
      title: "We value ownership over hierarchy",
      description:
        "People take responsibility end-to-end, without layers slowing things down.",
    },
    {
      title: "We combine thinking and execution",
      description:
        "From strategy to delivery — clear thinking backed by real execution.",
    },
    {
      title: "We build flexible teams around real problems",
      description: "Teams adapt to the problem, not the other way around.",
    },
    {
      title: "No unnecessary complexity. No corporate noise.",
      description:
        "Simple structures, fast decisions, and clear communication.",
    },
  ];
  const TRAITS = [
    {
      title: "Think in systems, not tasks",
      img: "/framerusercontent.com/images/qSxUFrw95PgqUkihAF9ikb9kE.png",
    },
    {
      title: "You take ownership and responsibility",
      img: "/framerusercontent.com/images/nh1zOA9Ux3OnSMxcLL2toX9Vo.png",
    },
    {
      title: "You are proactive and reliable",
      img: "/framerusercontent.com/images/7osAXF20mrLvphI8hOuY3TwuNU8.png",
    },
    {
      title: "You care about real impact",
      img: "/framerusercontent.com/images/PcqW7vzeKSpolc57YiCGIpWXAAs.png",
    },
    {
      title: "You work comfortably across roles",
      img: "/framerusercontent.com/images/tNwmdqHfMgcmaq9xcSs6owCqIYU.png",
    },
  ];
  const AUDIENCES = [
    {
      title: "Senior Experts",
      description: "People who can think, advise, and deliver.",
      img: "/framerusercontent.com/images/6w0LT3cRzv7Gg5S7yFp8wWV6xQ.png",
    },
    {
      title: "Builders & Doers",
      description: "People who turn ideas into working solutions.",
      img: "/framerusercontent.com/images/Oh54o29l9Qt4tlchEkEAca0nHpc.png",
    },
    {
      title: "Independent Professionals",
      description: "Freelancers and specialists who bring real expertise.",
      img: "/framerusercontent.com/images/4lKGv1wm3av04m1gEkhTwraFb7s.png",
    },
    {
      title: "Strategic Allies",
      description: "Companies or individuals we collaborate with.",
      img: "/framerusercontent.com/images/YgFeSlCLD27T7Iw9fNKj6eUIo.png",
    },
  ];
  const waysPhoto = await ensureMedia(
    payload,
    "/framerusercontent.com/images/EnQOedqKh74tS5TACqoJ7Md6rnA.jpg",
    "Team members collaborating at Atcon",
  );

  const valueItems = [] as {
    title: string;
    description: string;
    image: number;
  }[];
  for (let i = 0; i < VALUES.length; i++) {
    valueItems.push({
      ...VALUES[i],
      image: await ensureMedia(
        payload,
        valueImages[i],
        `${VALUES[i].title} — background`,
      ),
    });
  }
  const traitCards = [] as { title: string; image: number }[];
  for (const t of TRAITS) {
    traitCards.push({
      title: t.title,
      image: await ensureMedia(payload, t.img, t.title),
    });
  }
  const audienceCards = [] as {
    title: string;
    description: string;
    icon: number;
  }[];
  for (const a of AUDIENCES) {
    audienceCards.push({
      title: a.title,
      description: a.description,
      icon: await ensureMedia(payload, a.img, a.title),
    });
  }

  if (await shouldFill("career-page", "career_page", "hero_title")) {
    await payload.updateGlobal({
      slug: "career-page",
      draft: false,
      data: {
        _status: "published",
        hero: {
          title: "Work With People Who Solve Real Problems.",
          subtitle:
            "We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.",
          primaryCta: { label: "Join Us", href: "#lets-connect" },
          secondaryCta: { label: "See Opportunities", href: "#opportunities" },
        },
        orbitalEyebrow: "WHO WE ARE",
        orbitalHeading: "Builders, operators and advisors who execute",
        orbitalPills: [
          { label: "Business and technology experts" },
          { label: "Network of experienced professionals" },
          { label: "Not a traditional company." },
          { label: "Ownership-driven mindset" },
        ],
        traitsHeading: "We collaborate with professionals who",
        traitsIntro: "This is not for everyone and that’s intentional.",
        traitCards,
        audiencesHeading: "Who we work with",
        audienceCards,
        valueItems,
        benefitsHeading: "What you get",
        benefits: [
          { text: "A network of like-minded professionals" },
          { text: "A global and flexible working environment" },
          { text: "Impactful work on vital challenges." },
        ],
        waysHeading: "Ways to work with us",
        waysSubtitle:
          "We don’t hire for volume.\nWe bring in the right people when it matters.",
        waysPhoto,
        wayItems: [
          {
            title: "Join the Core Team",
            description: "For those who want to build long-term with us.",
          },
          {
            title: "Collaborate as an Expert",
            description:
              "For specialists who partner with us on specific challenges.",
          },
          {
            title: "Partner With Us",
            description: "For companies and allies we team up with.",
          },
        ],
        oppsHeading: "Current opportunities",
        oppsSubtitle:
          "We don’t hire for volume.\nWe bring in the right people when it matters.",
        connectEyebrow: "CUSTOM STRATEGY",
        connectHeading: "Discover\nyour tailored solution",
        formHeading: "Let's connect",
        formNote:
          "Opportunities evolve! If you didn’t find a match above, send us your resume and stay on our radar at careers@atconglobal.com",
        formEmail: "careers@atconglobal.com",
        formSubmitLabel: "Send Application",
        seo: {
          title: "Careers — ATCON",
          description:
            "Work with people who solve real problems. A collective of senior experts, builders, and problem solvers.",
        },
      },
    });
    console.log("global   career-page");
  }

  // ---------- contact + insights pages (full editable defaults) ----------
  if (await shouldFill("contact-page", "contact_page", "hero_title")) {
    await payload.updateGlobal({
      slug: "contact-page",
      draft: false,
      data: {
        _status: "published",
        hero: {
          title: "Let’s talk about what’s next.",
          subtitle:
            "Share your challenge and we’ll outline how we can help — no hard sell, just a clear conversation.",
        },
        intro: {
          eyebrow: "Who we work with",
          heading:
            "Built for growth focused organizations ready for structured transformation.",
          body: "From enterprise teams to ambitious scale-ups, we partner where technology and business direction need to meet.",
        },
        form: {
          heading: "Share your challenge.",
          submitLabel: "Send Inquiry",
          successTitle: "Thanks — we’ll be in touch.",
          successBody:
            "A senior Atcon teammate will review your note and respond shortly.",
        },
        seo: {
          title: "Contact — ATCON",
          description:
            "Get in touch with Atcon. Share your challenge and start a conversation with a senior tech partner.",
        },
      },
    });
    console.log("global   contact-page");
  }
  if (await shouldFill("insights-page", "insights_page", "hero_title")) {
    await payload.updateGlobal({
      slug: "insights-page",
      draft: false,
      data: {
        _status: "published",
        hero: {
          title: "Expert Insights That Drive Innovation and Progress",
          subtitle:
            "Discover expert perspectives to spark ideas and strengthen your expertise",
        },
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
        seo: {
          title: "Insights",
          description:
            "Sharper thinking for the AI-native enterprise. Articles, guides, and tools on AI, digital transformation, and technology strategy from Atcon.",
        },
      },
    });
    console.log("global   insights-page");
  }

  // ---------- testimonials (home "What people have to say" slider) ----------
  // Production Framer had a multi-card carousel; seed more than one so the
  // counter and arrows are usable and the CMS list isn't an empty single item.
  const TESTIMONIALS = [
    {
      authorName: "Kith Williams",
      authorTitle: "CEO, Sinquc",
      quote:
        "An incredible journey with a truly professional and dedicated team. Their focus on detail and innovation is unmatched. We are excited to start our next big project very soon.",
      img: "/framerusercontent.com/images/WqtUWXhrIm1dcOOaHfoOgXuHk0.jpg",
    },
    {
      authorName: "Priya Nanda",
      authorTitle: "CTO, Northline Retail",
      quote:
        "They cut through the noise and shipped a data platform our teams actually use daily. No theatre — just clear architecture and relentless follow-through.",
      img: "/framerusercontent.com/images/95rvZOfFpgrApfIO8VFKMAz7W3A.jpg",
    },
    {
      authorName: "Marcus Helvi",
      authorTitle: "Head of Ops, Helix Bank",
      quote:
        "The automation programme paid for itself inside two quarters. What stood out was how carefully they protected customer trust while moving fast.",
      img: "/framerusercontent.com/images/Cw8Vdfho5YTBQvlIeFKOfSFAyJ8.jpg",
    },
    {
      authorName: "Amélie Cousteau",
      authorTitle: "VP Product, Lumina Health",
      quote:
        "Our AI triage agent is calm under pressure because Atcon designed the fail paths first. That mindset is rare — and exactly what healthcare needs.",
      img: "/framerusercontent.com/images/D3n85sSj305tDe8UqXeQRrEV0M.jpg",
    },
    {
      authorName: "James Okoro",
      authorTitle: "Founder, Stackfield Logistics",
      quote:
        "From discovery to production in weeks, not months. The embedded squad worked like another room of our company, not a distant vendor.",
      img: "/framerusercontent.com/images/Tt9Bn9MWCogcT54c6Qh0c8a4Kg.jpg",
    },
    {
      authorName: "Sofie Berg",
      authorTitle: "CISO, Polar Logistics",
      quote:
        "Security reviews were collaborative, not performative. They made our controls stronger without bogging delivery down.",
      img: "/framerusercontent.com/images/Y2uNE1YGLQ4aF6LeQ7bLAXfDFbQ.jpg",
    },
  ] as const;

  for (const t of TESTIMONIALS) {
    const photo = t.img
      ? await ensureMedia(payload, t.img, t.authorName)
      : undefined;
    const existingT = await payload.find({
      collection: "testimonials",
      where: { authorName: { equals: t.authorName } },
      limit: 1,
    });
    const testimonialData = {
      quote: t.quote,
      authorName: t.authorName,
      authorTitle: t.authorTitle,
      ...(photo ? { authorPhoto: photo } : {}),
      _status: "published" as const,
    };
    if (existingT.docs[0]) {
      await payload.update({
        collection: "testimonials",
        id: existingT.docs[0].id,
        data: testimonialData,
        draft: false,
      });
    } else {
      await payload.create({
        collection: "testimonials",
        data: testimonialData,
        draft: false,
      });
    }
    console.log(`doc      testimonial: ${t.authorName}`);
  }

  // ---------- case studies ----------
  const CASES = [
    {
      category: "AUTOMATION",
      title: "Intelligent Financial Automation Ecosystem",
      description:
        "Automating financial workflows to generate real-time insights and client-ready reports.",
      img: "/framerusercontent.com/images/Iu005UhCoeGtSPt3HQyhCocitps.jpeg",
    },
    {
      category: "DIGITAL TRANSFORMATION",
      title: "B2B Valuation Platform Strategy",
      description:
        "Building a scalable B2B platform for embedded property valuation services.",
      img: "/framerusercontent.com/images/qJgOtT9V1Fp3D4uH4cftThKbpMQ.jpeg",
    },
    {
      category: "AUTOMATION",
      title: "AI LinkedIn Lead Generation Agent",
      description:
        "AI-powered LinkedIn outreach that continuously generates qualified B2B leads.",
      img: "/framerusercontent.com/images/pFF0KdNtcYDZfkbTwgvvBHq3MNQ.jpeg",
    },
    {
      category: "AUTOMATION",
      title: "Healthcare AI Voice Agent",
      description:
        "24/7 AI voice assistant handling patient calls and appointment scheduling.",
      img: "/framerusercontent.com/images/IDI4lXtiKJDUSLpoPCUDrBjQpXM.jpeg",
    },
    {
      category: "DIGITAL TRANSFORMATION",
      title:
        "Digitizing a Major Mobile Brand's Retail & Distribution Ecosystem",
      description:
        "Mobile platform enabling real-time sales tracking and streamlined channel operations.",
      img: "/framerusercontent.com/images/p2zhVEuXdno0oc46InTz2mLxAbY.jpeg",
    },
    {
      category: "DIGITAL TRANSFORMATION",
      title:
        "Automating Sales & Production Workflow for a Manufacturing Company",
      description:
        "CRM platform connecting leads, sales pipelines, and production workflows.",
      img: "/framerusercontent.com/images/K2B995Pu7qx0FKO6ESTuKvcRrUM.jpeg",
    },
  ];
  for (const cs of CASES) {
    const image = await ensureMedia(payload, cs.img, cs.title);
    const existing = await payload.find({
      collection: "case-studies",
      where: { title: { equals: cs.title } },
      limit: 1,
    });
    const data = {
      title: cs.title,
      category: cs.category,
      description: cs.description,
      image,
      _status: "published" as const,
    };
    if (existing.docs[0]) {
      await payload.update({
        collection: "case-studies",
        id: existing.docs[0].id,
        data,
        draft: false,
      });
    } else {
      await payload.create({ collection: "case-studies", data, draft: false });
    }
    console.log(`doc      case study: ${cs.title}`);
  }

  // Privacy policy — same content as scripts/seed-privacy.ts so one master
  // bootstrap fills the global without a second CLI command.
  const { seedPrivacyPolicy } = await import("./seed-privacy-lib");
  if (await shouldFill("privacy-policy", "privacy_policy", "title")) {
    await seedPrivacyPolicy(payload);
  }

  // Insights articles (covers + body sections) — same set as seed-all-insights.
  // Without this the /insights grid is mostly empty after a clean bootstrap.
  console.log("── insights articles ──");
  const { seedAllInsights } = await import("./seed-all-insights");
  await seedAllInsights(payload);

  console.log("done");
  return { filled, kept };
}

/**
 * Post-deploy entry point for the page globals (home, career, contact, insights,
 * site settings). Migrating from v2 creates these tables empty, so the site
 * renders code fallbacks with no imagery until they are filled.
 *
 * `onlyIfEmpty` (the default over HTTP) makes this safe to leave in the deploy:
 * the globals are written once, and after that editors own them.
 */
export async function seedSiteContent(
  payload: Payload,
  { onlyIfEmpty = true }: { onlyIfEmpty?: boolean } = {},
): Promise<{ seeded: boolean; filled: string[]; kept: string[] }> {
  const { filled, kept } = await run(payload, { onlyIfEmpty });
  return { seeded: filled.length > 0, filled, kept };
}

// CLI use: `npm run seed`. Skipped when imported by the API route. Matched on
// the exact filename so sibling scripts (seed-jobs, seed-privacy) never trigger
// the full bootstrap.
if (/[/\\]seed\.(ts|js)$/.test(process.argv[1] ?? "")) {
  run()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
