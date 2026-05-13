import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "analytics_events" (
      "id" serial PRIMARY KEY NOT NULL,
      "path" varchar NOT NULL,
      "referrer" varchar,
      "visitor_hash" varchar,
      "browser" varchar,
      "os" varchar,
      "device" varchar,
      "country" varchar,
      "user_agent" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "analytics_events_path_idx" ON "analytics_events" ("path");
    CREATE INDEX IF NOT EXISTS "analytics_events_visitor_hash_idx" ON "analytics_events" ("visitor_hash");
    CREATE INDEX IF NOT EXISTS "analytics_events_created_at_idx" ON "analytics_events" ("created_at");
  `);

  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "analytics_atcon_analytics_enabled" boolean DEFAULT false;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN IF EXISTS "analytics_atcon_analytics_enabled";
  `);
  await db.execute(sql`DROP TABLE IF EXISTS "analytics_events";`);
}
