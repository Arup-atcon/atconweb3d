/**
 * Fills detailed body content, author, tags, and inline images for every
 * remaining /insights/<slug> entry — matches the Figma showcase pattern
 * (multiple H2 sections, lists, pull quotes, inline images with captions).
 *
 *   npx tsx scripts/seed-all-insights.ts
 *
 * Idempotent — re-running updates rows in place.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";
import { getPayload } from "payload";
import config from "../src/payload.config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Seed media lives under scripts/seed-media so it's tracked in git and
// available when the script runs on a fresh deployment. The Payload upload
// flow copies these into Payload's own media storage (Azure Blob in prod).
const mediaDir = path.resolve(__dirname, "seed-media");

type Section = {
  heading?: string;
  paragraphs?: string[];
  list?: { bold?: string; text: string }[];
  quote?: string;
  image?: { filename: string; alt: string };
  subHeading?: string;
};

type ArticleSeed = {
  slug: string;
  title: string;
  category:
    | "ai"
    | "cybersecurity"
    | "finance"
    | "healthcare"
    | "strategy"
    | "ecommerce"
    | "engineering";
  excerpt: string;
  readTime: number;
  date: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  coverFilename: string;
  avatarFilename: string;
  sections: Section[];
};

/* ----------------------------- content ----------------------------- */

