/**
 * Minimal Lexical JSON → HTML for job description modals.
 * Covers paragraphs, headings, lists, links, and common inline marks.
 */
export function lexicalToHtml(rich: unknown): string {
  if (!rich || typeof rich !== "object") return "";
  const root = (rich as { root?: unknown }).root;
  if (!root) return "";
  return lexNode(root).trim();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function lexNode(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const n = node as {
    type?: string;
    text?: string;
    format?: number;
    tag?: string;
    listType?: string;
    url?: string;
    fields?: { url?: string; newTab?: boolean };
    children?: unknown[];
  };
  const t = n.type;

  if (t === "text") {
    let html = escapeHtml(n.text || "");
    const fmt = n.format || 0;
    if (fmt & 1) html = `<strong>${html}</strong>`;
    if (fmt & 2) html = `<em>${html}</em>`;
    if (fmt & 4) html = `<s>${html}</s>`;
    if (fmt & 8) html = `<u>${html}</u>`;
    if (fmt & 16) html = `<code>${html}</code>`;
    return html;
  }
  if (t === "linebreak") return "<br>";

  const kids = (n.children || []).map(lexNode).join("");

  if (t === "root") return kids;
  if (t === "paragraph") return `<p>${kids || "&nbsp;"}</p>`;
  if (t === "heading") {
    const tag = (n.tag || "h3").replace(/[^a-z0-9]/gi, "") || "h3";
    return `<${tag}>${kids}</${tag}>`;
  }
  if (t === "list") {
    const tag = n.listType === "number" ? "ol" : "ul";
    return `<${tag}>${kids}</${tag}>`;
  }
  if (t === "listitem") return `<li>${kids}</li>`;
  if (t === "link") {
    const url = n.fields?.url || n.url || "#";
    const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : "#";
    const target = n.fields?.newTab
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
    return `<a href="${escapeHtml(safe)}"${target}>${kids}</a>`;
  }
  if (t === "quote") return `<blockquote>${kids}</blockquote>`;
  return kids;
}

export function plainTextToHtml(text: string | null | undefined): string {
  if (!text?.trim()) return "";
  return text
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("");
}
