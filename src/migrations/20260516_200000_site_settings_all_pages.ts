import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "home_trusted_eyebrow" varchar,
      ADD COLUMN IF NOT EXISTS "career_hero_title" varchar,
      ADD COLUMN IF NOT EXISTS "career_hero_subtitle" varchar,
      ADD COLUMN IF NOT EXISTS "career_hero_cta_primary_label" varchar,
      ADD COLUMN IF NOT EXISTS "career_hero_cta_secondary_label" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop1" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop2_title" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop2_body" varchar,
      ADD COLUMN IF NOT EXISTS "career_content_value_prop3" varchar,
      ADD COLUMN IF NOT EXISTS "contact_hero_title" varchar,
      ADD COLUMN IF NOT EXISTS "contact_hero_subtitle" varchar,
      ADD COLUMN IF NOT EXISTS "contact_content_intro_heading" varchar,
      ADD COLUMN IF NOT EXISTS "contact_content_intro_body" varchar,
      ADD COLUMN IF NOT EXISTS "privacy_content_last_updated" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "home_trusted_eyebrow",
      DROP COLUMN IF EXISTS "career_hero_title",
      DROP COLUMN IF EXISTS "career_hero_subtitle",
      DROP COLUMN IF EXISTS "career_hero_cta_primary_label",
      DROP COLUMN IF EXISTS "career_hero_cta_secondary_label",
      DROP COLUMN IF EXISTS "career_content_value_prop1",
      DROP COLUMN IF EXISTS "career_content_value_prop2_title",
      DROP COLUMN IF EXISTS "career_content_value_prop2_body",
      DROP COLUMN IF EXISTS "career_content_value_prop3",
      DROP COLUMN IF EXISTS "contact_hero_title",
      DROP COLUMN IF EXISTS "contact_hero_subtitle",
      DROP COLUMN IF EXISTS "contact_content_intro_heading",
      DROP COLUMN IF EXISTS "contact_content_intro_body",
      DROP COLUMN IF EXISTS "privacy_content_last_updated";
  `);
}
