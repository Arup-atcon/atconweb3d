import { NextResponse } from "next/server";
import { getPayload } from "payload";

import config from "@payload-config";

/**
 * Post-deploy content fill — writes Insights into the live CMS (Payload),
 * not the frontend. Same path editors use; the public site continues to
 * render only from CMS/DB.
 *
 * Auth: Bearer MIGRATE_SECRET (same as /api/migrate).
 *
 * Body (optional JSON):
 *   { "mode": "fill-missing" | "upsert" }
 *     fill-missing (default): create slugs missing from CMS or with empty body
 *     upsert: force seed content for the known article set
 *
 * Seed media lives under scripts/seed-media and is shipped in the deploy zip.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  const secret = process.env.MIGRATE_SECRET ?? "";
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!process.env.DATABASE_URI) {
    return NextResponse.json(
      { error: "DATABASE_URI not set" },
      { status: 500 },
    );
  }

  let mode: "fill-missing" | "upsert" = "fill-missing";
  try {
    const body = (await req.json().catch(() => ({}))) as {
      mode?: string;
    };
    if (body.mode === "upsert" || body.mode === "fill-missing") {
      mode = body.mode;
    }
  } catch {
    // empty body is fine
  }

  try {
    // Dynamic import keeps the seed module (and sharp/fs) out of cold paths
    // that don't import this route.
    const { seedAllInsights } =
      await import("../../../../scripts/seed-all-insights");
    const payload = await getPayload({ config });
    const result = await seedAllInsights(payload, { mode });
    return NextResponse.json({
      ok: true,
      collection: "insights",
      note: "Content written through Payload CMS Local API (editable in /admin). Not hardcoded on the website.",
      ...result,
    });
  } catch (err) {
    const e = err as Error;
    console.error("[api/seed]", e);
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
