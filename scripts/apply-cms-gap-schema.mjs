/**
 * Non-interactive schema bootstrap for local CMS gap fields.
 * Adds missing columns/tables for Site Settings / Home wizard / Career /
 * Insights without drizzle interactive rename prompts.
 *
 * Usage: from atcon-website-v3 with .env.local loaded:
 *   node --import tsx scripts/apply-cms-gap-schema.mjs
 */
import pg from "pg";

const { Pool } = pg;
const uri = process.env.DATABASE_URI;
if (!uri) {
  console.error("DATABASE_URI required");
  process.exit(1);
}

const pool = new Pool({
  connectionString: uri,
  ssl:
    uri.includes("localhost") || uri.includes("127.0.0.1")
      ? false
      : { rejectUnauthorized: false },
});

async function hasColumn(client, table, col) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2`,
    [table, col],
  );
  return rows.length > 0;
}

async function addColumn(client, table, col, ddl) {
  if (!(await tableExists(client, table))) {
    console.log(`  skip ${table}.${col} (table missing)`);
    return;
  }
  if (await hasColumn(client, table, col)) {
    console.log(`  ok  ${table}.${col}`);
    return;
  }
  await client.query(`ALTER TABLE "${table}" ADD COLUMN ${ddl}`);
  console.log(`  +   ${table}.${col}`);
}

async function tableExists(client, table) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  return rows.length > 0;
}

async function ensureTable(client, name, createSql) {
  if (await tableExists(client, name)) {
    console.log(`  ok  table ${name}`);
    return;
  }
  await client.query(createSql);
  console.log(`  +   table ${name}`);
}

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    console.log("=== site_settings scalars ===");
    const siteCols = [
      ["footer_address_field_label", "varchar"],
      ["footer_phone_field_label", "varchar"],
      ["footer_email_field_label", "varchar"],
      ["not_found_heading", "varchar"],
      ["not_found_body", "varchar"],
      ["not_found_primary_label", "varchar"],
      ["not_found_primary_href", "varchar"],
      ["not_found_secondary_label", "varchar"],
      ["not_found_secondary_href", "varchar"],
      ["chatbot_enabled", "boolean DEFAULT true"],
      ["chatbot_script_src", "varchar"],
      ["chatbot_tenant", "varchar"],
      ["chatbot_api_url", "varchar"],
      ["analytics_cookie_banner_body", "varchar"],
      ["analytics_cookie_accept_label", "varchar"],
      ["analytics_cookie_decline_label", "varchar"],
    ];
    for (const [col, type] of siteCols) {
      await addColumn(client, "site_settings", col, `"${col}" ${type}`);
      await addColumn(
        client,
        "_site_settings_v",
        `version_${col}`,
        `"version_${col}" ${type}`,
      );
    }

    console.log("=== site_settings notFound.suggestedLinks ===");
    await ensureTable(
      client,
      "site_settings_not_found_suggested_links",
      `CREATE TABLE "site_settings_not_found_suggested_links" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "id" varchar PRIMARY KEY,
        "label" varchar,
        "href" varchar
      )`,
    );
    // soft FK (payload uses cascade in migrations; keep simple)
    await client.query(`
      DO $$ BEGIN
        ALTER TABLE "site_settings_not_found_suggested_links"
          ADD CONSTRAINT "site_settings_not_found_suggested_links_parent_id_fk"
          FOREIGN KEY ("_parent_id") REFERENCES "site_settings"("id") ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    `);

    console.log("=== home_page wizard scalars ===");
    const wizardScalars = [
      "wizard_back_label",
      "wizard_submitting_label",
      "wizard_name_label",
      "wizard_name_placeholder",
      "wizard_email_label",
      "wizard_email_placeholder",
      "wizard_company_label",
      "wizard_company_placeholder",
      "wizard_name_required_error",
      "wizard_email_required_error",
      "wizard_email_invalid_error",
      "wizard_company_required_error",
      "wizard_result_thanks",
      "wizard_result_services_label",
      "wizard_result_timeline_label",
      "wizard_result_reach_out",
      "wizard_restart_label",
    ];
    for (const col of wizardScalars) {
      await addColumn(client, "home_page", col, `"${col}" varchar`);
      await addColumn(
        client,
        "_home_page_v",
        `version_${col}`,
        `"version_${col}" varchar`,
      );
    }

    console.log("=== home_page wizard option arrays ===");
    await ensureTable(
      client,
      "home_page_wizard_challenges",
      `CREATE TABLE "home_page_wizard_challenges" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL REFERENCES "home_page"("id") ON DELETE CASCADE,
        "id" varchar PRIMARY KEY,
        "label" varchar,
        "rec_title" varchar,
        "rec_description" varchar,
        "rec_timeline" varchar
      )`,
    );
    await ensureTable(
      client,
      "home_page_wizard_challenges_rec_services",
      `CREATE TABLE "home_page_wizard_challenges_rec_services" (
        "_order" integer NOT NULL,
        "_parent_id" varchar NOT NULL REFERENCES "home_page_wizard_challenges"("id") ON DELETE CASCADE,
        "id" varchar PRIMARY KEY,
        "label" varchar
      )`,
    );
    for (const t of ["timelines", "team_sizes", "budgets"]) {
      await ensureTable(
        client,
        `home_page_wizard_${t}`,
        `CREATE TABLE "home_page_wizard_${t}" (
          "_order" integer NOT NULL,
          "_parent_id" integer NOT NULL REFERENCES "home_page"("id") ON DELETE CASCADE,
          "id" varchar PRIMARY KEY,
          "label" varchar
        )`,
      );
    }

    console.log("=== career_page form error + apply modal fields ===");
    const careerCols = [
      "form_validation_error",
      "form_cv_required_error",
      "form_cv_size_error",
      "form_network_error",
      "form_generic_error",
      "jobs_empty",
      "apply_kicker",
      "apply_close_label",
      "apply_submit_label",
      "apply_success_body",
    ];
    for (const col of careerCols) {
      await addColumn(client, "career_page", col, `"${col}" varchar`);
      await addColumn(
        client,
        "_career_page_v",
        `version_${col}`,
        `"version_${col}" varchar`,
      );
    }

    console.log("=== contact_page error strings ===");
    for (const col of ["form_network_error", "form_generic_error"]) {
      await addColumn(client, "contact_page", col, `"${col}" varchar`);
      if (await tableExists(client, "_contact_page_v")) {
        await addColumn(
          client,
          "_contact_page_v",
          `version_${col}`,
          `"version_${col}" varchar`,
        );
      }
    }

    console.log("=== insights_page newsletter + categories ===");
    const insightsCols = [
      "newsletter_submitting_label",
      "newsletter_email_aria_label",
      "newsletter_success_message",
      "newsletter_error_message",
      "newsletter_invalid_email_message",
      "all_categories_label",
    ];
    for (const col of insightsCols) {
      await addColumn(client, "insights_page", col, `"${col}" varchar`);
      await addColumn(
        client,
        "_insights_page_v",
        `version_${col}`,
        `"version_${col}" varchar`,
      );
    }

    // category enum for labels
    await client.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."enum_insights_page_category_labels_value" AS ENUM(
          'ai','cybersecurity','finance','healthcare','strategy','ecommerce','engineering'
        );
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    `);
    await ensureTable(
      client,
      "insights_page_category_labels",
      `CREATE TABLE "insights_page_category_labels" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL REFERENCES "insights_page"("id") ON DELETE CASCADE,
        "id" varchar PRIMARY KEY,
        "value" "enum_insights_page_category_labels_value",
        "label" varchar
      )`,
    );

    // Clone page block tables for home/career extraSections if missing
    console.log("=== extraSections block tables (home + career) ===");
    const { rows: blockTables } = await client.query(`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public' AND tablename LIKE 'pages_blocks_%'
      ORDER BY 1
    `);
    for (const parent of ["home_page", "career_page"]) {
      for (const { tablename } of blockTables) {
        const newName = tablename.replace(/^pages_/, `${parent}_`);
        if (await tableExists(client, newName)) {
          console.log(`  ok  ${newName}`);
          continue;
        }
        // Create from like structure, then fix parent FK
        await client.query(
          `CREATE TABLE "${newName}" (LIKE "${tablename}" INCLUDING ALL)`,
        );
        // Drop inherited FK constraints that still point at pages
        const { rows: fks } = await client.query(
          `
          SELECT con.conname
          FROM pg_constraint con
          JOIN pg_class rel ON rel.oid = con.conrelid
          WHERE rel.relname = $1 AND con.contype = 'f'
        `,
          [newName],
        );
        for (const fk of fks) {
          await client.query(
            `ALTER TABLE "${newName}" DROP CONSTRAINT "${fk.conname}"`,
          );
        }
        // parent id FK for block roots (those with integer _parent_id)
        const hasParent = await hasColumn(client, newName, "_parent_id");
        if (hasParent) {
          const { rows: dt } = await client.query(
            `SELECT data_type FROM information_schema.columns
             WHERE table_name=$1 AND column_name='_parent_id'`,
            [newName],
          );
          if (dt[0]?.data_type === "integer") {
            await client.query(`
              ALTER TABLE "${newName}"
              ADD CONSTRAINT "${newName}_parent_id_fk"
              FOREIGN KEY ("_parent_id") REFERENCES "${parent}"("id") ON DELETE CASCADE
            `);
          }
        }
        console.log(`  +   ${newName}`);
      }
    }

    await client.query("COMMIT");
    console.log("\n[ok] CMS gap schema applied (add-only, non-interactive).");
  } catch (e) {
    await client.query("ROLLBACK");
    console.error("[fatal]", e);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
