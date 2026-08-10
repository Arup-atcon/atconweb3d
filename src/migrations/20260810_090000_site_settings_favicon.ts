import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * CMS-editable favicon: Site Settings → General → Favicon.
 *
 * The browser-tab / search icon was a hardcoded `public/favicon.svg`, so
 * changing it needed a code change and a deploy. One optional upload column,
 * additive only — an empty value keeps serving the bundled SVG.
 *
 * IMPORTANT: Written as plain `sql\`...\`` blocks (not sql.raw / not ${}).
 * The custom POST /api/migrate route extracts only those blocks for deploy-time
 * migration. js for-loops with interpolated table names cannot run there.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "favicon_id" integer;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_favicon_id" integer;
  `);

  // DROP then ADD so a re-run (or the deploy bridge) stays idempotent.
  await db.execute(sql`
    ALTER TABLE "site_settings" DROP CONSTRAINT IF EXISTS "site_settings_favicon_id_media_id_fk";
    ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk"
      FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_site_settings_v" DROP CONSTRAINT IF EXISTS "_site_settings_v_version_favicon_id_media_id_fk";
    ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_favicon_id_media_id_fk"
      FOREIGN KEY ("version_favicon_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");
    CREATE INDEX IF NOT EXISTS "_site_settings_v_version_version_favicon_idx" ON "_site_settings_v" USING btree ("version_favicon_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "site_settings_favicon_idx";
    DROP INDEX IF EXISTS "_site_settings_v_version_version_favicon_idx";

    ALTER TABLE "site_settings" DROP CONSTRAINT IF EXISTS "site_settings_favicon_id_media_id_fk";
    ALTER TABLE "_site_settings_v" DROP CONSTRAINT IF EXISTS "_site_settings_v_version_favicon_id_media_id_fk";

    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "favicon_id";
    ALTER TABLE "_site_settings_v" DROP COLUMN IF EXISTS "version_favicon_id";
  `);
}
