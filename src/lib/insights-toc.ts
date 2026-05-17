type LexicalRoot = { root?: { children?: unknown[] } };
type HeadingNode = { type?: string; tag?: string; children?: { text?: string }[] };

function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function headingText(node: HeadingNode): string {
  return (node.children ?? [])
    .map((c) => c?.text ?? "")
    .join("")
    .trim();
}

export type TocItem = { id: string; text: string };

/** Walks the lexical body in document order and produces the ordered list of
 *  h2 TOC items with deduplicated ids (`foo`, `foo-2`, `foo-3`, ...). Used by
 *  both the page renderer (to assign `id` attributes) and the StickyToc (to
 *  set up scroll-spy targets) so the two stay in sync. */
export function buildToc(body: unknown): TocItem[] {
  const root = (body as LexicalRoot)?.root;
  if (!root || !Array.isArray(root.children)) return [];
  const seen = new Map<string, number>();
  const out: TocItem[] = [];
  for (const child of root.children) {
    if (!child || typeof child !== "object") continue;
    const c = child as HeadingNode;
    if (c.type !== "heading" || c.tag !== "h2") continue;
    const text = headingText(c);
    if (!text) continue;
    const base = slugifyText(text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.push({ id: n === 1 ? base : `${base}-${n}`, text });
  }
  return out;
}