const ARTICLES: ArticleSeed[] = [
  {
    slug: "agentic-ai-healthcare",
    title: "Agentic AI in Healthcare: From Co-Pilot to Care Partner",
    category: "healthcare",
    excerpt:
      "Single-turn chatbots can summarize charts. Agentic systems can run multi-step workflows across imaging, EHR, and scheduling — but only if the safety scaffolding is designed before the model is.",
    readTime: 7,
    date: "2026-04-22",
    tags: [
      "Clinical workflows",
      "EHR integration",
      "Tool use",
      "Patient safety",
      "Care coordination",
    ],
    authorName: "Dr. Aisha Patel",
    authorRole: "Clinical AI Lead",
    coverFilename: "agentic-ai-healthcare.jpg",
    avatarFilename: "author-aisha.png",
    sections: [
      {
        heading: "Why Single-Turn Models Stall in the Clinic",
        paragraphs: [
          "Most clinical pilots stop at the same wall: the model can answer a question, but it cannot do the four-step thing the resident actually needs done. Booking a follow-up, pulling the relevant labs, drafting the after-visit summary, and flagging an outlier in the imaging report is not one prompt. It's a sequence with branches.",
          "Agentic systems close this gap by giving the model a planner, a set of tools, and a memory of what it already attempted. The shift is less about a smarter model and more about an environment the model can act inside.",
        ],
      },
      {
        heading: "What 'Tools' Actually Mean Here",
        paragraphs: [
          "In healthcare, tools are rarely generic APIs. They are HL7 FHIR endpoints, PACS connectors, scheduler bookings, and order-entry actions — each with audit requirements, role-based access, and reversal semantics that consumer-grade agent frameworks do not handle out of the box.",
        ],
        list: [
          {
            bold: "Read-only first:",
            text: " every new tool ships behind a flag that limits it to retrieval. Write actions require a second deployment and a separate review.",
          },
          {
            bold: "Idempotency keys on every action:",
            text: " orders, referrals, and notes must be safe to retry without producing duplicates if the agent loops.",
          },
          {
            bold: "Reversible by design:",
            text: " any state-changing action has a matching undo tool the agent can call, and a queue clinicians can scrub.",
          },
        ],
        image: {
          filename: "agentic-ai-healthcare-inline-1.jpg",
          alt: "Clinician reviewing an AI-assisted patient summary at a workstation",
        },
        quote:
          "The model that books an appointment is not the dangerous part. The dangerous part is the workflow that lets it.",
      },
      {
        heading: "The Two-Track Evaluation Problem",
        paragraphs: [
          "Healthcare agents fail in two unrelated ways. They fail on the language layer — misreading a chart, hallucinating a dose — and they fail on the workflow layer, where every tool call landed correctly but the sequence was wrong for this patient.",
          "Treating these as one problem leads to evals that catch neither. Run language evals on transcripts and workflow evals on full traces — and grade the workflow ones with clinicians, not LLM judges.",
        ],
        subHeading: "Care Coordination: Where Value Compounds",
      },
      {
        paragraphs: [
          "The biggest unlock is not faster documentation. It's the agent that follows up two weeks after discharge, notices the patient never picked up the prescription, books the telehealth visit, and pages a nurse if it can't reach them. Each individual step is small. The compounding is the product.",
        ],
        image: {
          filename: "agentic-ai-healthcare-inline-2.jpg",
          alt: "Care-team coordination interface showing patient timeline and follow-up tasks",
        },
      },
      {
        heading: "What to Build First",
        paragraphs: [
          "Start with the workflow your clinicians describe as 'I keep dropping the ball on this.' Not the highest-volume task — the one with the most invisible follow-through. That is where agentic systems earn trust, and trust is what unlocks the rest.",
        ],
      },
    ],
  },

  {
    slug: "agentic-ecommerce",
    title: "Agentic Commerce: When the Shopper Stops Shopping",
    category: "ecommerce",
    excerpt:
      "Conversion funnels were designed for humans clicking through pages. Agents don't click — they call APIs, compare options in parallel, and disappear from your analytics. Here's what that breaks, and what to rebuild.",
    readTime: 6,
    date: "2026-04-08",
    tags: [
      "Conversational commerce",
      "Headless storefronts",
      "Catalog APIs",
      "Cart abandonment",
      "Attribution",
    ],
    authorName: "Elena Rossi",
    authorRole: "Commerce Strategy",
    coverFilename: "agentic-ecommerce.jpg",
    avatarFilename: "author-elena.png",
    sections: [
      {
        heading: "The Page Was Never the Product",
        paragraphs: [
          "For two decades, the product detail page has been the unit of e-commerce. It is also the unit that an agent has the least patience for. When a shopping agent is buying a kettle for its user, it does not view a page — it queries a feed, applies the user's constraints, and selects. Your beautifully art-directed PDP is rendered invisible by a 200ms JSON call.",
          "This does not mean PDPs disappear. It means a parallel commerce surface has appeared, and most catalogs are not ready to be addressed by it.",
        ],
      },
      {
        heading: "The Three Surfaces Your Catalog Needs",
        paragraphs: [
          "Agents do not all behave the same way. The patterns we see in production fall into three categories, and each one wants a different shape of the same data.",
        ],
        list: [
          {
            bold: "Discovery surface:",
            text: " a structured feed with prices, stock, and constraint-friendly attributes (vegan, returns-window, ships-to-EU). This is what filtering agents read first.",
          },
          {
            bold: "Reasoning surface:",
            text: " long-form prose about fit, materials, and use — what current product copy already is, but cleaner. Models do reason over it; junk copy makes agents pick competitors.",
          },
          {
            bold: "Transaction surface:",
            text: " stable APIs for add-to-cart, apply-discount, and checkout — including failure semantics. Agents handle errors badly, so make them rare and explicit.",
          },
        ],
        image: {
          filename: "agentic-ecommerce-inline-1.jpg",
          alt: "Mobile shopping experience showing an AI assistant suggesting products",
        },
      },
      {
        heading: "Cart Abandonment is Now a Lie",
        paragraphs: [
          "When agents handle cart construction, the human never sees the cart. Carts get built and dropped at 100× the historical rate, not because of human hesitation but because the agent is reasoning. Traditional abandonment funnels will scream and produce no useful signal.",
        ],
        quote:
          "If your abandonment rate doubled this quarter, the answer might not be a discount campaign — it might be that an agent is doing your customer's job.",
      },
      {
        heading: "Attribution Without Sessions",
        paragraphs: [
          "Sessions assume a browser, a cookie, and a return visit. Agentic shopping has none of these. A purchase may have been triggered by a podcast mention five weeks ago, surfaced by a generalist assistant yesterday, and finalized by a vertical agent this morning.",
          "The pragmatic move is to stop trying to attribute and start measuring lift against a held-out audience. It is less satisfying than a dashboard, but it is the only number that doesn't lie.",
        ],
        image: {
          filename: "agentic-ecommerce-inline-2.jpg",
          alt: "Warehouse fulfillment systems supporting headless and agentic commerce",
        },
        subHeading: "Where to Start This Quarter",
      },
      {
        paragraphs: [
          "Pick your ten most-searched products. Expose them on a clean, JSON-first feed with structured constraints. Make sure checkout works without a UI. Measure what happens. The teams who do this in 2026 will not need to migrate later — they will already be where commerce went.",
        ],
      },
    ],
  },

  {
    slug: "ai-cybersecurity",
    title: "AI for Cybersecurity: The Defender's New Asymmetry",
    category: "cybersecurity",
    excerpt:
      "The attacker's tooling has been generative for two years. The defender's tooling is finally catching up. The question is no longer whether to use AI in the SOC — it's which problems you let it touch first.",
    readTime: 8,
    date: "2026-03-19",
    tags: [
      "SOC automation",
      "Threat intelligence",
      "Detection engineering",
      "Triage",
      "Adversarial robustness",
    ],
    authorName: "Marcus Vega",
    authorRole: "Security Engineering",
    coverFilename: "ai-cybersecurity.jpg",
    avatarFilename: "author-marcus.png",
    sections: [
      {
        heading: "The Alert Volume Problem Was Always the Real Problem",
        paragraphs: [
          "SOC teams are not failing at detection. They are failing at the next thirty minutes after detection — the part where someone has to read context, decide if it matters, and write the note that closes or escalates. This work compounds badly with volume, and volume has only gone one direction.",
          "Language models, properly scaffolded, are the first tool that meets defenders at this exact bottleneck. They read fast. They write faster. They make consistent triage notes at 3am.",
        ],
      },
      {
        heading: "Where Models Earn Their Seat",
        paragraphs: [
          "Three classes of work are durably appropriate for an AI layer in the SOC:",
        ],
        list: [
          {
            bold: "Enrichment:",
            text: " pulling the missing context — user role, asset owner, recent changes — into the alert so the analyst doesn't open eight tabs.",
          },
          {
            bold: "Summarization:",
            text: " collapsing a multi-day investigation into a structured timeline the on-call can hand off cleanly.",
          },
          {
            bold: "Hypothesis generation:",
            text: " proposing 'what would this look like if it were X' so the analyst can disprove instead of imagine.",
          },
        ],
        image: {
          filename: "ai-cybersecurity-inline-1.jpg",
          alt: "Security operations center monitors displaying alert triage and threat intelligence",
        },
      },
      {
        heading: "The Things You Do Not Hand the Model",
        paragraphs: [
          "Auto-containment is the single most overpromised feature in vendor decks. Letting an LLM disable accounts, kill processes, or quarantine endpoints based on its own confidence is how you end up paging your CEO during a board meeting. Containment stays under human authority for the foreseeable.",
        ],
        quote:
          "The right tagline isn't 'AI-powered SOC.' It's 'analyst-powered SOC with the boring half removed.'",
      },
      {
        heading: "Adversarial Pressure on Your Own Stack",
        paragraphs: [
          "If you deploy an LLM agent into security workflows, you have created a new attack surface. Prompt injection from inside a ticket, a phishing email summary, or a log message is a real and demonstrated threat. Treat every model input as untrusted and design your tool permissions accordingly.",
        ],
        image: {
          filename: "ai-cybersecurity-inline-2.jpg",
          alt: "Server racks in a secure datacenter representing infrastructure under AI-augmented defense",
        },
        subHeading: "A Pragmatic First Quarter",
      },
      {
        paragraphs: [
          "Wire a model into triage notes and alert enrichment, run it shadow for two weeks, then put it in front of analysts as a suggested-action panel they can accept or reject. Measure analyst time-to-decision, not model accuracy. The accuracy follows; the time savings are why you are doing this.",
        ],
      },
    ],
  },

  {
    slug: "ai-inference-cost",
    title: "The Inference Bill is the New AWS Bill",
    category: "engineering",
    excerpt:
      "Two years ago AI cost lived in training. Now it lives in inference, and finance teams are not amused. The good news: most of the bill is recoverable through engineering you would have done anyway.",
    readTime: 6,
    date: "2026-03-02",
    tags: [
      "FinOps",
      "Model routing",
      "Quantization",
      "Caching",
      "Latency budgets",
    ],
    authorName: "Marcus Vega",
    authorRole: "Security Engineering",
    coverFilename: "ai-inference-cost.jpg",
    avatarFilename: "author-marcus.png",
    sections: [
      {
        heading: "Why the Bill Surprised You",
        paragraphs: [
          "Inference cost grows with usage in a way training does not. A product that launches successfully sees its bill climb in lockstep with adoption — and unlike traditional compute, the unit cost rarely drops on its own. Frontier models get cheaper, but your users immediately ask for harder things, and the trade absorbs the savings.",
          "The teams that stay solvent treat inference like database queries: every call has a budget, every budget has an owner, and someone watches the regression.",
        ],
      },
      {
        heading: "Four Levers That Actually Move the Bill",
        paragraphs: [
          "Most of the cost reduction we see in production comes from four places, in this order:",
        ],
        list: [
          {
            bold: "Model routing:",
            text: " stop sending every request to your most expensive model. A two-tier router with a small classifier in front recovers 40-60% on most workloads.",
          },
          {
            bold: "Aggressive caching:",
            text: " semantic caches catch the long tail of near-duplicate queries that your hash-based cache misses entirely.",
          },
          {
            bold: "Prompt compression:",
            text: " stale system prompts and over-padded few-shot examples are pure waste. Audit them quarterly.",
          },
          {
            bold: "Latency budgets:",
            text: " if the user does not need 200ms, do not pay for a streaming model that promises it. Async cheaper paths handle most non-interactive flows.",
          },
        ],
        image: {
          filename: "ai-inference-cost-inline-1.jpg",
          alt: "GPU racks providing inference capacity for production AI workloads",
        },
      },
      {
        heading: "Quantization, Carefully",
        paragraphs: [
          "Self-hosted open-weight models in 4-bit and 8-bit forms are now legitimately competitive on a long list of tasks. The trap is treating quantization as free. Some workloads — long-context retrieval, structured extraction — degrade non-obviously at low precision. Run your real evals, not the published benchmarks.",
        ],
        quote:
          "FinOps for AI is the same playbook as FinOps for cloud: someone has to care, every day, in production.",
      },
      {
        heading: "The Org Move Most Teams Skip",
        paragraphs: [
          "Inference cost is treated as an infra problem when it is also a product problem. Putting a per-feature cost meter in front of the product manager who owns each surface changes behavior faster than any architectural change. Cost is a constraint; constraints make better products.",
        ],
        image: {
          filename: "ai-inference-cost-inline-2.jpg",
          alt: "Datacenter aisle with high-density servers serving AI inference at scale",
        },
        subHeading: "What to Do This Month",
      },
      {
        paragraphs: [
          "Instrument every inference call with cost-per-call, route 80% of traffic through the cheaper tier behind a quality gate, and put the resulting weekly chart in front of the product owners. The bill will start to bend within a sprint.",
        ],
      },
    ],
  },

  {
    slug: "ai-roi-question",
    title: "The ROI Question You Cannot Answer (Yet)",
    category: "strategy",
    excerpt:
      "Boards are asking for the AI ROI number. Most of the honest answers are uncomfortable: the savings are real but unevenly distributed, the productivity gains compound late, and the wrong measurement scheme kills the program before it ships.",
    readTime: 5,
    date: "2026-02-18",
    tags: [
      "Board reporting",
      "Productivity measurement",
      "Pilot design",
      "Change management",
      "Adoption",
    ],
    authorName: "Elena Rossi",
    authorRole: "Commerce Strategy",
    coverFilename: "ai-roi-question.jpg",
    avatarFilename: "author-elena.png",
    sections: [
      {
        heading: "Why the Number Keeps Slipping",
        paragraphs: [
          "Most AI ROI calculations are built on three assumptions that quietly fail in the field: that time saved translates to revenue, that the savings show up in the quarter of deployment, and that the people whose work changes will report the change accurately. None of these are reliably true.",
        ],
      },
      {
        heading: "What the Good Programs Measure Instead",
        paragraphs: [
          "The teams whose AI programs survive the second budget cycle measure three things, none of which is dollar savings on a sales sheet:",
        ],
        list: [
          {
            bold: "Cycle-time on a named workflow:",
            text: " not a survey, not self-report — an instrumented before/after on a workflow that was already painful.",
          },
          {
            bold: "Quality at the same throughput:",
            text: " did the rework rate drop, or did we just push the error downstream?",
          },
          {
            bold: "Adoption depth, not breadth:",
            text: " ten people using it every day beats two hundred people who tried it once. The compounding is in the daily use.",
          },
        ],
        image: {
          filename: "ai-roi-question-inline-1.jpg",
          alt: "Financial chart and dashboard tracking AI program performance metrics",
        },
      },
      {
        heading: "The Compounding Curve Boards Misread",
        paragraphs: [
          "AI ROI is shaped like a hockey stick that has had its handle stretched. The first six months show small, scattered wins. Month nine is where the workflow-level redesigns start to pay back. Boards that demand quarterly proof points in months one and two reliably cancel the program in month seven, immediately before it works.",
        ],
        quote:
          "The fastest way to kill an AI program is to ask it for an ROI number in the first quarter.",
      },
      {
        heading: "Talking to the Board",
        paragraphs: [
          "Replace 'ROI of AI' with 'leading indicators we are watching' and the conversation gets healthier. Adoption depth, time-on-workflow, and the count of internal teams who have made it part of their default toolchain are the early honest signals. The dollar number, when it comes, comes from there.",
        ],
        image: {
          filename: "ai-roi-question-inline-2.jpg",
          alt: "Executive team reviewing AI program leading indicators in a board meeting",
        },
        subHeading: "The Pilot Design That Survives Scrutiny",
      },
      {
        paragraphs: [
          "Pick one workflow, instrument both sides, run for ninety days, and report variance honestly. The pilots that survive contact with finance are the ones with humble setups and clean measurements, not the ones with the most ambitious slides.",
        ],
      },
    ],
  },

  {
    slug: "foundation-models-risk",
    title: "Foundation Models as Concentrated Risk",
    category: "strategy",
    excerpt:
      "Every business that has bet on a single frontier model has a dependency more concentrated than any cloud bet they have ever made. Most boards are not pricing it correctly.",
    readTime: 7,
    date: "2026-02-04",
    tags: [
      "Model portability",
      "Vendor risk",
      "Procurement",
      "Compliance",
      "Reference architecture",
    ],
    authorName: "Marcus Vega",
    authorRole: "Security Engineering",
    coverFilename: "foundation-models-risk.jpg",
    avatarFilename: "author-marcus.png",
    sections: [
      {
        heading: "The Dependency is Worse than Your Cloud Dependency",
        paragraphs: [
          "When teams migrated to the cloud, the lock-in was substantial but mostly mechanical — data egress, managed services, identity. With foundation models the lock-in is behavioral. Your prompts, your evals, and your users' expectations are tuned to one model's quirks. Swapping vendors is not a rewrite; it is a re-training of the people and processes around it.",
        ],
      },
      {
        heading: "Where Risk Actually Lives",
        paragraphs: [
          "Concentrating on a single foundation model creates four overlapping risks that most procurement reviews fail to surface:",
        ],
        list: [
          {
            bold: "Price risk:",
            text: " the vendor controls per-token pricing for a product surface where you have already committed UX guarantees.",
          },
          {
            bold: "Behavior drift:",
            text: " unannounced model updates change tone, refusals, and edge-case behavior, and your evals were written six months ago.",
          },
          {
            bold: "Capability regression:",
            text: " a future model is not strictly better than the one you built on, and silent regressions in long-tail tasks are common.",
          },
          {
            bold: "Geopolitical exposure:",
            text: " the surface area for export controls, data-residency rules, and bilateral restrictions is widening, not narrowing.",
          },
        ],
        image: {
          filename: "foundation-models-risk-inline-1.jpg",
          alt: "Abstract circuit graphic representing the foundation model layer of the stack",
        },
      },
      {
        heading: "What 'Portability' Has to Mean",
        paragraphs: [
          "Portability is not a translation layer. It is the discipline of writing prompts, evals, and tool definitions in a form that any competent model can execute, plus the live infrastructure to actually swap vendors under load. Teams that do not exercise the swap once a quarter will discover they cannot do it in a quarter.",
        ],
        quote:
          "If you cannot run yesterday's traffic through two different vendors today, you do not have a portability story. You have a slide.",
      },
      {
        heading: "Procurement, Updated",
        paragraphs: [
          "The contracts written for SaaS do not map cleanly. You want commitments on model deprecation notice periods, behavior-change disclosures, and the right to run private benchmarks against the served model. None of this was in the standard template a year ago.",
        ],
        image: {
          filename: "foundation-models-risk-inline-2.jpg",
          alt: "Programming code on a monitor representing portable prompts and evals across model vendors",
        },
        subHeading: "What to Do Before the Next Budget Cycle",
      },
      {
        paragraphs: [
          "Pick one production workflow and run it through two foundation models in parallel for thirty days. Measure quality and cost on both. The exercise will be uncomfortable, and that discomfort is the entire point: you will learn exactly how concentrated your dependency is.",
        ],
      },
    ],
  },

  {
    slug: "specialized-medical-ai",
    title: "Specialized Medical AI: When General Models Aren't Enough",
    category: "healthcare",
    excerpt:
      "Frontier general-purpose models are remarkable, but medicine has constraints that reward purpose-built systems: domain vocabulary, longitudinal patient state, evidence-grounded reasoning, and a regulatory bar most products were not designed to clear.",
    readTime: 8,
    date: "2026-01-21",
    tags: [
      "Clinical AI",
      "Medical NLP",
      "Regulatory pathway",
      "Evidence grounding",
      "Patient safety",
    ],
    authorName: "Dr. Aisha Patel",
    authorRole: "Clinical AI Lead",
    coverFilename: "specialized-medical-cover.jpg",
    avatarFilename: "author-aisha.png",
    sections: [
      {
        heading: "What General Models Get Right, and Where They Stop",
        paragraphs: [
          "A modern general-purpose model can pass the licensing exams of most countries. That tells you something about exam questions, not something about practice. Real clinical reasoning happens over a noisy longitudinal record, against a working differential, with imaging and lab data that the model never directly sees.",
          "Specialized medical models earn their place by handling the parts general models gloss over: tokenizing medical vocabulary correctly, grounding claims to source evidence, and maintaining structured patient state across an entire encounter or admission.",
        ],
      },
      {
        heading: "The Four Capabilities That Define a Clinical-Grade System",
        paragraphs: [
          "A useful framework when evaluating clinical AI products is to ask whether they handle these four things at production quality:",
        ],
        list: [
          {
            bold: "Vocabulary fidelity:",
            text: " correct handling of ICD-10, SNOMED, LOINC, and RxNorm — including the messy local variants real charts contain.",
          },
          {
            bold: "Evidence grounding:",
            text: " every clinically meaningful claim links back to a guideline, paper, or chart finding — not the model's prior.",
          },
          {
            bold: "Longitudinal state:",
            text: " the system carries patient context across visits without re-prompting, without leaking, and without forgetting a known allergy.",
          },
          {
            bold: "Auditability:",
            text: " a clinician can reconstruct, weeks later, exactly what data went in and why a specific recommendation came out.",
          },
        ],
        image: {
          filename: "specialized-medical-ai-inline-1.jpg",
          alt: "Laboratory technician working with specialized medical AI tooling",
        },
      },
      {
        heading: "The Regulatory Reality Most Vendors Underplay",
        paragraphs: [
          "Software-as-a-medical-device pathways are not a marketing checkbox. The bar for a system that suggests a diagnosis is higher than for one that summarizes a chart, and crossing into recommendations without crossing the regulatory threshold is a recipe for an expensive recall.",
        ],
        quote:
          "If your AI product 'helps the clinician' in a way that materially changes the decision, you are building a medical device — whether your pitch deck says so or not.",
      },
      {
        heading: "Buy, Build, or Partner",
        paragraphs: [
          "Most health systems should not be training their own foundation models. Most also cannot rely on a single off-the-shelf vendor. The pragmatic middle path is to partner with a specialized vendor on the deep clinical layer and build the integration, workflow, and trust scaffolding in-house. This is unglamorous and durable.",
        ],
        image: {
          filename: "specialized-medical-ai-inline-2.jpg",
          alt: "Microscope and research equipment representing evidence-grounded clinical AI development",
        },
        subHeading: "Where to Start if You Are Net-New",
      },
      {
        paragraphs: [
          "Pick a single clinical workflow with a clear measurable endpoint — discharge summary completion time, prior-authorization turnaround, imaging-report reconciliation — and pilot one specialized system end-to-end. The lessons transfer. The dollar figures, eventually, follow.",
        ],
      },
    ],
  },
];

