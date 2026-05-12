import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_solution_inquiries_status" AS ENUM('new', 'contacted', 'archived');

    CREATE TABLE IF NOT EXISTS "solution_inquiries" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "email" varchar NOT NULL,
      "company" varchar NOT NULL,
      "challenge" varchar,
      "timeline" varchar,
      "team_size" varchar,
      "budget" varchar,
      "recommendation" varchar,
      "status" "enum_solution_inquiries_status" DEFAULT 'new',
      "ip_hash" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "solution_inquiries_id" integer;

    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_solution_inquiries_fk";

    ALTER TABLE "payload_locked_documents_rels"
      ADD CONSTRAINT "payload_locked_documents_rels_solution_inquiries_fk"
      FOREIGN KEY ("solution_inquiries_id")
      REFERENCES "public"."solution_inquiries"("id")
      ON DELETE cascade ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_solution_inquiries_id_idx"
      ON "payload_locked_documents_rels" USING btree ("solution_inquiries_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_solution_inquiries_fk";

    DROP INDEX IF EXISTS "payload_locked_documents_rels_solution_inquiries_id_idx";

    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "solution_inquiries_id";

    DROP TABLE IF EXISTS "solution_inquiries";

    DROP TYPE IF EXISTS "public"."enum_solution_inquiries_status";
  `)
}
