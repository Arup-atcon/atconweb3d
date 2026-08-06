import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  HONEYPOT_FIELD,
  bad,
  guardSubmission,
  hashedClientIp,
} from "@/lib/form-guard";
import { isEmail } from "@/lib/forms-shared";
import { azureConfigured, getCvContainer } from "@/lib/azure";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const fields = {
      fullName: String(form.get("fullName") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: form.get("phone") ? String(form.get("phone")).trim() : undefined,
      role: form.get("role") ? String(form.get("role")).trim() : undefined,
      linkedin: form.get("linkedin") ? String(form.get("linkedin")).trim() : undefined,
      coverLetter: form.get("coverLetter") ? String(form.get("coverLetter")).trim() : undefined,
      consentStored: String(form.get("consentStored") ?? ""),
    };

    // Honeypot + rate limit before validation feedback. This endpoint also
    // accepts a 10 MB upload, so rejecting abuse early matters more here.
    const guard = await guardSubmission(req, form.get(HONEYPOT_FIELD));
    if (!guard.ok) {
      return NextResponse.json(
        { error: guard.error },
        { status: guard.status },
      );
    }

    if (!fields.fullName) return bad("Missing fullName");
    if (!isEmail(fields.email)) return bad("Invalid email");
    if (fields.consentStored !== "true" && fields.consentStored !== "on") {
      return bad("Consent is required");
    }

    const cv = form.get("cv");
    if (!(cv instanceof File)) return bad("CV file is required (field name 'cv')");
    if (cv.size > MAX_BYTES) return bad("CV exceeds 10 MB");
    if (!ALLOWED_MIME.has(cv.type)) return bad(`Unsupported file type: ${cv.type}`);

    const id = randomUUID();
    const now = new Date();
    const yyyy = now.getUTCFullYear();
    const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
    const safeName = sanitizeFilename(cv.name);
    const blobPath = `${yyyy}/${mm}/${id}-${safeName}`;

    const cvBuffer = Buffer.from(await cv.arrayBuffer());

    if (azureConfigured()) {
      const container = getCvContainer();
      const blob = container.getBlockBlobClient(blobPath);
      await blob.uploadData(cvBuffer, {
        blobHTTPHeaders: { blobContentType: cv.type },
        metadata: {
          fullName: fields.fullName.slice(0, 100),
          email: fields.email,
          consentAt: now.toISOString(),
        },
      });
    } else {
      console.warn("[career] Azure Blob not configured; skipping upload");
    }

    const ipHash = await hashedClientIp(req);

    const payload = await getPayload({ config });

    // Upload the CV to Payload's Media collection so it's viewable/downloadable
    // in the admin UI. Locally this writes to ./media; in production it'll
    // route through the configured storage adapter (Azure Blob in Phase 5).
    let mediaId: number | undefined;
    try {
      const mediaDoc = await payload.create({
        collection: "media",
        data: { alt: `CV — ${fields.fullName}` },
        file: {
          data: cvBuffer,
          mimetype: cv.type,
          name: safeName,
          size: cv.size,
        },
        overrideAccess: true,
      });
      mediaId = typeof mediaDoc.id === "number" ? mediaDoc.id : Number(mediaDoc.id);
    } catch (mediaErr) {
      console.warn("[career] failed to upload CV to Payload media", mediaErr);
    }

    await payload.create({
      collection: "career-applications",
      data: {
        fullName: fields.fullName,
        email: fields.email,
        phone: fields.phone,
        role: fields.role,
        linkedin: fields.linkedin,
        coverLetter: fields.coverLetter,
        consentStored: true,
        consentAt: now.toISOString(),
        cv: mediaId,
        cvBlobPath: blobPath,
        cvFileSize: cv.size,
        cvMimeType: cv.type,
        scanStatus: "pending",
        status: "new",
        ipHash,
        postgresId: id,
        submittedAt: now.toISOString(),
      },
      overrideAccess: true,
    });

    return NextResponse.json({ id, scanStatus: "pending" }, { status: 202 });
  } catch (err) {
    console.error("[career-form]", err);
    const e = err as Error & { code?: string; cause?: unknown };
    return NextResponse.json(
      {
        error: e?.message || String(err) || "no-message",
        name: e?.name,
        code: e?.code,
        cause: e?.cause ? String(e.cause) : undefined,
        type: typeof err,
        toString: String(err),
        stack: e?.stack?.split("\n").slice(0, 10),
      },
      { status: 500 },
    );
  }
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^\w.\-]+/g, "_").slice(0, 100);
}