/* ----------------------------- body block helpers -----------------------------
   Insights.body is a Payload *blocks* field (heading | paragraph | quote |
   list | image) — NOT a single Lexical document. Paragraph/list item text
   still use Lexical inside each block's richText field.
   --------------------------------------------------------------------------- */

function txt(text: string, bold = false) {
  return {
    type: "text",
    version: 1,
    text,
    format: bold ? 1 : 0,
    detail: 0,
    mode: "normal",
    style: "",
  };
}

function lexicalFromParts(parts: { text: string; bold?: boolean }[]) {
  return {
    root: {
      type: "root",
      version: 1,
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      children: [
        {
          type: "paragraph",
          version: 1,
          direction: "ltr" as const,
          format: "" as const,
          indent: 0,
          textFormat: 0,
          children: parts.map((p) => txt(p.text, !!p.bold)),
        },
      ],
    },
  };
}

function lexicalFromString(text: string) {
  return lexicalFromParts([{ text }]);
}

type BodyBlock =
  | { blockType: "heading"; level: "h2" | "h3"; text: string }
  | { blockType: "paragraph"; text: ReturnType<typeof lexicalFromString> }
  | { blockType: "quote"; text: string }
  | {
      blockType: "list";
      style: "bullet";
      items: { text: ReturnType<typeof lexicalFromString> }[];
    }
  | { blockType: "image"; image: number; caption?: string };

