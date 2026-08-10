/**
 * Pure helpers for the Inbox review screens — components/ApplicationReview.tsx
 * (career applications) and components/InquiryReview.tsx (contact, solution and
 * newsletter submissions).
 *
 * They live here rather than in the components so the rules that are easy to get
 * subtly wrong — which URL a CV opens from, what a half-filled LinkedIn field
 * turns into, whether a date renders identically on the server and the client —
 * are covered by unit tests that run in CI before a deploy.
 */

export type CvMedia = {
  url?: string;
  filename?: string;
  mimeType?: string;
  filesize?: number;
};

/** Human file size. Empty string for missing/zero so callers can skip the dot. */
export function formatBytes(n?: number): string {
  if (!n || n <= 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

/** Up to two initials for the applicant avatar; an em dash when unknown. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "—";
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Turn whatever the LinkedIn field holds into a usable link.
 *
 * Applicants type this by hand, so it arrives as a bare domain, a path, or a
 * full URL. Everything gets an https scheme, and the label drops the scheme and
 * `www.` so the contact strip stays readable.
 */
export function linkedinParts(
  raw: string,
): { href: string; label: string } | null {
  const value = raw.trim();
  if (!value) return null;

  const href = /^https?:\/\//i.test(value)
    ? value
    : `https://${value.replace(/^\/+/, "")}`;

  let label = value;
  try {
    const u = new URL(href);
    label = `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`;
  } catch {
    /* Unparseable input keeps its raw label; the href is still best-effort. */
  }
  return { href, label };
}

/**
 * The href to open or download a CV from.
 *
 * Payload's own file route wins over the stored `url` whenever a filename is
 * known. With AZURE_STORAGE_MEDIA_BASE_URL set, `url` is a direct blob URL, and
 * cross-origin breaks the two things the review panel needs: browsers ignore the
 * `download` attribute across origins, and a private container cannot be framed.
 * The Payload route is same-origin, carries the admin session cookie, and
 * streams through the storage adapter in either configuration.
 */
export function cvFileHref(media: CvMedia | null): string {
  if (!media) return "";
  if (media.filename) {
    return `/api/media/file/${encodeURIComponent(media.filename)}`;
  }
  return media.url ?? "";
}

/**
 * The "Applied <date>" label.
 *
 * Locale and time zone are pinned deliberately. `toLocaleDateString(undefined,
 * …)` resolves against the *runtime's* locale, which is the server's during SSR
 * and the reviewer's in the browser — the two disagreed and React threw a
 * hydration mismatch (#418) on every open. A fixed locale and UTC render the
 * same string in both passes.
 */
export function formatApplied(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** PDFs are the only format browsers reliably render in an iframe. */
export function isPdf(media: CvMedia | null): boolean {
  if (!media) return false;
  return (
    media.mimeType === "application/pdf" ||
    (media.filename ?? "").toLowerCase().endsWith(".pdf")
  );
}

const KIND_BY_MIME: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "Word document",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "Word document",
  "application/rtf": "RTF document",
  "text/plain": "Text file",
};

const KIND_BY_EXT: Record<string, string> = {
  pdf: "PDF",
  doc: "Word document",
  docx: "Word document",
  rtf: "RTF document",
  txt: "Text file",
};

/**
 * A file kind a person would say out loud.
 *
 * The raw mime type is unusable in the UI — a .docx reads as
 * "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
 * which took up a whole line and told the reviewer nothing.
 */
export function fileKind(media: CvMedia | null): string {
  if (!media) return "file";
  const byMime = media.mimeType ? KIND_BY_MIME[media.mimeType] : undefined;
  if (byMime) return byMime;
  const ext = (media.filename ?? "").toLowerCase().split(".").pop() ?? "";
  return KIND_BY_EXT[ext] ?? (ext ? ext.toUpperCase() : "file");
}
