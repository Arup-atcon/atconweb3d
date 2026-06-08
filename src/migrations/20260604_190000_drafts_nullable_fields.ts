import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Drafts require the "required" fields on Insights/Pages to be nullable at the
 * DB level: with autosave drafts enabled, Payload inserts an empty draft row on
 * "Create New" (all columns default → null) and only enforces required fields
 * when PUBLISHING. Without this, "New insight"/"New page" 500s on the initial
 * autosave (null value in NOT NULL column). Companion to 20260604_185559.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "insights" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "insights" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "insights" ALTER COLUMN "date" DROP NOT NULL;
  ALTER TABLE "insights" ALTER COLUMN "category" DROP NOT NULL;
  ALTER TABLE "insights_tags" ALTER COLUMN "label" DROP NOT NULL;
  ALTER TABLE "pages" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "pages" ALTER COLUMN "title" DROP NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Best-effort restore. Will fail if draft rows with null values exist — clear
  // those drafts first if you need to roll back.
  await db.execute(sql`
  ALTER TABLE "insights" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "insights" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "insights" ALTER COLUMN "date" SET NOT NULL;
  ALTER TABLE "insights" ALTER COLUMN "category" SET NOT NULL;
  ALTER TABLE "insights_tags" ALTER COLUMN "label" SET NOT NULL;
  ALTER TABLE "pages" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "pages" ALTER COLUMN "title" SET NOT NULL;`)
}
