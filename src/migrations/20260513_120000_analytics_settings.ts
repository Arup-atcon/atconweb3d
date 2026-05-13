import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "analytics_plausible_enabled" boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS "analytics_plausible_domain" varchar,
      ADD COLUMN IF NOT EXISTS "analytics_plausible_script_src" varchar DEFAULT 'https://plausible.io/js/script.js',
      ADD COLUMN IF NOT EXISTS "analytics_ga_enabled" boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS "analytics_ga_measurement_id" varchar,
      ADD COLUMN IF NOT EXISTS "analytics_respect_do_not_track" boolean DEFAULT true,
      ADD COLUMN IF NOT EXISTS "analytics_production_only" boolean DEFAULT true,
      ADD COLUMN IF NOT EXISTS "analytics_debug_log" boolean DEFAULT false;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "analytics_plausible_enabled",
      DROP COLUMN IF EXISTS "analytics_plausible_domain",
      DROP COLUMN IF EXISTS "analytics_plausible_script_src",
      DROP COLUMN IF EXISTS "analytics_ga_enabled",
      DROP COLUMN IF EXISTS "analytics_ga_measurement_id",
      DROP COLUMN IF EXISTS "analytics_respect_do_not_track",
      DROP COLUMN IF EXISTS "analytics_production_only",
      DROP COLUMN IF EXISTS "analytics_debug_log";
  `);
}
