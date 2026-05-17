import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "insights"
      ADD COLUMN IF NOT EXISTS "featured_on_insights" boolean DEFAULT false;

    ALTER TABLE "insights"
      ADD COLUMN IF NOT EXISTS "order" numeric;

    CREATE INDEX IF NOT EXISTS "insights_featured_on_insights_idx"
      ON "insights" USING btree ("featured_on_insights");

    CREATE INDEX IF NOT EXISTS "insights_order_idx"
      ON "insights" USING btree ("order");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "insights_order_idx";
    DROP INDEX IF EXISTS "insights_featured_on_insights_idx";

    ALTER TABLE "insights"
      DROP COLUMN IF EXISTS "order";

    ALTER TABLE "insights"
      DROP COLUMN IF EXISTS "featured_on_insights";
  `)
}
