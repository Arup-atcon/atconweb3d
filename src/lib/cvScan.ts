import fs from "fs/promises";
import path from "path";

export type CvExtraction = {
  text: string;
  phone?: string;
  linkedin?: string;
  email?: string;
  fullName?: string;
};

/**
 * Reads a CV file from Payload's media folder and extracts structured fields
 * we can pre-fill in the admin UI. PDF + DOCX supported; anything else falls
 * back to empty text. Failures are non-fatal — they just produce empty results.
 */
export async function extractCv(opts: {
  filename: string;
  mimeType?: string | null;
}): Promise<CvExtraction> {
  const filePath = path.join(process.cwd(), "media", opts.filename);
  let buf: Buffer;
  try {
    buf = await fs.readFile(filePath);
  } catch (err) {
    console.warn("[cvScan] could not read file:", filePath, err);
    return { text: "" };
  }

  const ext = (opts.filename.split(".").pop() || "").toLowerCase();
  const mime = (opts.mimeType || "").toLowerCase();

  let text = "";
  try {
    if (mime === "application/pdf" || ext === "pdf") {
      // pdf-parse v2 exposes a class — instantiate with `data`, call getText().
      // Dynamic import so Next's bundler doesn't try to resolve at build time.
      const mod: any = await import("pdf-parse");
      const PDFParse = mod.PDFParse || mod.default?.PDFParse;
      if (!PDFParse) throw new Error("pdf-parse: PDFParse class not found");
      const parser = new PDFParse({ data: new Uint8Array(buf) });
      const result = await parser.getText();
      text = String(result?.text || "");
      // Free the underlying pdfjs worker so we don't leak it.
      try { await parser.destroy(); } catch (_) {}
    } else if (
      ext === "docx" ||
      mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const mammoth: any = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer: buf });
      text = String(result?.value || "");
    } else if (ext === "doc" || mime === "application/msword") {
      // legacy .doc: mammoth can't read it, just skip.
      text = "";
    }
  } catch (err) {
    console.warn("[cvScan] text extraction failed:", err);
    text = "";
  }

  return { text, ...extractFields(text) };
}

function extractFields(text: string): Partial<CvExtraction> {
  if (!text) return {};
  const out: Partial<CvExtraction> = {};

  // ---- Email (used for confirmation, not normally overwritten) ----
  const emailMatch = text.match(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
  );
  if (emailMatch) out.email = emailMatch[0];

  // ---- LinkedIn URL or handle ----
  // Try in order of confidence:
  //   1. Full URL with linkedin.com/in/...
  //   2. "LinkedIn:" / "LinkedIn -" label followed by a URL or handle
  //   3. Bare "in/<handle>" near the word "linkedin"
  let linkedin: string | undefined;
  const liUrlMatch = text.match(
    /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/(?:in|pub|company)\/[A-Za-z0-9_\-%./]+/i,
  );
  if (liUrlMatch) {
    let url = liUrlMatch[0];
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    linkedin = url.replace(/[.,;)>\]]+$/g, "");
  } else {
    const labeled = text.match(
      /linkedin[\s\-:|]+(?:profile[\s:]+)?((?:https?:\/\/)?[^\s,;|<>"]+)/i,
    );
    if (labeled && labeled[1]) {
      let url = labeled[1];
      // Strip leading punctuation a PDF can leave.
      url = url.replace(/^[^A-Za-z0-9+/]+/, "");
      if (/^\/?in\//i.test(url)) {
        linkedin = "https://linkedin.com/" + url.replace(/^\//, "");
      } else if (/linkedin\.com\//i.test(url)) {
        linkedin = (/^https?:\/\//i.test(url) ? url : "https://" + url).replace(
          /[.,;)>\]]+$/g,
          "",
        );
      } else if (/^[A-Za-z0-9_\-]{3,}$/.test(url)) {
        // Bare handle
        linkedin = "https://linkedin.com/in/" + url;
      }
    }
  }
  if (linkedin) out.linkedin = linkedin;

  // ---- Phone number ----
  // Heuristics tuned against real CVs:
  //   - Prefer international format (starts with `+`).
  //   - Otherwise require at least one separator (space/dash/dot/paren)
  //     between digit groups so we don't match year ranges like
  //     "2021-2024" or postal codes.
  //   - Reject matches whose digit groups all look like 4-digit years.
  //   - Reject matches that look like dates.
  const phoneCandidates: { raw: string; score: number }[] = [];
  // Loose: any digit run with optional +, parens, spaces, dots, dashes.
  // We sanity-check each match in code below.
  const phoneRe = /(?<!\d)\+?\d[\d\s.\-()]{7,20}\d(?!\d)/g;
  const isYearLike = (g: string) =>
    g.length === 4 && Number(g) >= 1900 && Number(g) <= 2099;
  const looksLikeDate = (s: string) =>
    /\b\d{4}[\s\-/.]\d{1,2}([\s\-/.]\d{1,2})?\b/.test(s) ||
    /\b\d{1,2}[\s\-/.]\d{1,2}[\s\-/.]\d{2,4}\b/.test(s);

  for (const m of text.matchAll(phoneRe)) {
    const raw = m[0].trim();
    const digits = raw.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) continue;
    if (looksLikeDate(raw)) continue;

    const groups = raw.split(/[\s.\-]+/).filter(Boolean);
    // If most groups are 4-digit years, skip — that's a date range.
    const yearishGroups = groups.filter(isYearLike).length;
    if (yearishGroups >= 2) continue;
    if (groups.length >= 2 && yearishGroups === groups.length - 1) continue;

    // Reject when nothing about the match looks phone-like: no `+`, no `(`,
    // no separator, and not exactly 10 digits. That filters bare 11+ digit
    // runs that are usually IDs, account numbers, or concatenated years.
    const hasCountry = raw.startsWith("+");
    const hasParen = /\(/.test(raw);
    const hasSeparator = /[\s.\-]/.test(raw);
    if (!hasCountry && !hasParen && !hasSeparator && digits.length !== 10) continue;

    let score = 0;
    if (hasCountry) score += 10;
    if (hasParen) score += 3;
    if ((raw.match(/[\s.\-]/g) || []).length >= 1) score += 2;
    if (digits.length === 10 || digits.length === 11 || digits.length === 12) score += 1;
    phoneCandidates.push({ raw, score });
  }
  if (phoneCandidates.length > 0) {
    phoneCandidates.sort((a, b) => b.score - a.score);
    out.phone = phoneCandidates[0].raw.replace(/\s+/g, " ").trim();
  }

  // ---- Name heuristic ----
  // First non-empty line that's letters/spaces/dots/hyphens, ≤ 60 chars,
  // 2–5 words, and not a section title.
  const sectionTitles = new Set([
    "curriculum vitae",
    "resume",
    "cv",
    "profile",
    "summary",
    "objective",
    "contact",
  ]);
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines.slice(0, 8)) {
    if (sectionTitles.has(line.toLowerCase())) continue;
    if (!/^[A-Za-zÀ-ÿ.\-' ]{3,60}$/.test(line)) continue;
    const words = line.split(/\s+/);
    if (words.length < 2 || words.length > 5) continue;
    // Require at least one word to start with an uppercase letter.
    if (!words.some((w) => /^[A-ZÀ-Þ]/.test(w))) continue;
    out.fullName = line;
    break;
  }

  return out;
}
