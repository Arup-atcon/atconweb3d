type HeadingBlock = { blockType?: string; level?: string; text?: string };

function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type TocItem = { id: string; text: string };

/** Walks the blocks body in document order and produces the ordered list of
 *  h2 TOC items with deduplicated ids (`foo`, `foo-2`, `foo-3`, ...). Used by
 *  both the page renderer (to assign `id` attributes) and the StickyToc (to
 *  set up scroll-spy targets) so the two stay in sync. */
export function buildToc(body: unknown): TocItem[] {
  if (!Array.isArray(body)) return [];
  const seen = new Map<string, number>();
  const out: TocItem[] = [];
  for (const block of body) {
    if (!block || typeof block !== "object") continue;
    const b = block as HeadingBlock;
    if (b.blockType !== "heading" || b.level !== "h2") continue;
    const text = (b.text ?? "").trim();
    if (!text) continue;
    const base = slugifyText(text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.push({ id: n === 1 ? base : `${base}-${n}`, text });
  }
  return out;
}
