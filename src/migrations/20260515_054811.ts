import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Only add the missing columns — everything else already exists
  await db.execute(sql`ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "author_role" varchar`)
  await db.execute(sql`ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "author_avatar_id" integer`)
  await db.execute(sql`ALTER TABLE "career_applications" ADD COLUMN IF NOT EXISTS "cv_scanned_at" timestamp(3) with time zone`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "insights" DROP COLUMN IF EXISTS "author_role"`)
  await db.execute(sql`ALTER TABLE "insights" DROP COLUMN IF EXISTS "author_avatar_id"`)
  await db.execute(sql`ALTER TABLE "career_applications" DROP COLUMN IF EXISTS "cv_scanned_at"`)
}
