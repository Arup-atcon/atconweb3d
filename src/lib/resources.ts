import { getPayloadSafe } from "@/lib/payload-safe";
import type { Media } from "@/payload-types";

export type ResourceItem = {
  title: string;
  description: string;
  href: string;
};

export async function listResources(): Promise<ResourceItem[]> {
  try {
    const payload = await getPayloadSafe();
    if (!payload) return [];
    const res = await payload.find({
      collection: "resources",
      where: { _status: { equals: "published" } },
      sort: "_order",
      limit: 50,
      depth: 1,
    });
    const items: ResourceItem[] = res.docs
      .map((doc) => {
        const file =
          doc.file && typeof doc.file === "object" ? (doc.file as Media) : null;
        const href = file?.url ?? null;
        if (!href) return null;
        return {
          title: doc.title,
          description: doc.description,
          href,
        };
      })
      .filter((x): x is ResourceItem => x !== null);
    return items;
  } catch {
    return [];
  }
}