/** Convert article sections → Insights body blocks array. */
function buildBodyBlocks(
  sections: Section[],
  imageIdByFilename: Record<string, number>,
): BodyBlock[] {
  const blocks: BodyBlock[] = [];
  for (const s of sections) {
    if (s.heading) {
      blocks.push({ blockType: "heading", level: "h2", text: s.heading });
    }
    for (const p of s.paragraphs ?? []) {
      blocks.push({ blockType: "paragraph", text: lexicalFromString(p) });
    }
    if (s.list?.length) {
      blocks.push({
        blockType: "list",
        style: "bullet",
        items: s.list.map((it) => ({
          text: lexicalFromParts([
            ...(it.bold ? [{ text: it.bold, bold: true }] : []),
            { text: it.text },
          ]),
        })),
      });
    }
    if (s.quote) {
      blocks.push({ blockType: "quote", text: s.quote });
    }
    if (s.image) {
      const id = imageIdByFilename[s.image.filename];
      if (id != null) {
        blocks.push({
          blockType: "image",
          image: id,
          caption: s.image.alt,
        });
      }
    }
    if (s.subHeading) {
      blocks.push({ blockType: "heading", level: "h3", text: s.subHeading });
    }
  }
  return blocks;
}

/* ----------------------------- main ----------------------------- */

