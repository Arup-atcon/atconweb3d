import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "home_hero_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_hero_subtitle1" varchar,
      ADD COLUMN IF NOT EXISTS "home_hero_subtitle2" varchar,
      ADD COLUMN IF NOT EXISTS "home_cta_primary_label" varchar,
      ADD COLUMN IF NOT EXISTS "home_cta_secondary_label" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "home_hero_title",
      DROP COLUMN IF EXISTS "home_hero_subtitle1",
      DROP COLUMN IF EXISTS "home_hero_subtitle2",
      DROP COLUMN IF EXISTS "home_cta_primary_label",
      DROP COLUMN IF EXISTS "home_cta_secondary_label";
  `);
}
