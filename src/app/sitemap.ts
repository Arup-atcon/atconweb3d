import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import config from "@payload-config";

export const dynamic = "force-dynamic";

function baseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://atcon.com"
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "insights",
    where: { _status: { equals: "published" } },
    limit: 1000,
    depth: 0,
    pagination: false,
  });

  const root = baseUrl();
  const now = new Date();

  return [
    {
      url: `${root}/insights`,
      changeFrequency: "daily",
      priority: 0.8,
      lastModified: now,
    },
    ...docs.map((d) => ({
      url: `${root}/insights/${d.slug}`,
      lastModified: new Date(d.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
