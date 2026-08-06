import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * Home-page fidelity fields — brings the `home-page` global's schema in line
 * with the refined (pixel-perfect) home page.
 *
 *   problems.items[].animation   optional Lottie upload that overrides the
 *                                built-in illustration
 *   services.buildAppLabel       label typed inside the Scale card's mock UI
 *   services.cards[].layout      wide (610x415) | tall (400x491)  — replaces `width`
 *   services.cards[].column      data | scale | automate (tall-column styling)
 *   services.cards[].reveal      fromLeft | fromRight | fromUp (entrance direction)
 *   impact.stats[].cardHeight    px height of each stat card (was hardcoded)
 *
 * NOTE on the `mini` enum. The admin UI narrows `mini` from seven options to
 * the five that actually have artwork (`partner` and `buildapp` are dropped),
 * but this migration deliberately LEAVES the two extra labels in the Postgres
 * enum types. Postgres cannot remove an enum value in place; narrowing would
 * mean creating a replacement type, rewriting every row that still holds the
 * removed values — including the autosave rows in
 * `_home_page_v_version_services_cards`, which are version HISTORY — and then
 * swapping the column. That is a lossy rewrite of historical content for zero
 * correctness benefit: Payload validates select values at the application
 * layer, so no new row can ever be written with `partner` or `buildapp` once
 * the field config no longer offers them. The leftover labels are inert.
 *
 * `width` -> `layout` IS a real column swap (the field was replaced, not just
 * narrowed), so existing values are carried over first: wide -> wide,
 * narrow -> tall. The `down` reverses that mapping.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Idempotent-friendly: v2→v3 bridge may create base tables then re-run this.
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_home_page_services_cards_layout" AS ENUM('wide', 'tall'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_home_page_services_cards_column" AS ENUM('data', 'scale', 'automate'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_home_page_services_cards_reveal" AS ENUM('fromLeft', 'fromRight', 'fromUp'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__home_page_v_version_services_cards_layout" AS ENUM('wide', 'tall'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__home_page_v_version_services_cards_column" AS ENUM('data', 'scale', 'automate'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__home_page_v_version_services_cards_reveal" AS ENUM('fromLeft', 'fromRight', 'fromUp'); EXCEPTION WHEN duplicate_object THEN null; END $$;

  ALTER TABLE "home_page_problems_items" ADD COLUMN IF NOT EXISTS "animation_id" integer;
  ALTER TABLE "_home_page_v_version_problems_items" ADD COLUMN IF NOT EXISTS "animation_id" integer;

  ALTER TABLE "home_page_services_cards" ADD COLUMN IF NOT EXISTS "layout" "public"."enum_home_page_services_cards_layout";
  ALTER TABLE "home_page_services_cards" ADD COLUMN IF NOT EXISTS "column" "public"."enum_home_page_services_cards_column";
  ALTER TABLE "home_page_services_cards" ADD COLUMN IF NOT EXISTS "reveal" "public"."enum_home_page_services_cards_reveal" DEFAULT 'fromUp';
  ALTER TABLE "_home_page_v_version_services_cards" ADD COLUMN IF NOT EXISTS "layout" "public"."enum__home_page_v_version_services_cards_layout";
  ALTER TABLE "_home_page_v_version_services_cards" ADD COLUMN IF NOT EXISTS "column" "public"."enum__home_page_v_version_services_cards_column";
  ALTER TABLE "_home_page_v_version_services_cards" ADD COLUMN IF NOT EXISTS "reveal" "public"."enum__home_page_v_version_services_cards_reveal" DEFAULT 'fromUp';

  UPDATE "home_page_services_cards"
    SET "layout" = (CASE WHEN "width" = 'narrow' THEN 'tall' ELSE 'wide' END)::"public"."enum_home_page_services_cards_layout"
    WHERE "width" IS NOT NULL AND "layout" IS NULL;
  UPDATE "_home_page_v_version_services_cards"
    SET "layout" = (CASE WHEN "width" = 'narrow' THEN 'tall' ELSE 'wide' END)::"public"."enum__home_page_v_version_services_cards_layout"
    WHERE "width" IS NOT NULL AND "layout" IS NULL;

  ALTER TABLE "home_page_services_cards" DROP COLUMN IF EXISTS "width";
  ALTER TABLE "_home_page_v_version_services_cards" DROP COLUMN IF EXISTS "width";
  DROP TYPE IF EXISTS "public"."enum_home_page_services_cards_width";
  DROP TYPE IF EXISTS "public"."enum__home_page_v_version_services_cards_width";

  ALTER TABLE "home_page_impact_stats" ADD COLUMN IF NOT EXISTS "card_height" numeric DEFAULT 224;
  ALTER TABLE "_home_page_v_version_impact_stats" ADD COLUMN IF NOT EXISTS "card_height" numeric DEFAULT 224;

  ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "services_build_app_label" varchar DEFAULT 'Build an app';
  ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_services_build_app_label" varchar DEFAULT 'Build an app';

  ALTER TABLE "home_page_problems_items" DROP CONSTRAINT IF EXISTS "home_page_problems_items_animation_id_media_id_fk";
  ALTER TABLE "home_page_problems_items" ADD CONSTRAINT "home_page_problems_items_animation_id_media_id_fk" FOREIGN KEY ("animation_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_problems_items" DROP CONSTRAINT IF EXISTS "_home_page_v_version_problems_items_animation_id_media_id_fk";
  ALTER TABLE "_home_page_v_version_problems_items" ADD CONSTRAINT "_home_page_v_version_problems_items_animation_id_media_id_fk" FOREIGN KEY ("animation_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX IF NOT EXISTS "home_page_problems_items_animation_idx" ON "home_page_problems_items" USING btree ("animation_id");
  CREATE INDEX IF NOT EXISTS "_home_page_v_version_problems_items_animation_idx" ON "_home_page_v_version_problems_items" USING btree ("animation_id");`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_page_services_cards_width" AS ENUM('wide', 'narrow');
  CREATE TYPE "public"."enum__home_page_v_version_services_cards_width" AS ENUM('wide', 'narrow');

  ALTER TABLE "home_page_services_cards" ADD COLUMN "width" "public"."enum_home_page_services_cards_width";
  ALTER TABLE "_home_page_v_version_services_cards" ADD COLUMN "width" "public"."enum__home_page_v_version_services_cards_width";

  UPDATE "home_page_services_cards"
    SET "width" = (CASE WHEN "layout" = 'tall' THEN 'narrow' ELSE 'wide' END)::"public"."enum_home_page_services_cards_width"
    WHERE "layout" IS NOT NULL;
  UPDATE "_home_page_v_version_services_cards"
    SET "width" = (CASE WHEN "layout" = 'tall' THEN 'narrow' ELSE 'wide' END)::"public"."enum__home_page_v_version_services_cards_width"
    WHERE "layout" IS NOT NULL;

  DROP INDEX IF EXISTS "home_page_problems_items_animation_idx";
  DROP INDEX IF EXISTS "_home_page_v_version_problems_items_animation_idx";
  ALTER TABLE "home_page_problems_items" DROP CONSTRAINT IF EXISTS "home_page_problems_items_animation_id_media_id_fk";
  ALTER TABLE "_home_page_v_version_problems_items" DROP CONSTRAINT IF EXISTS "_home_page_v_version_problems_items_animation_id_media_id_fk";
  ALTER TABLE "home_page_problems_items" DROP COLUMN "animation_id";
  ALTER TABLE "_home_page_v_version_problems_items" DROP COLUMN "animation_id";

  ALTER TABLE "home_page_services_cards" DROP COLUMN "layout";
  ALTER TABLE "home_page_services_cards" DROP COLUMN "column";
  ALTER TABLE "home_page_services_cards" DROP COLUMN "reveal";
  ALTER TABLE "_home_page_v_version_services_cards" DROP COLUMN "layout";
  ALTER TABLE "_home_page_v_version_services_cards" DROP COLUMN "column";
  ALTER TABLE "_home_page_v_version_services_cards" DROP COLUMN "reveal";

  DROP TYPE "public"."enum_home_page_services_cards_layout";
  DROP TYPE "public"."enum_home_page_services_cards_column";
  DROP TYPE "public"."enum_home_page_services_cards_reveal";
  DROP TYPE "public"."enum__home_page_v_version_services_cards_layout";
  DROP TYPE "public"."enum__home_page_v_version_services_cards_column";
  DROP TYPE "public"."enum__home_page_v_version_services_cards_reveal";

  ALTER TABLE "home_page_impact_stats" DROP COLUMN "card_height";
  ALTER TABLE "_home_page_v_version_impact_stats" DROP COLUMN "card_height";

  ALTER TABLE "home_page" DROP COLUMN "services_build_app_label";
  ALTER TABLE "_home_page_v" DROP COLUMN "version_services_build_app_label";`);
}
