import type { Payload } from "payload";

/**
 * Notifies the team when a visitor submits something.
 *
 * Called from collection afterChange hooks so every creation path notifies
 * (admin, REST, forms API, seeds).
 *
 * Recipients: FORM_NOTIFY_TO env (comma-separated). Delivery is best-effort —
 * a failed send must never fail the submit request.
 */

export type SubmissionKind = "contact" | "career" | "solution" | "newsletter";

const SUBJECTS: Record<SubmissionKind, string> = {
  contact: "New contact enquiry",
  career: "New job application",
  solution: "New solution-wizard lead",
  newsletter: "New newsletter subscriber",
};

const COLLECTION_SLUGS: Record<SubmissionKind, string> = {
  contact: "form-submissions",
  career: "career-applications",
  solution: "solution-inquiries",
  newsletter: "newsletter-subscriptions",
};

const envRecipients = (): string[] =>
  (process.env.FORM_NOTIFY_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

async function resolveRecipients(payload: Payload): Promise<string[]> {
  const fromEnv = envRecipients();
  try {
    const settings = await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = ((settings as any)?.notifications?.formNotifyTo ?? []) as {
      email?: string | null;
    }[];
    const fromCms = rows
      .map((r) => (typeof r?.email === "string" ? r.email.trim() : ""))
      .filter(Boolean);
    return [...new Set([...fromCms, ...fromEnv])];
  } catch {
    return [...new Set(fromEnv)];
  }
}

const siteUrl = (): string =>
  (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );

const FIELD_ORDER = [
  "name",
  "fullName",
  "email",
  "company",
  "role",
  "phone",
  "linkedin",
  "challenge",
  "timeline",
  "teamSize",
  "budget",
  "recommendation",
  "coverLetter",
  "source",
];

const escapeHtml = (s: string): string =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c]!,
  );

export async function notifySubmission(
  payload: Payload,
  kind: SubmissionKind,
  doc: Record<string, unknown>,
): Promise<void> {
  const to = await resolveRecipients(payload);
  if (to.length === 0) {
    payload.logger.info(
      `[notify] ${kind} #${String(doc.id)} saved; no recipients (Site Settings → Notifications or FORM_NOTIFY_TO)`,
    );
    return;
  }

  const rows = FIELD_ORDER.filter(
    (k) => typeof doc[k] === "string" && (doc[k] as string).trim() !== "",
  ).map((k) => ({ label: k, value: String(doc[k]).trim() }));

  const link = `${siteUrl()}/admin/collections/${COLLECTION_SLUGS[kind]}/${String(doc.id)}`;
  const who = rows.find(
    (r) => r.label === "name" || r.label === "fullName",
  )?.value;
  const subject = `${SUBJECTS[kind]}${who ? ` — ${who}` : ""}`;

  const text = [
    SUBJECTS[kind],
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    `Open in the CMS: ${link}`,
  ].join("\n");

  const html = [
    `<h2 style="font:600 18px system-ui,sans-serif;margin:0 0 12px">${escapeHtml(SUBJECTS[kind])}</h2>`,
    '<table style="font:14px/1.5 system-ui,sans-serif;border-collapse:collapse">',
    ...rows.map(
      (r) =>
        `<tr><td style="padding:4px 14px 4px 0;color:#646d7d;vertical-align:top">${escapeHtml(r.label)}</td><td style="padding:4px 0;color:#0d1725">${escapeHtml(r.value).replace(/\n/g, "<br>")}</td></tr>`,
    ),
    "</table>",
    `<p style="font:14px system-ui,sans-serif;margin:18px 0 0"><a href="${escapeHtml(link)}">Open in the CMS</a></p>`,
  ].join("");

  try {
    await payload.sendEmail({ to: to.join(","), subject, text, html });
    payload.logger.info(
      `[notify] ${kind} #${String(doc.id)} emailed to ${to.length} recipient(s)`,
    );
  } catch (err) {
    payload.logger.error(
      `[notify] ${kind} #${String(doc.id)} saved but the email failed: ${(err as Error).message}`,
    );
  }
}
