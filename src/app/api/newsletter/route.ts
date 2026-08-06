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


async function readEmail(
  req: Request,
): Promise<{
  email: string;
  source?: string;
  isForm: boolean;
  honeypot: unknown;
}> {
  const ctype = req.headers.get("content-type") ?? "";
  if (ctype.includes("application/json")) {
    const body = (await req.json()) as Record<string, unknown>;
    return {
      email: String(body.email ?? "").trim(),
      source: body.source ? String(body.source).trim() : undefined,
      isForm: false,
      honeypot: body[HONEYPOT_FIELD],
    };
  }
  const form = await req.formData();
  return {
    email: String(form.get("email") ?? "").trim(),
    source: form.get("source") ? String(form.get("source")).trim() : undefined,
    isForm: true,
    honeypot: form.get(HONEYPOT_FIELD),
  };
}

function redirect(url: string): Response {
  return new Response(null, { status: 303, headers: { Location: url } });
}

export async function POST(req: Request) {
  let isForm = false;
  try {
    const parsed = await readEmail(req);
    isForm = parsed.isForm;
    const { email, source } = parsed;

    // Honeypot + rate limit. A no-JS <form> post lands here too, so the
    // rejection has to respect the same redirect-vs-JSON split as validation.
    const guard = await guardSubmission(req, parsed.honeypot);
    if (!guard.ok) {
      return isForm
        ? redirect("/insights/?subscribed=error")
        : NextResponse.json({ error: guard.error }, { status: guard.status });
    }

    if (!isEmail(email)) {
      return isForm
        ? redirect("/insights/?subscribed=invalid")
        : NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const ipHash = await hashedClientIp(req);

    const payload = await getPayload({ config });

    const existing = await payload.find({
      collection: "newsletter-subscriptions",
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.docs.length > 0) {
      return isForm
        ? redirect("/insights/?subscribed=ok")
        : NextResponse.json({ ok: true, id: existing.docs[0].id, duplicate: true }, { status: 202 });
    }

    const doc = await payload.create({
      collection: "newsletter-subscriptions",
      data: {
        email,
        status: "subscribed",
        source: source ?? "insights-page",
        ipHash,
      },
      overrideAccess: true,
    });

    return isForm
      ? redirect("/insights/?subscribed=ok")
      : NextResponse.json({ ok: true, id: doc.id }, { status: 202 });
  } catch (err) {
    console.error("[newsletter]", err);
    return isForm
      ? redirect("/insights/?subscribed=err")
      : NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
