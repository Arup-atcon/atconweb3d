import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * CMS content-gap fields introduced for editor-driven copy (404 page, chatbot
 * toggles, form error strings, solution-wizard labels, insights newsletter).
 *
 * Formerly applied only via `scripts/apply-cms-gap-schema.mjs` against local
 * DBs. This formal migration is what production /api/migrate will run.
 *
 * Add-only, IF NOT EXISTS. Idempotent. Extra block tables for homepage/career
 * free sections are created from pages_blocks_* structure when missing.
 * Chatbot columns support optional CMS config; public site stays off until
 * enabled + scriptSrc are set by an editor.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // ── Site Settings: footer labels, 404, chatbot, cookie banner ───────────
  await db.execute(sql`
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "footer_address_field_label" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "footer_phone_field_label" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "footer_email_field_label" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "not_found_heading" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "not_found_body" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "not_found_primary_label" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "not_found_primary_href" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "not_found_secondary_label" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "not_found_secondary_href" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "chatbot_enabled" boolean DEFAULT false;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "chatbot_script_src" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "chatbot_tenant" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "chatbot_api_url" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "analytics_cookie_banner_body" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "analytics_cookie_accept_label" varchar;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "analytics_cookie_decline_label" varchar;

    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_footer_address_field_label" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_footer_phone_field_label" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_footer_email_field_label" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_not_found_heading" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_not_found_body" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_not_found_primary_label" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_not_found_primary_href" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_not_found_secondary_label" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_not_found_secondary_href" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_chatbot_enabled" boolean DEFAULT false;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_chatbot_script_src" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_chatbot_tenant" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_chatbot_api_url" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_analytics_cookie_banner_body" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_analytics_cookie_accept_label" varchar;
    ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_analytics_cookie_decline_label" varchar;
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "site_settings_not_found_suggested_links" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY,
      "label" varchar,
      "href" varchar
    );
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "site_settings_not_found_suggested_links"
        ADD CONSTRAINT "site_settings_not_found_suggested_links_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "site_settings"("id") ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  // ── Home page solution wizard ───────────────────────────────────────────
  await db.execute(sql`
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_back_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_submitting_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_name_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_name_placeholder" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_email_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_email_placeholder" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_company_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_company_placeholder" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_name_required_error" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_email_required_error" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_email_invalid_error" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_company_required_error" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_result_thanks" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_result_services_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_result_timeline_label" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_result_reach_out" varchar;
    ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_restart_label" varchar;

    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_back_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_submitting_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_name_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_name_placeholder" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_email_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_email_placeholder" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_company_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_company_placeholder" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_name_required_error" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_email_required_error" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_email_invalid_error" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_company_required_error" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_result_thanks" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_result_services_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_result_timeline_label" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_result_reach_out" varchar;
    ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_restart_label" varchar;
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "home_page_wizard_challenges" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "home_page"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY,
      "label" varchar,
      "rec_title" varchar,
      "rec_description" varchar,
      "rec_timeline" varchar
    );

    CREATE TABLE IF NOT EXISTS "home_page_wizard_challenges_rec_services" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL REFERENCES "home_page_wizard_challenges"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY,
      "label" varchar
    );

    CREATE TABLE IF NOT EXISTS "home_page_wizard_timelines" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "home_page"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY,
      "label" varchar
    );

    CREATE TABLE IF NOT EXISTS "home_page_wizard_team_sizes" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "home_page"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY,
      "label" varchar
    );

    CREATE TABLE IF NOT EXISTS "home_page_wizard_budgets" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "home_page"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY,
      "label" varchar
    );
  `);

  // ── Career form / apply modal labels ────────────────────────────────────
  await db.execute(sql`
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_validation_error" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_cv_required_error" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_cv_size_error" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_network_error" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_generic_error" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "jobs_empty" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "apply_kicker" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "apply_close_label" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "apply_submit_label" varchar;
    ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "apply_success_body" varchar;

    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_validation_error" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_cv_required_error" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_cv_size_error" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_network_error" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_generic_error" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_jobs_empty" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_apply_kicker" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_apply_close_label" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_apply_submit_label" varchar;
    ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_apply_success_body" varchar;
  `);

  // ── Contact form errors ─────────────────────────────────────────────────
  await db.execute(sql`
    ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_network_error" varchar;
    ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_generic_error" varchar;
    ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_network_error" varchar;
    ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_generic_error" varchar;
  `);

  // ── Insights list page newsletter + category labels ─────────────────────
  await db.execute(sql`
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "newsletter_submitting_label" varchar;
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "newsletter_email_aria_label" varchar;
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "newsletter_success_message" varchar;
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "newsletter_error_message" varchar;
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "newsletter_invalid_email_message" varchar;
    ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "all_categories_label" varchar;

    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_newsletter_submitting_label" varchar;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_newsletter_email_aria_label" varchar;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_newsletter_success_message" varchar;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_newsletter_error_message" varchar;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_newsletter_invalid_email_message" varchar;
    ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_all_categories_label" varchar;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_insights_page_category_labels_value" AS ENUM(
        'ai','cybersecurity','finance','healthcare','strategy','ecommerce','engineering'
      );
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "insights_page_category_labels" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "insights_page"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY,
      "value" "enum_insights_page_category_labels_value",
      "label" varchar
    );
  `);

  // Clone pages_blocks_* → home_page_blocks_* / career_page_blocks_* when
  // missing (extraSections free blocks on those globals).
  await db.execute(sql`
    DO $$
    DECLARE
      src text;
      dst text;
      parent_name text;
      fk record;
      parent_type text;
    BEGIN
      FOR parent_name IN SELECT unnest(ARRAY['home_page','career_page']) LOOP
        FOR src IN
          SELECT tablename FROM pg_tables
          WHERE schemaname = 'public' AND tablename LIKE 'pages_blocks_%'
        LOOP
          dst := replace(src, 'pages_', parent_name || '_');
          IF EXISTS (
            SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = dst
          ) THEN
            CONTINUE;
          END IF;

          EXECUTE format('CREATE TABLE %I (LIKE %I INCLUDING ALL)', dst, src);

          FOR fk IN
            SELECT c.conname
            FROM pg_constraint c
            JOIN pg_class r ON r.oid = c.conrelid
            WHERE r.relname = dst AND c.contype = 'f'
          LOOP
            EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I', dst, fk.conname);
          END LOOP;

          SELECT data_type INTO parent_type
          FROM information_schema.columns
          WHERE table_schema = 'public'
            AND table_name = dst
            AND column_name = '_parent_id';

          IF parent_type = 'integer' THEN
            BEGIN
              EXECUTE format(
                'ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY ("_parent_id") REFERENCES %I("id") ON DELETE CASCADE',
                dst,
                dst || '_parent_id_fk',
                parent_name
              );
            EXCEPTION WHEN duplicate_object THEN NULL;
            END;
          END IF;
        END LOOP;
      END LOOP;
    END $$;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Non-destructive reverse: drop only the gap array tables we created.
  // Scalar columns are left in place — safe reverse of production data schema
  // is not required for deploy, and dropping them risk data loss.
  await db.execute(sql`
    DROP TABLE IF EXISTS "insights_page_category_labels" CASCADE;
    DROP TABLE IF EXISTS "home_page_wizard_budgets" CASCADE;
    DROP TABLE IF EXISTS "home_page_wizard_team_sizes" CASCADE;
    DROP TABLE IF EXISTS "home_page_wizard_timelines" CASCADE;
    DROP TABLE IF EXISTS "home_page_wizard_challenges_rec_services" CASCADE;
    DROP TABLE IF EXISTS "home_page_wizard_challenges" CASCADE;
    DROP TABLE IF EXISTS "site_settings_not_found_suggested_links" CASCADE;
  `);
}
