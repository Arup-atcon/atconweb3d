import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_newsletter_subscriptions_status" AS ENUM('subscribed', 'unsubscribed', 'bounced');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS "newsletter_subscriptions" (
      "id" serial PRIMARY KEY NOT NULL,
      "email" varchar NOT NULL,
      "status" "public"."enum_newsletter_subscriptions_status" DEFAULT 'subscribed',
      "source" varchar,
      "ip_hash" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "newsletter_subscriptions_email_idx"
      ON "newsletter_subscriptions" USING btree ("email");

    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "newsletter_subscriptions_id" integer;

    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_newsletter_subscriptions_fk";

    ALTER TABLE "payload_locked_documents_rels"
      ADD CONSTRAINT "payload_locked_documents_rels_newsletter_subscriptions_fk"
      FOREIGN KEY ("newsletter_subscriptions_id")
      REFERENCES "public"."newsletter_subscriptions"("id")
      ON DELETE cascade ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_newsletter_subscriptions_id_idx"
      ON "payload_locked_documents_rels" USING btree ("newsletter_subscriptions_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_newsletter_subscriptions_fk";
    DROP INDEX IF EXISTS "payload_locked_documents_rels_newsletter_subscriptions_id_idx";
    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "newsletter_subscriptions_id";
    DROP INDEX IF EXISTS "newsletter_subscriptions_email_idx";
    DROP TABLE IF EXISTS "newsletter_subscriptions";
    DROP TYPE IF EXISTS "public"."enum_newsletter_subscriptions_status";
  `);
}
