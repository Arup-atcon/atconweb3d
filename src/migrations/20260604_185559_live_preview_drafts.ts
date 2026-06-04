import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Live Preview + native drafts for Insights and Pages.
 *
 * Hand-authored (matching this repo's post-2026-05-15 migration style — the
 * drizzle snapshots are frozen at 2026-05-15, so `migrate:create` cannot
 * generate a clean diff). Scope is deliberately limited to the drafts feature:
 *   - new version tables (`_insights_v*`, `_pages_v*`) + their enums
 *   - `_status` (draft|published) on `insights` and `pages`, backfilled from the
 *     old `published` checkbox BEFORE that column is dropped
 *   - drop the now-unused `published` columns/index
 * It intentionally touches nothing else.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  -- Enums for the new version tables + status fields.
  CREATE TYPE "public"."enum_insights_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__insights_v_blocks_heading_level" AS ENUM('h2', 'h3');
  CREATE TYPE "public"."enum__insights_v_blocks_list_style" AS ENUM('bullet', 'number');
  CREATE TYPE "public"."enum__insights_v_version_category" AS ENUM('ai', 'cybersecurity', 'finance', 'healthcare', 'strategy', 'ecommerce', 'engineering');
  CREATE TYPE "public"."enum__insights_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');

  -- Version tables (snapshots of every insights/pages field + block).
  CREATE TABLE "_insights_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  CREATE TABLE "_insights_v_blocks_heading" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"level" "enum__insights_v_blocks_heading_level" DEFAULT 'h2',
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  CREATE TABLE "_insights_v_blocks_paragraph" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  CREATE TABLE "_insights_v_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"attribution" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  CREATE TABLE "_insights_v_blocks_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" jsonb,
  	"_uuid" varchar
  );
  CREATE TABLE "_insights_v_blocks_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"style" "enum__insights_v_blocks_list_style" DEFAULT 'bullet',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  CREATE TABLE "_insights_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  CREATE TABLE "_insights_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_title" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_category" "enum__insights_v_version_category",
  	"version_cover_image_id" integer,
  	"version_excerpt" varchar,
  	"version_read_time" numeric,
  	"version_author_name" varchar,
  	"version_author_role" varchar,
  	"version_author_avatar_id" integer,
  	"version_featured_on_insights" boolean DEFAULT false,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__insights_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_title" varchar,
  	"version_body" jsonb,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );

  -- Status columns on the live tables.
  ALTER TABLE "insights" ADD COLUMN "_status" "enum_insights_status" DEFAULT 'draft';
  ALTER TABLE "pages" ADD COLUMN "_status" "enum_pages_status" DEFAULT 'draft';

  -- Backfill status from the old published checkbox BEFORE dropping it, so
  -- existing published content keeps rendering on the public site.
  UPDATE "insights" SET "_status" = (CASE WHEN "published" THEN 'published' ELSE 'draft' END)::"public"."enum_insights_status";
  UPDATE "pages" SET "_status" = (CASE WHEN "published" THEN 'published' ELSE 'draft' END)::"public"."enum_pages_status";

  -- Foreign keys for the version tables.
  ALTER TABLE "_insights_v_version_tags" ADD CONSTRAINT "_insights_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_heading" ADD CONSTRAINT "_insights_v_blocks_heading_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_paragraph" ADD CONSTRAINT "_insights_v_blocks_paragraph_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_quote" ADD CONSTRAINT "_insights_v_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_list_items" ADD CONSTRAINT "_insights_v_blocks_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v_blocks_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_list" ADD CONSTRAINT "_insights_v_blocks_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_image" ADD CONSTRAINT "_insights_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_insights_v_blocks_image" ADD CONSTRAINT "_insights_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_insights_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_insights_v" ADD CONSTRAINT "_insights_v_parent_id_insights_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."insights"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_insights_v" ADD CONSTRAINT "_insights_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_insights_v" ADD CONSTRAINT "_insights_v_version_author_avatar_id_media_id_fk" FOREIGN KEY ("version_author_avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;

  -- Indexes for the version tables.
  CREATE INDEX "_insights_v_version_tags_order_idx" ON "_insights_v_version_tags" USING btree ("_order");
  CREATE INDEX "_insights_v_version_tags_parent_id_idx" ON "_insights_v_version_tags" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_heading_order_idx" ON "_insights_v_blocks_heading" USING btree ("_order");
  CREATE INDEX "_insights_v_blocks_heading_parent_id_idx" ON "_insights_v_blocks_heading" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_heading_path_idx" ON "_insights_v_blocks_heading" USING btree ("_path");
  CREATE INDEX "_insights_v_blocks_paragraph_order_idx" ON "_insights_v_blocks_paragraph" USING btree ("_order");
  CREATE INDEX "_insights_v_blocks_paragraph_parent_id_idx" ON "_insights_v_blocks_paragraph" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_paragraph_path_idx" ON "_insights_v_blocks_paragraph" USING btree ("_path");
  CREATE INDEX "_insights_v_blocks_quote_order_idx" ON "_insights_v_blocks_quote" USING btree ("_order");
  CREATE INDEX "_insights_v_blocks_quote_parent_id_idx" ON "_insights_v_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_quote_path_idx" ON "_insights_v_blocks_quote" USING btree ("_path");
  CREATE INDEX "_insights_v_blocks_list_items_order_idx" ON "_insights_v_blocks_list_items" USING btree ("_order");
  CREATE INDEX "_insights_v_blocks_list_items_parent_id_idx" ON "_insights_v_blocks_list_items" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_list_order_idx" ON "_insights_v_blocks_list" USING btree ("_order");
  CREATE INDEX "_insights_v_blocks_list_parent_id_idx" ON "_insights_v_blocks_list" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_list_path_idx" ON "_insights_v_blocks_list" USING btree ("_path");
  CREATE INDEX "_insights_v_blocks_image_order_idx" ON "_insights_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_insights_v_blocks_image_parent_id_idx" ON "_insights_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_insights_v_blocks_image_path_idx" ON "_insights_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_insights_v_blocks_image_image_idx" ON "_insights_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_insights_v_parent_idx" ON "_insights_v" USING btree ("parent_id");
  CREATE INDEX "_insights_v_version_version_slug_idx" ON "_insights_v" USING btree ("version_slug");
  CREATE INDEX "_insights_v_version_version_cover_image_idx" ON "_insights_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_insights_v_version_version_author_avatar_idx" ON "_insights_v" USING btree ("version_author_avatar_id");
  CREATE INDEX "_insights_v_version_version_featured_on_insights_idx" ON "_insights_v" USING btree ("version_featured_on_insights");
  CREATE INDEX "_insights_v_version_version_updated_at_idx" ON "_insights_v" USING btree ("version_updated_at");
  CREATE INDEX "_insights_v_version_version_created_at_idx" ON "_insights_v" USING btree ("version_created_at");
  CREATE INDEX "_insights_v_version_version__status_idx" ON "_insights_v" USING btree ("version__status");
  CREATE INDEX "_insights_v_created_at_idx" ON "_insights_v" USING btree ("created_at");
  CREATE INDEX "_insights_v_updated_at_idx" ON "_insights_v" USING btree ("updated_at");
  CREATE INDEX "_insights_v_latest_idx" ON "_insights_v" USING btree ("latest");
  CREATE INDEX "_insights_v_autosave_idx" ON "_insights_v" USING btree ("autosave");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE INDEX "insights__status_idx" ON "insights" USING btree ("_status");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");

  -- Retire the old published checkbox (replaced by _status, already backfilled).
  DROP INDEX "insights_published_idx";
  ALTER TABLE "insights" DROP COLUMN "published";
  ALTER TABLE "pages" DROP COLUMN "published";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  -- Restore the published checkbox, backfilled from _status.
  ALTER TABLE "insights" ADD COLUMN "published" boolean DEFAULT false;
  ALTER TABLE "pages" ADD COLUMN "published" boolean DEFAULT false;
  UPDATE "insights" SET "published" = ("_status" = 'published');
  UPDATE "pages" SET "published" = ("_status" = 'published');
  CREATE INDEX "insights_published_idx" ON "insights" USING btree ("published");

  -- Drop version tables (CASCADE clears their FKs/indexes).
  DROP TABLE "_insights_v_version_tags" CASCADE;
  DROP TABLE "_insights_v_blocks_heading" CASCADE;
  DROP TABLE "_insights_v_blocks_paragraph" CASCADE;
  DROP TABLE "_insights_v_blocks_quote" CASCADE;
  DROP TABLE "_insights_v_blocks_list_items" CASCADE;
  DROP TABLE "_insights_v_blocks_list" CASCADE;
  DROP TABLE "_insights_v_blocks_image" CASCADE;
  DROP TABLE "_insights_v" CASCADE;
  DROP TABLE "_pages_v" CASCADE;

  -- Drop status columns then their enums.
  DROP INDEX "insights__status_idx";
  DROP INDEX "pages__status_idx";
  ALTER TABLE "insights" DROP COLUMN "_status";
  ALTER TABLE "pages" DROP COLUMN "_status";
  DROP TYPE "public"."enum_insights_status";
  DROP TYPE "public"."enum__insights_v_blocks_heading_level";
  DROP TYPE "public"."enum__insights_v_blocks_list_style";
  DROP TYPE "public"."enum__insights_v_version_category";
  DROP TYPE "public"."enum__insights_v_version_status";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_version_status";`)
}
