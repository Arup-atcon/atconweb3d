import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "analytics_events_id" integer;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_analytics_events_id_idx"
      ON "payload_locked_documents_rels" ("analytics_events_id");
  `);

  // Add the FK in a separate statement so re-runs can't create a duplicate constraint.
  await db.execute(sql`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'payload_locked_documents_rels_analytics_events_fk'
      ) THEN
        ALTER TABLE "payload_locked_documents_rels"
          ADD CONSTRAINT "payload_locked_documents_rels_analytics_events_fk"
          FOREIGN KEY ("analytics_events_id")
          REFERENCES "analytics_events"("id")
          ON DELETE CASCADE;
      END IF;
    END$$;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_analytics_events_fk";
    DROP INDEX IF EXISTS "payload_locked_documents_rels_analytics_events_id_idx";
    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "analytics_events_id";
  `);
}
