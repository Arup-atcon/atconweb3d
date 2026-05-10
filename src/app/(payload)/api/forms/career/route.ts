import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getPayload } from "payload";
import config from "@payload-config";
import { azureConfigured, getCvContainer } from "@/lib/azure";
import { getPg, postgresConfigured, sha256 } from "@/lib/postgres";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    if (!fields.fullName) return bad("Missing fullName");
    if (!EMAIL_RE.test(fields.email)) return bad("Invalid email");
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

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    const ipHash = ip ? await sha256(ip) : null;

    let postgresId: string | undefined;
    if (postgresConfigured()) {
      const pg = getPg();
      const insert = await pg.query(
        `INSERT INTO applications
          (id, full_name, email, phone, role, linkedin, cover_letter,
           consent_stored, consent_at, blob_path, file_size, file_mime_type,
           scan_status, status, ip_hash, submitted_at)
         VALUES
          ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10,$11,'pending','new',$12,$8)
         RETURNING id`,
        [
          id,
          fields.fullName,
          fields.email,
          fields.phone ?? null,
          fields.role ?? null,
          fields.linkedin ?? null,
          fields.coverLetter ?? null,
          now.toISOString(),
          blobPath,
          cv.size,
          cv.type,
          ipHash,
        ],
      );
      postgresId = insert.rows[0].id;
    } else {
      console.warn("[career] Postgres not configured; using Payload as source of truth");
      postgresId = id;
    }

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
        ipHash: ipHash ?? undefined,
        postgresId,
        submittedAt: now.toISOString(),
      },
      overrideAccess: true,
    });

    return NextResponse.json(
      { id: postgresId, scanStatus: "pending" },
      { status: 202 },
    );
  } catch (err) {
    console.error("[career-form]", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^\w.\-]+/g, "_").slice(0, 100);
}

function bad(msg: string) {
  return NextResponse.json({ error: msg }, { status: 400 });
}
