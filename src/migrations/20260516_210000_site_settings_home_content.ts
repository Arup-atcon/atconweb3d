import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "home_service5_description" varchar,
      ADD COLUMN IF NOT EXISTS "home_growth_heading" varchar,
      ADD COLUMN IF NOT EXISTS "home_problem01_label" varchar,
      ADD COLUMN IF NOT EXISTS "home_problem02_label" varchar,
      ADD COLUMN IF NOT EXISTS "home_problem04_label" varchar,
      ADD COLUMN IF NOT EXISTS "home_atcon_gap_body" varchar,
      ADD COLUMN IF NOT EXISTS "home_what_we_offer_heading" varchar,
      ADD COLUMN IF NOT EXISTS "home_what_we_offer_subline" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar2_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar2_description" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar3_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar3_description" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar4_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar4_description" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar5_title" varchar,
      ADD COLUMN IF NOT EXISTS "home_pillar5_description" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "home_service5_description",
      DROP COLUMN IF EXISTS "home_growth_heading",
      DROP COLUMN IF EXISTS "home_problem01_label",
      DROP COLUMN IF EXISTS "home_problem02_label",
      DROP COLUMN IF EXISTS "home_problem04_label",
      DROP COLUMN IF EXISTS "home_atcon_gap_body",
      DROP COLUMN IF EXISTS "home_what_we_offer_heading",
      DROP COLUMN IF EXISTS "home_what_we_offer_subline",
      DROP COLUMN IF EXISTS "home_pillar2_title",
      DROP COLUMN IF EXISTS "home_pillar2_description",
      DROP COLUMN IF EXISTS "home_pillar3_title",
      DROP COLUMN IF EXISTS "home_pillar3_description",
      DROP COLUMN IF EXISTS "home_pillar4_title",
      DROP COLUMN IF EXISTS "home_pillar4_description",
      DROP COLUMN IF EXISTS "home_pillar5_title",
      DROP COLUMN IF EXISTS "home_pillar5_description";
  `);
}