async function uploadMedia(
  payload: any,
  filename: string,
  alt: string,
): Promise<number> {
  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: filename } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const filePath = path.join(mediaDir, filename);
  const buffer = await fs.readFile(filePath);
  const stat = await fs.stat(filePath);
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimetype =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: { data: buffer, name: filename, size: stat.size, mimetype },
  });
  return doc.id;
}

async function upsertAuthor(
  payload: any,
  name: string,
  role: string,
  avatarId: number,
): Promise<number> {
  const existing = await payload.find({
    collection: "authors",
    where: { name: { equals: name } },
    limit: 1,
  });
  if (existing.docs[0]) {
    await payload.update({
      collection: "authors",
      id: existing.docs[0].id,
      data: { role, avatar: avatarId },
    });
    return existing.docs[0].id;
  }
  const doc = await payload.create({
    collection: "authors",
    data: { name, role, avatar: avatarId },
  });
  return doc.id;
}

export type SeedInsightsOptions = {
  /**
   * - fill-missing (default): create missing articles or fill ones with empty body
   * - upsert: always write seed content (can overwrite editor changes for those slugs)
   */
  mode?: "fill-missing" | "upsert";
};

/**
 * Finds an existing article by slug, including rows the query layer cannot see.
 *
 * Articles created before drafts/versions existed (the v2 schema) can have
 * `_status` NULL and no row in `_insights_v`, so `find` returns nothing for them
 * even with `draft: true`. Creating over one then trips the unique slug and
 * Payload reports "The following field is invalid: slug" — which is exactly how
 * the production seed failed. `slug` is unique and indexed, so falling back to a
 * direct lookup by slug is safe and exact.
 */
