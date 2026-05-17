import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "jobs" ADD COLUMN IF NOT EXISTS "about_role" varchar;
    ALTER TABLE "jobs" ADD COLUMN IF NOT EXISTS "what_youll_do" jsonb;
    ALTER TABLE "jobs" ADD COLUMN IF NOT EXISTS "requirements" jsonb;
    ALTER TABLE "jobs" ADD COLUMN IF NOT EXISTS "qualifications" jsonb;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "jobs" DROP COLUMN IF EXISTS "qualifications";
    ALTER TABLE "jobs" DROP COLUMN IF EXISTS "requirements";
    ALTER TABLE "jobs" DROP COLUMN IF EXISTS "what_youll_do";
    ALTER TABLE "jobs" DROP COLUMN IF EXISTS "about_role";
  `)
}
