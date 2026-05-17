import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "branding_header_cta" varchar,
      ADD COLUMN IF NOT EXISTS "branding_footer_eyebrow" varchar,
      ADD COLUMN IF NOT EXISTS "branding_footer_cta_button" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "branding_header_cta",
      DROP COLUMN IF EXISTS "branding_footer_eyebrow",
      DROP COLUMN IF EXISTS "branding_footer_cta_button";
  `);
}
