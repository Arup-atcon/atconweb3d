/**
 * Seeds the page globals through the real /api/seed endpoint and asserts they
 * were actually filled — the failure mode here is a green deploy with a site
 * that renders code fallbacks and no imagery.
 *
 *   TEST_DATABASE_URI=postgres://... npx tsx scripts/verify-seed-site.ts
 */
import { Pool } from "pg";

const uri = process.env.TEST_DATABASE_URI;
if (!uri) {
  console.error("TEST_DATABASE_URI is required");
  process.exit(1);
}

async function main() {
  process.env.DATABASE_URI = uri;
  process.env.MIGRATE_SECRET = "audit-secret";
  process.env.PAYLOAD_SECRET ??= "audit-secret-audit-secret";
  process.env.PAYLOAD_DB_PUSH = "false";

  const { POST } = await import("../src/app/api/seed/route");
  const call = async (target: string) => {
    const res = await POST(
      new Request("http://localhost/api/seed", {
        method: "POST",
        headers: {
          authorization: "Bearer audit-secret",
          "content-type": "application/json",
        },
        body: JSON.stringify({ target, mode: "fill-missing" }),
      }),
    );
    return { status: res.status, body: (await res.json()) as any };
  };

  const first = await call("site");
  console.log(`site seed:   HTTP ${first.status} ok=${first.body.ok}`);
  console.log(`  site=${JSON.stringify(first.body.site)}`);
  if (first.body.error) console.error(`  error: ${first.body.error}`);

  const failures: string[] = [];
  if (!first.body.ok) failures.push(`site seed failed: ${first.body.error}`);

  const pool = new Pool({ connectionString: uri });

  // The globals must actually hold content now.
  const checks: { label: string; sql: string }[] = [
    { label: "home hero title", sql: `SELECT hero_title AS v FROM home_page` },
    {
      label: "home problems items",
      sql: `SELECT count(*)::text AS v FROM home_page_problems_items`,
    },
    {
      label: "home services cards",
      sql: `SELECT count(*)::text AS v FROM home_page_services_cards`,
    },
    {
      label: "home impact stats",
      sql: `SELECT count(*)::text AS v FROM home_page_impact_stats`,
    },
    {
      label: "career hero title",
      sql: `SELECT hero_title AS v FROM career_page`,
    },
    {
      label: "contact hero title",
      sql: `SELECT hero_title AS v FROM contact_page`,
    },
    {
      label: "insights hero title",
      sql: `SELECT hero_title AS v FROM insights_page`,
    },
    // header.logo is intentionally left empty — the built-in ATCON SVG is used.
    {
      label: "footer address",
      sql: `SELECT footer_address AS v FROM site_settings`,
    },
    { label: "media uploaded", sql: `SELECT count(*)::text AS v FROM media` },
  ];

  for (const c of checks) {
    const { rows } = await pool.query<{ v: string | null }>(c.sql);
    const v = rows[0]?.v ?? null;
    const empty = v === null || v === "" || v === "0";
    console.log(`  ${empty ? "EMPTY" : "ok   "}  ${c.label}: ${v ?? "null"}`);
    if (empty) failures.push(`${c.label} is empty after seeding`);
  }

  // Contact must leave the Payload default hero — that is what production had
  // when fill-missing “kept” contact-page and the content assert failed.
  const { rows: contactHero } = await pool.query<{ v: string | null }>(
    `SELECT hero_title AS v FROM contact_page LIMIT 1`,
  );
  const contactTitle = contactHero[0]?.v ?? "";
  if (/simplify what.?s slowing/i.test(contactTitle)) {
    failures.push(
      `contact hero still the Payload default (${contactTitle}) — seed skipped fill`,
    );
  }
  if (!/talk about what/i.test(contactTitle)) {
    failures.push(`contact hero missing seed copy (${contactTitle || "null"})`);
  }

  // Simulate production: “saved defaults” in the DB, then re-seed.
  await pool.query(`UPDATE contact_page SET hero_title = $1`, [
    "Let's Simplify What's Slowing You Down",
  ]);
  const recover = await call("site");
  console.log(
    `recover defaults: HTTP ${recover.status} site=${JSON.stringify(recover.body.site)}`,
  );
  if (!recover.body.site?.filled?.includes("contact-page")) {
    failures.push(
      "site seed must refill contact-page when hero is still the Payload default",
    );
  }
  const { rows: recovered } = await pool.query<{ v: string | null }>(
    `SELECT hero_title AS v FROM contact_page LIMIT 1`,
  );
  if (!/talk about what/i.test(recovered[0]?.v ?? "")) {
    failures.push(
      `contact hero not restored after default refill (${recovered[0]?.v ?? "null"})`,
    );
  }

  await pool.end();

  // Second run must not overwrite editor-owned content.
  const second = await call("site");
  console.log(
    `second run:  HTTP ${second.status} site=${JSON.stringify(second.body.site)}`,
  );
  if (second.body.site?.seeded !== false) {
    failures.push("second site seed should have skipped (already populated)");
  }

  console.log("");
  if (failures.length) {
    console.error(`FAILURES (${failures.length}):`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("SITE CONTENT SEEDED AND PROTECTED ON RE-RUN");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
