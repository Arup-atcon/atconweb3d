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

/** Split on top-level commas, ignoring commas inside parens or quotes. */
function splitTopLevel(body: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let current = "";
  for (const ch of body) {
    if (quote) {
      current += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current);
  return parts;
}

const TABLE_CONSTRAINT_START =
  /^(CONSTRAINT|PRIMARY\s+KEY|UNIQUE|FOREIGN\s+KEY|CHECK|EXCLUDE|LIKE)\b/i;

/**
 * Turn a CREATE TABLE that was skipped ("already exists" from the v2 schema)
 * into additive ALTER TABLE ... ADD COLUMN IF NOT EXISTS statements, so an
 * existing table is reconciled up to the v3 shape instead of silently keeping
 * v2 columns (which later breaks FK/index statements with 42703).
 *
 * Deliberately additive only: never drops or retypes anything, so existing
 * production rows are untouched. NOT NULL is relaxed when the column has no
 * default, because a populated table cannot take a NOT NULL column.
 */
export function createTableToAddColumns(stmt: string): string[] {
  const head = stmt.match(
    /^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?((?:"[^"]+"|[A-Za-z_][\w$]*)(?:\s*\.\s*(?:"[^"]+"|[A-Za-z_][\w$]*))?)\s*\(/i,
  );
  if (!head) return [];

  const open = stmt.indexOf("(", head[0].length - 1);
  if (open === -1) return [];
  let depth = 0;
  let close = -1;
  let quote: string | null = null;
  for (let i = open; i < stmt.length; i += 1) {
    const ch = stmt[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        close = i;
        break;
      }
    }
  }
  if (close === -1) return [];

  const table = head[1].replace(/\s*\.\s*/, ".");
  const adds: string[] = [];

  for (const rawPart of splitTopLevel(stmt.slice(open + 1, close))) {
    const part = rawPart.trim();
    if (!part || TABLE_CONSTRAINT_START.test(part)) continue;

    const nameMatch = part.match(
      /^(?:"([^"]+)"|([A-Za-z_][\w$]*))\s+([\s\S]+)$/,
    );
    if (!nameMatch) continue;
    const column = nameMatch[1] ?? nameMatch[2];

    let def = nameMatch[3].trim();
    // The table already exists with its own PK/identity and FKs are re-added
    // by later statements in the same migration.
    def = def
      .replace(/\bPRIMARY\s+KEY\b/gi, "")
      .replace(/\bREFERENCES\b[\s\S]*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!/\bDEFAULT\b/i.test(def)) {
      def = def.replace(/\bNOT\s+NULL\b/gi, "").trim();
    }
    def = def.replace(/\s+/g, " ").trim();
    if (!def) continue;

    adds.push(
      `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS "${column}" ${def}`,
    );
  }

  return adds;
}

/**
 * Azure Postgres demands TLS; a local/socket Postgres usually has none, and
 * offering SSL there fails the handshake outright. Honour sslmode when present.
 */
export function requiresSsl(connectionString: string | undefined): boolean {
  if (!connectionString) return false;
  let host = "";
  let sslmode: string | null = null;
  try {
    const url = new URL(connectionString);
    host = url.hostname.toLowerCase();
    sslmode = url.searchParams.get("sslmode");
  } catch {
    return true;
  }
  if (sslmode) return !["disable", "allow"].includes(sslmode.toLowerCase());
  if (!host) return false; // unix socket
  return !(
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local")
  );
}
