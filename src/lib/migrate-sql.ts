/**
 * Pure helpers for post-deploy SQL migrations.
 * Kept separate from the route so we can unit-test the dangerous bits.
 */

/** Errors that mean “object already present” during CREATE/ADD. */
export const ALREADY_EXISTS_CODES = new Set([
  "42710", // duplicate_object
  "42P07", // duplicate_table / relation (incl. some indexes)
  "42701", // duplicate_column
  "42723", // duplicate_function
  "23505", // unique_violation
]);

/** Errors safe to ignore only on DROP. */
export const MISSING_OBJECT_CODES = new Set([
  "42P01", // undefined_table
  "42703", // undefined_column
  "42704", // undefined_object
]);

export function extractSqlBlocks(upBody: string): string[] {
  const blocks: string[] = [];
  for (const m of upBody.matchAll(
    /db\.execute\(\s*sql\.raw\(\s*`([\s\S]*?)`\s*\)\s*\)/g,
  )) {
    blocks.push(m[1]);
  }
  for (const m of upBody.matchAll(/db\.execute\(\s*sql`([\s\S]*?)`\s*\)/g)) {
    blocks.push(m[1]);
  }
  return blocks;
}

/**
 * Split a SQL template block into single statements.
 * Preserves dollar-quoted bodies (`$$…$$` / `$tag$…$tag$`).
 */
export function splitSqlStatements(block: string): string[] {
  const stmts: string[] = [];
  let current = "";
  let i = 0;
  let inDollar: string | null = null;

  while (i < block.length) {
    if (inDollar) {
      const end = block.indexOf(inDollar, i);
      if (end === -1) {
        current += block.slice(i);
        break;
      }
      current += block.slice(i, end + inDollar.length);
      i = end + inDollar.length;
      inDollar = null;
      continue;
    }

    if (block[i] === "$") {
      const m = block.slice(i).match(/^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/);
      if (m) {
        inDollar = m[0];
        current += m[0];
        i += m[0].length;
        continue;
      }
    }

    if (block[i] === ";") {
      const trimmed = current.trim();
      if (trimmed) stmts.push(trimmed);
      current = "";
      i += 1;
      continue;
    }

    current += block[i];
    i += 1;
  }

  const tail = current.trim();
  if (tail) stmts.push(tail);
  return stmts;
}

export function isDropLike(stmt: string): boolean {
  return (
    /^\s*DROP\b/i.test(stmt) || /^\s*ALTER\s+TABLE\b[\s\S]*\bDROP\b/i.test(stmt)
  );
}

/**
 * Whether a statement failure is safe to ignore during a v2→v3 bridge apply.
 *
 * IMPORTANT: In Postgres, a failed statement aborts the whole open transaction.
 * Callers MUST either:
 *   - run each statement outside a multi-statement transaction (autocommit), or
 *   - use SAVEPOINT / ROLLBACK TO SAVEPOINT around each statement.
 * Catching in JS alone is NOT enough (leads to 25P02).
 */
export function isIdempotentError(err: unknown, stmt: string): boolean {
  const e = err as { code?: string; message?: string };
  const code = e.code ?? "";
  const msg = (e.message ?? "").toLowerCase();

  if (ALREADY_EXISTS_CODES.has(code)) return true;
  if (
    msg.includes("already exists") ||
    msg.includes("duplicate key") ||
    msg.includes("multiple primary keys")
  ) {
    return true;
  }

  if (MISSING_OBJECT_CODES.has(code) && isDropLike(stmt)) return true;
  if (
    isDropLike(stmt) &&
    (msg.includes("does not exist") || msg.includes("undefined"))
  ) {
    return true;
  }

  // Never treat aborted-transaction as "idempotent" — that means the caller
  // forgot to clear the TX after a prior error.
  if (code === "25P02") return false;

  return false;
}

export function statementPreview(stmt: string, max = 160): string {
  return stmt.replace(/\s+/g, " ").trim().slice(0, max);
}