async function findInsightBySlug(payload: any, slug: string) {
  const found = await payload.find({
    collection: "insights",
    where: { slug: { equals: slug } },
    limit: 1,
    draft: true,
    overrideAccess: true,
  });
  if (found.docs[0]) return found.docs[0];

  const rows = await payload.db.pool
    ?.query('SELECT "id" FROM "insights" WHERE "slug" = $1 LIMIT 1', [slug])
    .catch(() => null);
  const legacyId = rows?.rows?.[0]?.id;
  if (legacyId == null) return null;

  console.log(`  found legacy row for ${slug} (id ${legacyId}) outside drafts`);
  return await payload
    .findByID({
      collection: "insights",
      id: legacyId,
      draft: true,
      overrideAccess: true,
    })
    .catch(() => ({ id: legacyId }));
}

async function upsertInsight(
  payload: any,
  seed: ArticleSeed,
  imageIds: Record<string, number>,
  options: SeedInsightsOptions = {},
) {
  const mode = options.mode ?? "fill-missing";
  const coverId = imageIds[seed.coverFilename];
  const avatarId = imageIds[seed.avatarFilename];
  const authorId = await upsertAuthor(
    payload,
    seed.authorName,
    seed.authorRole,
    avatarId,
  );

  const body = buildBodyBlocks(seed.sections, imageIds);
  const data: any = {
    slug: seed.slug,
    title: seed.title,
    category: seed.category,
    excerpt: seed.excerpt,
    readTime: seed.readTime,
    date: new Date(seed.date).toISOString(),
    tags: seed.tags.map((t) => ({ label: t })),
    author: authorId,
    coverImage: coverId,
    body,
    _status: "published",
  };

  const existingDoc = await findInsightBySlug(payload, seed.slug);

  if (existingDoc) {
    const doc = existingDoc as { id: number | string; body?: unknown };
    const bodyLen = Array.isArray(doc.body) ? doc.body.length : 0;
    if (mode === "fill-missing" && bodyLen > 0) {
      console.log(
        `skipped  ${seed.slug}  (already has ${bodyLen} body blocks)`,
      );
      return { slug: seed.slug, action: "skipped" as const, blocks: bodyLen };
    }
    await payload.update({
      collection: "insights",
      id: doc.id,
      data,
      draft: false,
      overrideAccess: true,
    });
    const n = Array.isArray(data.body) ? data.body.length : 0;
    console.log(`updated  ${seed.slug}  (${n} blocks)`);
    return { slug: seed.slug, action: "updated" as const, blocks: n };
  }

  await payload.create({
    collection: "insights",
    data,
    draft: false,
    overrideAccess: true,
  });
  const n = Array.isArray(data.body) ? data.body.length : 0;
  console.log(`created  ${seed.slug}  (${n} blocks)`);
  return { slug: seed.slug, action: "created" as const, blocks: n };
}

