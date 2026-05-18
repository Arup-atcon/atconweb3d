import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Convert Insights.body from a freeform Lexical richText (jsonb column) to a
// structured blocks field. Each block type lives in its own child table, the
// way Payload models repeating blocks. Old jsonb body data is dropped — the
// CMS Reset & Reseed button rebuilds the canonical articles.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DROP TYPE IF EXISTS "public"."enum_insights_blocks_heading_level";
    CREATE TYPE "public"."enum_insights_blocks_heading_level" AS ENUM('h2', 'h3');

    DROP TYPE IF EXISTS "public"."enum_insights_blocks_list_style";
    CREATE TYPE "public"."enum_insights_blocks_list_style" AS ENUM('bullet', 'number');

    CREATE TABLE IF NOT EXISTS "insights_blocks_heading" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "level" "enum_insights_blocks_heading_level" DEFAULT 'h2' NOT NULL,
      "text" varchar NOT NULL,
      "block_name" varchar
    );

    CREATE TABLE IF NOT EXISTS "insights_blocks_paragraph" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" jsonb NOT NULL,
      "block_name" varchar
    );

    CREATE TABLE IF NOT EXISTS "insights_blocks_quote" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" varchar NOT NULL,
      "attribution" varchar,
      "block_name" varchar
    );

    CREATE TABLE IF NOT EXISTS "insights_blocks_list" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "style" "enum_insights_blocks_list_style" DEFAULT 'bullet' NOT NULL,
      "block_name" varchar
    );

    CREATE TABLE IF NOT EXISTS "insights_blocks_list_items" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" jsonb NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "insights_blocks_image" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "image_id" integer NOT NULL,
      "caption" varchar,
      "block_name" varchar
    );

    ALTER TABLE "insights_blocks_heading"
      ADD CONSTRAINT "insights_blocks_heading_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id")
      ON DELETE cascade ON UPDATE no action;

    ALTER TABLE "insights_blocks_paragraph"
      ADD CONSTRAINT "insights_blocks_paragraph_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id")
      ON DELETE cascade ON UPDATE no action;

    ALTER TABLE "insights_blocks_quote"
      ADD CONSTRAINT "insights_blocks_quote_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id")
      ON DELETE cascade ON UPDATE no action;

    ALTER TABLE "insights_blocks_list"
      ADD CONSTRAINT "insights_blocks_list_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id")
      ON DELETE cascade ON UPDATE no action;

    ALTER TABLE "insights_blocks_list_items"
      ADD CONSTRAINT "insights_blocks_list_items_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."insights_blocks_list"("id")
      ON DELETE cascade ON UPDATE no action;

    ALTER TABLE "insights_blocks_image"
      ADD CONSTRAINT "insights_blocks_image_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id")
      ON DELETE cascade ON UPDATE no action;

    ALTER TABLE "insights_blocks_image"
      ADD CONSTRAINT "insights_blocks_image_image_id_fk"
      FOREIGN KEY ("image_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "insights_blocks_heading_order_idx" ON "insights_blocks_heading" ("_order");
    CREATE INDEX IF NOT EXISTS "insights_blocks_heading_parent_idx" ON "insights_blocks_heading" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "insights_blocks_heading_path_idx" ON "insights_blocks_heading" ("_path");
    CREATE INDEX IF NOT EXISTS "insights_blocks_paragraph_order_idx" ON "insights_blocks_paragraph" ("_order");
    CREATE INDEX IF NOT EXISTS "insights_blocks_paragraph_parent_idx" ON "insights_blocks_paragraph" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "insights_blocks_paragraph_path_idx" ON "insights_blocks_paragraph" ("_path");
    CREATE INDEX IF NOT EXISTS "insights_blocks_quote_order_idx" ON "insights_blocks_quote" ("_order");
    CREATE INDEX IF NOT EXISTS "insights_blocks_quote_parent_idx" ON "insights_blocks_quote" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "insights_blocks_quote_path_idx" ON "insights_blocks_quote" ("_path");
    CREATE INDEX IF NOT EXISTS "insights_blocks_list_order_idx" ON "insights_blocks_list" ("_order");
    CREATE INDEX IF NOT EXISTS "insights_blocks_list_parent_idx" ON "insights_blocks_list" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "insights_blocks_list_path_idx" ON "insights_blocks_list" ("_path");
    CREATE INDEX IF NOT EXISTS "insights_blocks_list_items_order_idx" ON "insights_blocks_list_items" ("_order");
    CREATE INDEX IF NOT EXISTS "insights_blocks_list_items_parent_idx" ON "insights_blocks_list_items" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "insights_blocks_image_order_idx" ON "insights_blocks_image" ("_order");
    CREATE INDEX IF NOT EXISTS "insights_blocks_image_parent_idx" ON "insights_blocks_image" ("_parent_id");
    CREATE INDEX IF NOT EXISTS "insights_blocks_image_path_idx" ON "insights_blocks_image" ("_path");
    CREATE INDEX IF NOT EXISTS "insights_blocks_image_image_idx" ON "insights_blocks_image" ("image_id");

    ALTER TABLE "insights" DROP COLUMN IF EXISTS "body";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "body" jsonb;

    DROP TABLE IF EXISTS "insights_blocks_image" CASCADE;
    DROP TABLE IF EXISTS "insights_blocks_list_items" CASCADE;
    DROP TABLE IF EXISTS "insights_blocks_list" CASCADE;
    DROP TABLE IF EXISTS "insights_blocks_quote" CASCADE;
    DROP TABLE IF EXISTS "insights_blocks_paragraph" CASCADE;
    DROP TABLE IF EXISTS "insights_blocks_heading" CASCADE;

    DROP TYPE IF EXISTS "public"."enum_insights_blocks_list_style";
    DROP TYPE IF EXISTS "public"."enum_insights_blocks_heading_level";
  `)
}
