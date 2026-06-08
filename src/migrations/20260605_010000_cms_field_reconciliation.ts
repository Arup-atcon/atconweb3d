import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

// CMS field reconciliation:
//  ADD    home.problem03Label                 -> wires the "Too Many Vendors" card
//  ADD    contactContent.formHeading          -> contact form heading
//  ADD    contactContent.formSubmitLabel      -> contact form submit button
//  REMOVE careerContent.valueProp1/2Title/2Body/3 -> collision-prone (strings
//         reused 5-7x as Framer component defaults; editing them corrupted
//         unrelated cards). Career body copy is edited in Framer instead.
// Removing these columns only drops the (broken) CMS editing controls — the
// website text itself is unaffected (it lives in the Framer bundle).

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "home_problem03_label" varchar,
      ADD COLUMN IF NOT EXISTS "contact_content_form_heading" varchar,
      ADD COLUMN IF NOT EXISTS "contact_content_form_submit_label" varchar,
      DROP COLUMN IF EXISTS "career_content_value_prop1",
      DROP COLUMN IF EXISTS "career_content_value_prop2_title",
      DROP COLUMN IF EXISTS "career_content_value_prop2_body",
      DROP COLUMN IF EXISTS "career_content_value_prop3";
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "home_problem03_label",
      DROP COLUMN IF EXISTS "contact_content_form_heading",
      DROP COLUMN IF EXISTS "contact_content_form_submit_label",
      ADD COLUMN IF NOT EXISTS "career_content_value_prop1" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop2_title" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop2_body" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop3" varchar;
  `);
}