async function seedAllInsights(
  payload: any,
  options: SeedInsightsOptions = {},
) {
  const imageIds: Record<string, number> = {};

  const collect = new Set<string>();
  for (const a of ARTICLES) {
    collect.add(a.coverFilename);
    collect.add(a.avatarFilename);
    for (const s of a.sections) {
      if (s.image) collect.add(s.image.filename);
    }
  }

  for (const filename of collect) {
    const alt =
      filename === "author-aisha.png"
        ? "Dr. Aisha Patel"
        : filename === "author-marcus.png"
          ? "Marcus Vega"
          : filename === "author-elena.png"
            ? "Elena Rossi"
            : filename.replace(/[-_]/g, " ").replace(/\.[^.]+$/, "");
    imageIds[filename] = await uploadMedia(payload, filename, alt);
  }

  const results = [];
  for (const article of ARTICLES) {
    results.push(await upsertInsight(payload, article, imageIds, options));
  }

  console.log(`insights seeded: ${ARTICLES.length} articles`);
  return {
    articles: ARTICLES.length,
    mode: options.mode ?? "fill-missing",
    results,
  };
}

export { seedAllInsights, ARTICLES };

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("seed-all-insights.ts") ||
    process.argv[1].endsWith("seed-all-insights.js"));

if (isDirectRun) {
  (async () => {
    const payload = await getPayload({ config });
    await seedAllInsights(payload);
    console.log("done");
    process.exit(0);
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
