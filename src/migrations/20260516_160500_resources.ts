import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "resources" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "slug" varchar NOT NULL,
      "description" varchar NOT NULL,
      "file_id" integer NOT NULL,
      "order" numeric DEFAULT 100,
      "published" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "resources_slug_idx"
      ON "resources" USING btree ("slug");

    CREATE INDEX IF NOT EXISTS "resources_published_idx"
      ON "resources" USING btree ("published");

    ALTER TABLE "resources"
      DROP CONSTRAINT IF EXISTS "resources_file_id_media_id_fk";

    ALTER TABLE "resources"
      ADD CONSTRAINT "resources_file_id_media_id_fk"
      FOREIGN KEY ("file_id")
      REFERENCES "public"."media"("id")
      ON DELETE restrict ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "resources_file_id_idx"
      ON "resources" USING btree ("file_id");

    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "resources_id" integer;

    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_resources_fk";

    ALTER TABLE "payload_locked_documents_rels"
      ADD CONSTRAINT "payload_locked_documents_rels_resources_fk"
      FOREIGN KEY ("resources_id")
      REFERENCES "public"."resources"("id")
      ON DELETE cascade ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_resources_id_idx"
      ON "payload_locked_documents_rels" USING btree ("resources_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_resources_fk";
    DROP INDEX IF EXISTS "payload_locked_documents_rels_resources_id_idx";
    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "resources_id";

    DROP INDEX IF EXISTS "resources_file_id_idx";
    DROP INDEX IF EXISTS "resources_published_idx";
    DROP INDEX IF EXISTS "resources_slug_idx";
    DROP TABLE IF EXISTS "resources";
  `);
}
