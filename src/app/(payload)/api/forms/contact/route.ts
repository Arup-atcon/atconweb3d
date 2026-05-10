import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { sha256 } from "@/lib/postgres";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const company = body.company ? String(body.company).trim() : undefined;
    const role = body.role ? String(body.role).trim() : undefined;
    const challenge = String(body.challenge ?? "").trim();

    if (!name) return bad("Missing name");
    if (!EMAIL_RE.test(email)) return bad("Invalid email");
    if (!challenge) return bad("Missing challenge");

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    const ipHash = ip ? await sha256(ip) : null;

    const payload = await getPayload({ config });
    const doc = await payload.create({
      collection: "form-submissions",
      data: { name, email, company, role, challenge, status: "new", ipHash: ipHash ?? undefined },
      overrideAccess: true,
    });

    return NextResponse.json({ ok: true, id: doc.id }, { status: 202 });
  } catch (err) {
    console.error("[contact-form]", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

function bad(msg: string) {
  return NextResponse.json({ error: msg }, { status: 400 });
}
