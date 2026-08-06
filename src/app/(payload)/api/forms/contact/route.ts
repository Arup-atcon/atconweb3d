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
    const company = body.company ? String(body.company).trim() : undefined;
    const role = body.role ? String(body.role).trim() : undefined;
    // Not a bot check — this is the enquiry itself ("Brief description of your
    // challenge"), which is why it is required.
    const challenge = String(body.challenge ?? "").trim();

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
    if (!challenge) return bad("Missing challenge");

    const ipHash = await hashedClientIp(req);

    const payload = await getPayload({ config });
    const doc = await payload.create({
      collection: "form-submissions",
      data: {
        name,
        email,
        company,
        role,
        challenge,
        status: "new",
        ipHash,
      },
      overrideAccess: true,
    });

    return NextResponse.json({ ok: true, id: doc.id }, { status: 202 });
  } catch (err) {
    console.error("[contact-form]", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

