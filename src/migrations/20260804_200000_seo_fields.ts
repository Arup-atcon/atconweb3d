import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * SEO controls for editors.
 *
 * Per-page (`seo` group on all five page globals and the Pages collection):
 *   seo.ogImage   optional upload — the social share card for that page
 *   seo.noIndex   checkbox — keep the page out of Google and out of sitemap.xml
 *
 * Site-wide (`seoDefaults` group on Site Settings):
 *   organizationName, linkedinUrl, xUrl, twitterHandle, googleSiteVerification
 *
 * Pure additive SQL only — safe against production with existing rows.
 *
 * IMPORTANT: Written as plain `sql\`...\`` blocks (not sql.raw / not ${}).
 * The custom POST /api/migrate route extracts only those blocks for deploy-time
 * migration. js for-loops with interpolated table names cannot run there.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // ── Per-page seo.ogImage + seo.noIndex (live + version tables) ──────────
  await db.execute(sql`
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "seo_og_image_id" integer;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_seo_og_image_id" integer;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_seo_no_index" boolean DEFAULT false;

    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "seo_og_image_id" integer;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_seo_og_image_id" integer;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_seo_no_index" boolean DEFAULT false;

    ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "seo_og_image_id" integer;
    ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_seo_og_image_id" integer;
    ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_seo_no_index" boolean DEFAULT false;

    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "seo_og_image_id" integer;
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_seo_og_image_id" integer;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_seo_no_index" boolean DEFAULT false;

    ALTER TABLE "privacy_policy" ADD COLUMN IF NOT EXISTS "seo_og_image_id" integer;
    ALTER TABLE "privacy_policy" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "_privacy_policy_v" ADD COLUMN IF NOT EXISTS "version_seo_og_image_id" integer;
    ALTER TABLE "_privacy_policy_v" ADD COLUMN IF NOT EXISTS "version_seo_no_index" boolean DEFAULT false;

    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "seo_og_image_id" integer;
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "seo_no_index" boolean DEFAULT false;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_seo_og_image_id" integer;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_seo_no_index" boolean DEFAULT false;
  `);

  // FK constraints — DROP IF EXISTS then ADD so re-runs are idempotent.
  await db.execute(sql`
    ALTER TABLE "home_page" DROP CONSTRAINT IF EXISTS "home_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "home_page" ADD CONSTRAINT "home_page_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_home_page_v" DROP CONSTRAINT IF EXISTS "_home_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "_home_page_v" ADD CONSTRAINT "_home_page_v_version_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    ALTER TABLE "career_page" DROP CONSTRAINT IF EXISTS "career_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "career_page" ADD CONSTRAINT "career_page_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_career_page_v" DROP CONSTRAINT IF EXISTS "_career_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "_career_page_v" ADD CONSTRAINT "_career_page_v_version_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    ALTER TABLE "contact_page" DROP CONSTRAINT IF EXISTS "contact_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "contact_page" ADD CONSTRAINT "contact_page_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_contact_page_v" DROP CONSTRAINT IF EXISTS "_contact_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "_contact_page_v" ADD CONSTRAINT "_contact_page_v_version_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    ALTER TABLE "insights_page" DROP CONSTRAINT IF EXISTS "insights_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "insights_page" ADD CONSTRAINT "insights_page_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_insights_page_v" DROP CONSTRAINT IF EXISTS "_insights_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "_insights_page_v" ADD CONSTRAINT "_insights_page_v_version_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    ALTER TABLE "privacy_policy" DROP CONSTRAINT IF EXISTS "privacy_policy_seo_og_image_id_media_id_fk";
    ALTER TABLE "privacy_policy" ADD CONSTRAINT "privacy_policy_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_privacy_policy_v" DROP CONSTRAINT IF EXISTS "_privacy_policy_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "_privacy_policy_v" ADD CONSTRAINT "_privacy_policy_v_version_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "pages_seo_og_image_id_media_id_fk";
    ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_pages_v" DROP CONSTRAINT IF EXISTS "_pages_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_og_image_id_media_id_fk"
      FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "home_page_seo_seo_og_image_idx" ON "home_page" USING btree ("seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "_home_page_v_version_seo_version_seo_og_image_idx" ON "_home_page_v" USING btree ("version_seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "career_page_seo_seo_og_image_idx" ON "career_page" USING btree ("seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "_career_page_v_version_seo_version_seo_og_image_idx" ON "_career_page_v" USING btree ("version_seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "contact_page_seo_seo_og_image_idx" ON "contact_page" USING btree ("seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "_contact_page_v_version_seo_version_seo_og_image_idx" ON "_contact_page_v" USING btree ("version_seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "insights_page_seo_seo_og_image_idx" ON "insights_page" USING btree ("seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "_insights_page_v_version_seo_version_seo_og_image_idx" ON "_insights_page_v" USING btree ("version_seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "privacy_policy_seo_seo_og_image_idx" ON "privacy_policy" USING btree ("seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "_privacy_policy_v_version_seo_version_seo_og_image_idx" ON "_privacy_policy_v" USING btree ("version_seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "pages_seo_seo_og_image_idx" ON "pages" USING btree ("seo_og_image_id");
    CREATE INDEX IF NOT EXISTS "_pages_v_version_seo_version_seo_og_image_idx" ON "_pages_v" USING btree ("version_seo_og_image_id");
  `);

  // Site-wide company profile + Google Search Console token.
  await db.execute(sql`
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_organization_name" varchar DEFAULT 'Atcon Global';
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_linkedin_url" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_x_url" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_twitter_handle" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "seo_defaults_google_site_verification" varchar;

    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_organization_name" varchar DEFAULT 'Atcon Global';
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_linkedin_url" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_x_url" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_twitter_handle" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_seo_defaults_google_site_verification" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "home_page_seo_seo_og_image_idx";
    DROP INDEX IF EXISTS "_home_page_v_version_seo_version_seo_og_image_idx";
    DROP INDEX IF EXISTS "career_page_seo_seo_og_image_idx";
    DROP INDEX IF EXISTS "_career_page_v_version_seo_version_seo_og_image_idx";
    DROP INDEX IF EXISTS "contact_page_seo_seo_og_image_idx";
    DROP INDEX IF EXISTS "_contact_page_v_version_seo_version_seo_og_image_idx";
    DROP INDEX IF EXISTS "insights_page_seo_seo_og_image_idx";
    DROP INDEX IF EXISTS "_insights_page_v_version_seo_version_seo_og_image_idx";
    DROP INDEX IF EXISTS "privacy_policy_seo_seo_og_image_idx";
    DROP INDEX IF EXISTS "_privacy_policy_v_version_seo_version_seo_og_image_idx";
    DROP INDEX IF EXISTS "pages_seo_seo_og_image_idx";
    DROP INDEX IF EXISTS "_pages_v_version_seo_version_seo_og_image_idx";

    ALTER TABLE "home_page" DROP CONSTRAINT IF EXISTS "home_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "_home_page_v" DROP CONSTRAINT IF EXISTS "_home_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "career_page" DROP CONSTRAINT IF EXISTS "career_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "_career_page_v" DROP CONSTRAINT IF EXISTS "_career_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "contact_page" DROP CONSTRAINT IF EXISTS "contact_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "_contact_page_v" DROP CONSTRAINT IF EXISTS "_contact_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "insights_page" DROP CONSTRAINT IF EXISTS "insights_page_seo_og_image_id_media_id_fk";
    ALTER TABLE "_insights_page_v" DROP CONSTRAINT IF EXISTS "_insights_page_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "privacy_policy" DROP CONSTRAINT IF EXISTS "privacy_policy_seo_og_image_id_media_id_fk";
    ALTER TABLE "_privacy_policy_v" DROP CONSTRAINT IF EXISTS "_privacy_policy_v_version_seo_og_image_id_media_id_fk";
    ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "pages_seo_og_image_id_media_id_fk";
    ALTER TABLE "_pages_v" DROP CONSTRAINT IF EXISTS "_pages_v_version_seo_og_image_id_media_id_fk";

    ALTER TABLE "home_page" DROP COLUMN IF EXISTS "seo_og_image_id";
    ALTER TABLE "home_page" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "_home_page_v" DROP COLUMN IF EXISTS "version_seo_og_image_id";
    ALTER TABLE "_home_page_v" DROP COLUMN IF EXISTS "version_seo_no_index";
    ALTER TABLE "career_page" DROP COLUMN IF EXISTS "seo_og_image_id";
    ALTER TABLE "career_page" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "_career_page_v" DROP COLUMN IF EXISTS "version_seo_og_image_id";
    ALTER TABLE "_career_page_v" DROP COLUMN IF EXISTS "version_seo_no_index";
    ALTER TABLE "contact_page" DROP COLUMN IF EXISTS "seo_og_image_id";
    ALTER TABLE "contact_page" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "_contact_page_v" DROP COLUMN IF EXISTS "version_seo_og_image_id";
    ALTER TABLE "_contact_page_v" DROP COLUMN IF EXISTS "version_seo_no_index";
    ALTER TABLE "insights_page" DROP COLUMN IF EXISTS "seo_og_image_id";
    ALTER TABLE "insights_page" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "_insights_page_v" DROP COLUMN IF EXISTS "version_seo_og_image_id";
    ALTER TABLE "_insights_page_v" DROP COLUMN IF EXISTS "version_seo_no_index";
    ALTER TABLE "privacy_policy" DROP COLUMN IF EXISTS "seo_og_image_id";
    ALTER TABLE "privacy_policy" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "_privacy_policy_v" DROP COLUMN IF EXISTS "version_seo_og_image_id";
    ALTER TABLE "_privacy_policy_v" DROP COLUMN IF EXISTS "version_seo_no_index";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "seo_og_image_id";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "seo_no_index";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_seo_og_image_id";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_seo_no_index";

    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_organization_name";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_linkedin_url";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_x_url";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_twitter_handle";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "seo_defaults_google_site_verification";

    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_organization_name";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_linkedin_url";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_x_url";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_twitter_handle";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_seo_defaults_google_site_verification";
  `);
}
