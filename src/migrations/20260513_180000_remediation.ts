import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * Remediation migration — applies SQL from earlier migrations that the
 * regex-based migrate route silently skipped because it only extracts the
 * FIRST `db.execute(sql`...`)` call per file.
 *
 * On prod, this means:
 *   - 20260513_115500_analytics_events.ts ran its CREATE TABLE only;
 *     missed the 3 indexes AND the new column on site_settings.
 *   - 20260513_120500_analytics_events_rels.ts ran column+index only;
 *     missed the FK constraint.
 *
 * Wrapped in IF NOT EXISTS / DO $$ guards so this is a no-op locally
 * (where dev `payload migrate` applied everything correctly).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "analytics_atcon_analytics_enabled" boolean DEFAULT false;

    CREATE INDEX IF NOT EXISTS "analytics_events_path_idx" ON "analytics_events" ("path");
    CREATE INDEX IF NOT EXISTS "analytics_events_visitor_hash_idx" ON "analytics_events" ("visitor_hash");
    CREATE INDEX IF NOT EXISTS "analytics_events_created_at_idx" ON "analytics_events" ("created_at");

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
  // Intentionally no-op: this migration only fills in missing pieces from
  // earlier migrations whose own down() functions handle the rollback.
  await db.execute(sql`SELECT 1`);
}
