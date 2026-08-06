/**
 * Helpers for fill-missing page seed: decide whether a globals row already
 * holds real content, or only Payload/schema defaults that still need seed.
 */

/** Straighten curly apostrophes so defaultValue comparisons are reliable. */
export function normalizeCmsText(value: string): string {
  return value
    .replace(/[\u2018\u2019\u02BC\u2032]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Field values that count as empty for bootstrap — still fill, do not “keep”.
 * Keys match Postgres column names on each global table.
 *
 * Only list defaults where seed copy deliberately differs. Career / insights
 * heroes match their field defaults on purpose; treating those as empty would
 * re-write editor edits every deploy.
 *
 * Production failure mode: contact_page.hero_title held “Let's Simplify…”
 * (field default). fill-missing saw IS NOT NULL and skipped forever while the
 * public page never showed the seed hero.
 */
export const SEED_BOOTSTRAP_DEFAULTS: Record<
  string,
  Partial<Record<string, string[]>>
> = {
  contact_page: {
    hero_title: ["Let's Simplify What's Slowing You Down"],
  },
};

export function isBootstrapDefault(
  table: string,
  column: string,
  value: unknown,
): boolean {
  if (value == null) return true;
  const s = String(value).trim();
  if (s === "") return true;
  const defaults = SEED_BOOTSTRAP_DEFAULTS[table]?.[column];
  if (!defaults?.length) return false;
  const n = normalizeCmsText(s);
  return defaults.some((d) => normalizeCmsText(d) === n);
}

/**
 * True when at least one signal column holds non-default content.
 * Empty row / only defaults → false (seed may write).
 */
export function rowHasRealContent(
  table: string,
  columns: string[],
  row: Record<string, unknown> | null | undefined,
): boolean {
  if (!row) return false;
  for (const col of columns) {
    if (!isBootstrapDefault(table, col, row[col])) {
      return true;
    }
  }
  return false;
}
