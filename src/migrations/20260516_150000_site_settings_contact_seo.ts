import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "contact_address" varchar,
      ADD COLUMN IF NOT EXISTS "contact_primary_phone" varchar,
      ADD COLUMN IF NOT EXISTS "contact_secondary_phone" varchar,
      ADD COLUMN IF NOT EXISTS "home_seo_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_seo_description" varchar,
      ADD COLUMN IF NOT EXISTS "career_seo_title" varchar,
      ADD COLUMN IF NOT EXISTS "career_seo_description" varchar,
      ADD COLUMN IF NOT EXISTS "contact_seo_title" varchar,
      ADD COLUMN IF NOT EXISTS "contact_seo_description" varchar,
      ADD COLUMN IF NOT EXISTS "privacy_policy_seo_title" varchar,
      ADD COLUMN IF NOT EXISTS "privacy_policy_seo_description" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "contact_address",
      DROP COLUMN IF EXISTS "contact_primary_phone",
      DROP COLUMN IF EXISTS "contact_secondary_phone",
      DROP COLUMN IF EXISTS "home_seo_title",
      DROP COLUMN IF EXISTS "home_seo_description",
      DROP COLUMN IF EXISTS "career_seo_title",
      DROP COLUMN IF EXISTS "career_seo_description",
      DROP COLUMN IF EXISTS "contact_seo_title",
      DROP COLUMN IF EXISTS "contact_seo_description",
      DROP COLUMN IF EXISTS "privacy_policy_seo_title",
      DROP COLUMN IF EXISTS "privacy_policy_seo_description";
  `);
}
