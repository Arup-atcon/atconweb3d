import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "home_pillar1_description" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat1_prefix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat1_suffix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat2_prefix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat2_suffix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat3_prefix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat3_suffix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat4_prefix" varchar,
      ADD COLUMN IF NOT EXISTS "home_stat4_suffix" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "home_pillar1_description",
      DROP COLUMN IF EXISTS "home_stat1_prefix",
      DROP COLUMN IF EXISTS "home_stat1_suffix",
      DROP COLUMN IF EXISTS "home_stat2_prefix",
      DROP COLUMN IF EXISTS "home_stat2_suffix",
      DROP COLUMN IF EXISTS "home_stat3_prefix",
      DROP COLUMN IF EXISTS "home_stat3_suffix",
      DROP COLUMN IF EXISTS "home_stat4_prefix",
      DROP COLUMN IF EXISTS "home_stat4_suffix";
  `);
}
