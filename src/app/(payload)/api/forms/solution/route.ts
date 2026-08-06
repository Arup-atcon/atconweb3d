import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  HONEYPOT_FIELD,
  bad,
  guardSubmission,
  hashedClientIp,
} from "@/lib/form-guard";
import { isEmail } from "@/lib/forms-shared";


export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const company = String(body.company ?? "").trim();
    const challenge = body.challenge ? String(body.challenge).trim() : undefined;
    const timeline = body.timeline ? String(body.timeline).trim() : undefined;
    const teamSize = body.teamSize ? String(body.teamSize).trim() : undefined;
    const budget = body.budget ? String(body.budget).trim() : undefined;
    const recommendation = body.recommendation
      ? String(body.recommendation).trim()
      : undefined;

    // Honeypot + rate limit before any validation feedback, so a bot learns
    // nothing about which fields it got wrong.
    const guard = await guardSubmission(req, body[HONEYPOT_FIELD]);
    if (!guard.ok) {
      return NextResponse.json(
        { error: guard.error },
        { status: guard.status },
      );
    }

    if (!name) return bad("Missing name");
    if (!isEmail(email)) return bad("Invalid email");
    if (!company) return bad("Missing company");

    const ipHash = await hashedClientIp(req);

    const payload = await getPayload({ config });
    const doc = await payload.create({
      collection: "solution-inquiries",
      data: {
        name,
        email,
        company,
        challenge,
        timeline,
        teamSize,
        budget,
        recommendation,
        status: "new",
        ipHash,
      },
      overrideAccess: true,
    });

    return NextResponse.json({ ok: true, id: doc.id }, { status: 202 });
  } catch (err) {
    console.error("[solution-wizard]", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

