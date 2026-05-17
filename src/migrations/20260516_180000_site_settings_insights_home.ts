import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "newsletter_heading" varchar,
      ADD COLUMN IF NOT EXISTS "newsletter_lead" varchar,
      ADD COLUMN IF NOT EXISTS "newsletter_placeholder" varchar,
      ADD COLUMN IF NOT EXISTS "newsletter_submit_label" varchar,
      ADD COLUMN IF NOT EXISTS "newsletter_note" varchar,
      ADD COLUMN IF NOT EXISTS "resources_eyebrow" varchar,
      ADD COLUMN IF NOT EXISTS "resources_heading" varchar,
      ADD COLUMN IF NOT EXISTS "resources_lead" varchar,
      ADD COLUMN IF NOT EXISTS "resources_card_cta" varchar,
      ADD COLUMN IF NOT EXISTS "home_service4_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_service5_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_process_step1" varchar,
      ADD COLUMN IF NOT EXISTS "home_process_step2" varchar,
      ADD COLUMN IF NOT EXISTS "home_process_step3" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar_deep_partnerships" varchar,
      ADD COLUMN IF NOT EXISTS "home_testimonials_heading" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "newsletter_heading",
      DROP COLUMN IF EXISTS "newsletter_lead",
      DROP COLUMN IF EXISTS "newsletter_placeholder",
      DROP COLUMN IF EXISTS "newsletter_submit_label",
      DROP COLUMN IF EXISTS "newsletter_note",
      DROP COLUMN IF EXISTS "resources_eyebrow",
      DROP COLUMN IF EXISTS "resources_heading",
      DROP COLUMN IF EXISTS "resources_lead",
      DROP COLUMN IF EXISTS "resources_card_cta",
      DROP COLUMN IF EXISTS "home_service4_title",
      DROP COLUMN IF EXISTS "home_service5_title",
      DROP COLUMN IF EXISTS "home_process_step1",
      DROP COLUMN IF EXISTS "home_process_step2",
      DROP COLUMN IF EXISTS "home_process_step3",
      DROP COLUMN IF EXISTS "home_pillar_deep_partnerships",
      DROP COLUMN IF EXISTS "home_testimonials_heading";
  `);
}
