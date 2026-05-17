import { getPayloadSafe } from "@/lib/payload-safe";
import type { Media } from "@/payload-types";

export type ResourceItem = {
  title: string;
  description: string;
  href: string;
};

const FALLBACK_RESOURCES: ResourceItem[] = [
  {
    title: "The Executive's Guide to AI Implementation",
    description:
      "A comprehensive framework for evaluating, planning, and executing AI initiatives that deliver real business value.",
    href: "/resources/executives-guide-ai/",
  },
  {
    title: "Digital Transformation Maturity Model",
    description:
      "Assess your organization's digital maturity and create a roadmap for continuous improvement.",
    href: "/resources/digital-transformation/",
  },
  {
    title: "Data Strategy Playbook",
    description:
      "Step-by-step guidance for building a data strategy that drives business outcomes.",
    href: "/resources/data-strategy/",
  },
];

export async function listResources(): Promise<ResourceItem[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return FALLBACK_RESOURCES;
    const res = await payload.find({
      collection: "resources",
      where: { published: { equals: true } },
      sort: "order",
      limit: 50,
      depth: 1,
    });
    const items: ResourceItem[] = res.docs
      .map((doc) => {
        const file = doc.file && typeof doc.file === "object" ? (doc.file as Media) : null;
        const href = file?.url ?? null;
        if (!href) return null;
        return {
          title: doc.title,
          description: doc.description,
          href,
        };
      })
      .filter((x): x is ResourceItem => x !== null);
    return items.length > 0 ? items : FALLBACK_RESOURCES;
  } catch {
    return FALLBACK_RESOURCES;
  }
}
