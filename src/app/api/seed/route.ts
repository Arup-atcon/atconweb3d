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
  let target: "insights" | "site" | "all" = "insights";
  try {
    const body = (await req.json().catch(() => ({}))) as {
      mode?: string;
      target?: string;
    };
    if (body.mode === "upsert" || body.mode === "fill-missing") {
      mode = body.mode;
    }
    if (
      body.target === "site" ||
      body.target === "all" ||
      body.target === "insights"
    ) {
      target = body.target;
    }
  } catch {
    // empty body is fine
  }

  try {
    // Dynamic import keeps the seed module (and sharp/fs) out of cold paths
    // that don't import this route.
    const payload = await getPayload({ config });

    // Page globals (home, career, contact, insights, site settings). A v2 → v3
    // migration leaves these tables empty, so the site falls back to code
    // defaults with no imagery until they are filled. Written only when empty,
    // so editor changes are never overwritten.
    let site: { seeded: boolean; reason?: string } | undefined;
    if (target === "site" || target === "all") {
      const { seedSiteContent } = await import("../../../../scripts/seed");
      site = await seedSiteContent(payload, { onlyIfEmpty: mode !== "upsert" });
    }

    let insights:
      | Awaited<
          ReturnType<
            typeof import("../../../../scripts/seed-all-insights").seedAllInsights
          >
        >
      | undefined;
    if (target === "insights" || target === "all") {
      const { seedAllInsights } =
        await import("../../../../scripts/seed-all-insights");
      insights = await seedAllInsights(payload, { mode });
    }

    return NextResponse.json({
      ok: true,
      target,
      note: "Content written through Payload CMS Local API (editable in /admin). Not hardcoded on the website.",
      site,
      ...(insights ?? {}),
    });
  } catch (err) {
    const e = err as Error;
    console.error("[api/seed]", e);
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
