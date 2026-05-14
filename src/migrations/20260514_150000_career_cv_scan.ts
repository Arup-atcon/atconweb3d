import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * Adds `cv_scanned_at` to career_applications so the auto-scan hook can
 * record when it last extracted text from the attached CV.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "career_applications"
      ADD COLUMN IF NOT EXISTS "cv_scanned_at" timestamp(3) with time zone;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "career_applications"
      DROP COLUMN IF EXISTS "cv_scanned_at";
  `);
}
