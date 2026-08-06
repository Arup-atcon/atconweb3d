/**
 * Regression test for the production seed failure and its data-safety flip side.
 *
 * Production's articles predate the versions table, so they can be published (or
 * have a NULL status) with no row in `_insights_v`. Payload's `find` misses those
 * even with `draft: true`, and creating over one trips the unique slug — that is
 * the "The following field is invalid: slug" failure the deploy hit.
 *
 * Two cases, and the second one is the dangerous one:
 *   A. legacy row with no body     → seed fills it in
 *   B. legacy row WITH a body      → seed skips it, content untouched
 *
 * If B ever regresses, a deploy would overwrite real published articles.
 *
 *   TEST_DATABASE_URI=postgres://... npx tsx scripts/verify-seed-legacy.ts
 */
import { Pool } from "pg";

const uri = process.env.TEST_DATABASE_URI;
if (!uri) {
  console.error("TEST_DATABASE_URI is required");
  process.exit(1);
}

const EMPTY_SLUG = "ai-roi-question"; // legacy, no body → should be filled
const FULL_SLUG = "agentic-ai-healthcare"; // legacy, has body → must be skipped

async function main() {
  process.env.DATABASE_URI = uri;
  process.env.MIGRATE_SECRET = "audit-secret";
  process.env.PAYLOAD_SECRET ??= "audit-secret-audit-secret";
  process.env.PAYLOAD_DB_PUSH = "false";

  const pool = new Pool({ connectionString: uri });
  const failures: string[] = [];

  // Case B needs a real body, so let the seed build one, then strip the row back
  // to the legacy shape: published, but with no version rows.
  const { POST } = await import("../src/app/api/seed/route");
  const seed = async () => {
    const res = await POST(
      new Request("http://localhost/api/seed", {
        method: "POST",
        headers: {
          authorization: "Bearer audit-secret",
          "content-type": "application/json",
        },
        body: JSON.stringify({ target: "insights", mode: "fill-missing" }),
      }),
    );
    return { status: res.status, body: (await res.json()) as any };
  };

  const first = await seed();
  if (!first.body.ok) {
    console.error(`initial seed failed: ${first.body.error}`);
    process.exit(1);
  }

  const idOf = async (slug: string) => {
    const { rows } = await pool.query<{ id: number }>(
      `SELECT id FROM insights WHERE slug = $1`,
      [slug],
    );
    return rows[0]?.id;
  };
  const bodyCount = async (id: number) => {
    const { rows } = await pool.query<{ c: string }>(
      `SELECT count(*)::text AS c FROM insights_blocks_paragraph WHERE _parent_id = $1`,
      [id],
    );
    return Number(rows[0].c);
  };

  const fullId = (await idOf(FULL_SLUG))!;
  const emptyId = (await idOf(EMPTY_SLUG))!;
  const fullBodyBefore = await bodyCount(fullId);
  const { rows: titleBefore } = await pool.query<{ title: string }>(
    `SELECT title FROM insights WHERE id = $1`,
    [fullId],
  );

  // Strip both rows to the legacy shape.
  await pool.query(`DELETE FROM _insights_v WHERE parent_id = ANY($1)`, [
    [fullId, emptyId],
  ]);
  await pool.query(`UPDATE insights SET _status = 'published' WHERE id = $1`, [
    fullId,
  ]);
  // The empty one loses its whole body, standing in for a thin legacy article.
  // Every block type, or the seed rightly sees leftover blocks and skips it.
  for (const table of [
    "insights_blocks_paragraph",
    "insights_blocks_heading",
    "insights_blocks_quote",
    "insights_blocks_image",
    "insights_blocks_list",
  ]) {
    await pool.query(`DELETE FROM ${table} WHERE _parent_id = $1`, [emptyId]);
  }
  await pool.query(`UPDATE insights SET _status = NULL WHERE id = $1`, [
    emptyId,
  ]);

  console.log(
    `legacy shape ready: ${FULL_SLUG} (published, ${fullBodyBefore} paragraphs, no versions), ${EMPTY_SLUG} (status NULL, no body)`,
  );

  const second = await seed();
  console.log(`\nseed: HTTP ${second.status} ok=${second.body.ok}`);
  if (!second.body.ok) {
    failures.push(`seed failed on legacy rows: ${second.body.error}`);
  }

  const results: { slug: string; action: string; blocks: number }[] =
    second.body.results ?? [];
  const actionOf = (slug: string) =>
    results.find((r) => r.slug === slug)?.action ?? "none";

  console.log(`  ${FULL_SLUG}: ${actionOf(FULL_SLUG)}`);
  console.log(`  ${EMPTY_SLUG}: ${actionOf(EMPTY_SLUG)}`);

  if (actionOf(FULL_SLUG) !== "skipped") {
    failures.push(
      `${FULL_SLUG} was ${actionOf(FULL_SLUG)} — a published legacy article must be skipped, not rewritten`,
    );
  }
  if (actionOf(EMPTY_SLUG) === "skipped") {
    failures.push(`${EMPTY_SLUG} was skipped but had no body to show`);
  }

  const fullBodyAfter = await bodyCount(fullId);
  const { rows: titleAfter } = await pool.query<{ title: string }>(
    `SELECT title FROM insights WHERE id = $1`,
    [fullId],
  );
  console.log(
    `  ${FULL_SLUG} paragraphs: ${fullBodyBefore} → ${fullBodyAfter}, title unchanged: ${titleBefore[0].title === titleAfter[0].title}`,
  );
  if (fullBodyAfter !== fullBodyBefore) {
    failures.push(
      `${FULL_SLUG} body changed (${fullBodyBefore} → ${fullBodyAfter}) — existing content was overwritten`,
    );
  }

  const emptyBodyAfter = await bodyCount(emptyId);
  console.log(`  ${EMPTY_SLUG} paragraphs after fill: ${emptyBodyAfter}`);
  if (emptyBodyAfter === 0) {
    failures.push(`${EMPTY_SLUG} was not filled`);
  }

  // No duplicate slugs may exist afterwards.
  const { rows: dupes } = await pool.query<{ slug: string; c: string }>(
    `SELECT slug, count(*)::text AS c FROM insights GROUP BY slug HAVING count(*) > 1`,
  );
  if (dupes.length) {
    failures.push(
      `duplicate slugs created: ${dupes.map((d) => d.slug).join(", ")}`,
    );
  }
  await pool.end();

  console.log("");
  if (failures.length) {
    console.error(`FAILURES (${failures.length}):`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("LEGACY ARTICLES: FILLED WHEN EMPTY, PRESERVED WHEN NOT");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
