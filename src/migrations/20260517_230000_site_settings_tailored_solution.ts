import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * Adds the Tailored-Solution card (5-step questionnaire) text fields to
 * site_settings.
 *
 * NOTE: Payload's nested group flattening drops the parent group prefix for
 * the second level — even though `tailoredSolution` lives under `home` in the
 * schema, the generated columns are `tailored_solution_*`, NOT
 * `home_tailored_solution_*`. Keep the column names in sync with the SELECT
 * Payload issues at read time.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "tailored_solution_eyebrow" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_heading_line1" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_heading_line2" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_step1_title" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_step2_title" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_step3_title" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_step4_title" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_step5_title" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_options_subtitle" varchar,
      ADD COLUMN IF NOT EXISTS "tailored_solution_step5_subtitle" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "tailored_solution_eyebrow",
      DROP COLUMN IF EXISTS "tailored_solution_heading_line1",
      DROP COLUMN IF EXISTS "tailored_solution_heading_line2",
      DROP COLUMN IF EXISTS "tailored_solution_step1_title",
      DROP COLUMN IF EXISTS "tailored_solution_step2_title",
      DROP COLUMN IF EXISTS "tailored_solution_step3_title",
      DROP COLUMN IF EXISTS "tailored_solution_step4_title",
      DROP COLUMN IF EXISTS "tailored_solution_step5_title",
      DROP COLUMN IF EXISTS "tailored_solution_options_subtitle",
      DROP COLUMN IF EXISTS "tailored_solution_step5_subtitle";
  `);
}
