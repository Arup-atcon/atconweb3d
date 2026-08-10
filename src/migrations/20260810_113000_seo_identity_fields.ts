import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * SEO identity fields on Site Settings → SEO.
 *
 *   seoDefaults.siteName          short brand name for og:site_name / WebSite.name
 *   seoDefaults.ogHeading         headline drawn on the generated share card
 *   seoDefaults.organizationLogo  the logo Google may show beside the brand
 *
 * `ogHeading` closes an inverse bug: `app/(site)/opengraph-image.tsx` already
 * read `seo.ogHeading`, but the field was never added, so the card silently fell
 * back to the default title with no way for an editor to set it.
 *
 * The organization logo previously hardcoded `/assets/atcon-logo.svg` — a
 * white-filled 131x22 lockup. Google renders that logo on a white background
 * and wants 112x112 minimum, so the bundled asset could never work there.
 *
 * Pure additive SQL only — safe against production with existing rows.
 *
 * IMPORTANT: Written as plain `sql\`...\`` blocks (not sql.raw / not ${}).
 * The custom POST /api/migrate route extracts only those blocks for deploy-time
 * migration. js for-loops with interpolated table names cannot run there.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_site_name" varchar DEFAULT 'Atcon';
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_og_heading" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_organization_logo_id" integer;

    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_site_name" varchar DEFAULT 'Atcon';
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_og_heading" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_organization_logo_id" integer;
  `);

  // DROP then ADD so a re-run (or the deploy bridge) stays idempotent.
  await db.execute(sql`
    ALTER TABLE "site_settings" DROP CONSTRAINT IF EXISTS "site_settings_seo_defaults_organization_logo_id_media_id_fk";
    ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_seo_defaults_organization_logo_id_media_id_fk"
      FOREIGN KEY ("seo_defaults_organization_logo_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_site_settings_v" DROP CONSTRAINT IF EXISTS "_site_settings_v_version_seo_defaults_organization_logo_id_media_id_fk";
    ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_seo_defaults_organization_logo_id_media_id_fk"
      FOREIGN KEY ("version_seo_defaults_organization_logo_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "site_settings_seo_defaults_seo_defaults_organization_logo_idx" ON "site_settings" USING btree ("seo_defaults_organization_logo_id");
    CREATE INDEX IF NOT EXISTS "_site_settings_v_version_seo_defaults_version_seo_defaults_org_idx" ON "_site_settings_v" USING btree ("version_seo_defaults_organization_logo_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "site_settings_seo_defaults_seo_defaults_organization_logo_idx";
    DROP INDEX IF EXISTS "_site_settings_v_version_seo_defaults_version_seo_defaults_org_idx";

    ALTER TABLE "site_settings" DROP CONSTRAINT IF EXISTS "site_settings_seo_defaults_organization_logo_id_media_id_fk";
    ALTER TABLE "_site_settings_v" DROP CONSTRAINT IF EXISTS "_site_settings_v_version_seo_defaults_organization_logo_id_media_id_fk";

    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_site_name";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_og_heading";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_organization_logo_id";

    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_site_name";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_og_heading";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_organization_logo_id";
  `);
}
