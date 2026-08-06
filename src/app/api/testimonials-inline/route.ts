import { NextRequest } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CacheEntry = { etag: string; body: string };
let memoryCache: CacheEntry | null = null;

const PHOTO_SIZE = 144;
const WEBP_QUALITY = 70;

async function transformPhoto(filename: string): Promise<string | null> {
  try {
    const filePath = path.join(process.cwd(), "media", filename);
    const buf = await fs.readFile(filePath);
    const out = await sharp(buf)
      .resize(PHOTO_SIZE, PHOTO_SIZE, { fit: "cover", position: "attention" })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toBuffer();
    return `data:image/webp;base64,${out.toString("base64")}`;
  } catch (err) {
    console.warn(
      "[testimonials-inline] photo transform failed:",
      filename,
      err,
    );
    return null;
  }
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config });
  const res = await payload.find({
    collection: "testimonials",
    where: { _status: { equals: "published" } },
    sort: "_order",
    depth: 1,
    limit: 50,
  });

  // Cache key spans testimonial AND media updates: if either changes, key changes.
  let latest = 0;
  for (const d of res.docs as any[]) {
    const t = d.updatedAt ? new Date(d.updatedAt).getTime() : 0;
    if (t > latest) latest = t;
    const photo = d.authorPhoto;
    if (photo && typeof photo === "object" && photo.updatedAt) {
      const p = new Date(photo.updatedAt).getTime();
      if (p > latest) latest = p;
    }
  }
  const etag = `W/"testimonials-${latest}-${res.docs.length}"`;

  if (req.headers.get("if-none-match") === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    });
  }

  if (memoryCache && memoryCache.etag === etag) {
    return new Response(memoryCache.body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        ETag: etag,
      },
    });
  }

  const docs = await Promise.all(
    (res.docs as any[]).map(async (d) => {
      let authorPhoto: { url: string } | null = null;
      const photo = d.authorPhoto;
      if (photo && typeof photo === "object" && photo.filename) {
        const dataUri = await transformPhoto(photo.filename);
        if (dataUri) authorPhoto = { url: dataUri };
      }
      return {
        id: d.id,
        quote: d.quote,
        authorName: d.authorName,
        authorTitle: d.authorTitle,
        authorPhoto,
      };
    }),
  );

  const body = JSON.stringify({ docs });
  memoryCache = { etag, body };

  return new Response(body, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      ETag: etag,
    },
  });
}
