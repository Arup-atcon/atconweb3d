import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "testimonials" (
      "id" serial PRIMARY KEY NOT NULL,
      "quote" varchar NOT NULL,
      "author_name" varchar NOT NULL,
      "author_title" varchar NOT NULL,
      "author_photo_id" integer,
      "order" numeric DEFAULT 100,
      "published" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "testimonials_published_idx"
      ON "testimonials" USING btree ("published");

    ALTER TABLE "testimonials"
      DROP CONSTRAINT IF EXISTS "testimonials_author_photo_id_media_id_fk";

    ALTER TABLE "testimonials"
      ADD CONSTRAINT "testimonials_author_photo_id_media_id_fk"
      FOREIGN KEY ("author_photo_id")
      REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "testimonials_author_photo_id_idx"
      ON "testimonials" USING btree ("author_photo_id");

    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "testimonials_id" integer;

    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_testimonials_fk";

    ALTER TABLE "payload_locked_documents_rels"
      ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk"
      FOREIGN KEY ("testimonials_id")
      REFERENCES "public"."testimonials"("id")
      ON DELETE cascade ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_testimonials_id_idx"
      ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_testimonials_fk";

    DROP INDEX IF EXISTS "payload_locked_documents_rels_testimonials_id_idx";

    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "testimonials_id";

    DROP INDEX IF EXISTS "testimonials_author_photo_id_idx";
    DROP INDEX IF EXISTS "testimonials_published_idx";
    DROP TABLE IF EXISTS "testimonials";
  `)
}
