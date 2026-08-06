import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'viewer');
  CREATE TYPE "public"."enum_insights_blocks_heading_level" AS ENUM('h2', 'h3');
  CREATE TYPE "public"."enum_insights_blocks_list_style" AS ENUM('bullet', 'number');
  CREATE TYPE "public"."enum_insights_category" AS ENUM('ai', 'cybersecurity', 'finance', 'healthcare', 'strategy', 'ecommerce', 'engineering');
  CREATE TYPE "public"."enum_insights_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__insights_v_blocks_heading_level" AS ENUM('h2', 'h3');
  CREATE TYPE "public"."enum__insights_v_blocks_list_style" AS ENUM('bullet', 'number');
  CREATE TYPE "public"."enum__insights_v_version_category" AS ENUM('ai', 'cybersecurity', 'finance', 'healthcare', 'strategy', 'ecommerce', 'engineering');
  CREATE TYPE "public"."enum__insights_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_jobs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__jobs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_form_submissions_status" AS ENUM('new', 'contacted', 'archived');
  CREATE TYPE "public"."enum_career_applications_scan_status" AS ENUM('pending', 'clean', 'infected');
  CREATE TYPE "public"."enum_career_applications_status" AS ENUM('new', 'reviewing', 'contacted', 'rejected', 'hired');
  CREATE TYPE "public"."enum_pages_blocks_hero_ctas_variant" AS ENUM('primary', 'secondary');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_ctas_variant" AS ENUM('primary', 'secondary');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_solution_inquiries_status" AS ENUM('new', 'contacted', 'archived');
  CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_case_studies_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__case_studies_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_newsletter_subscriptions_status" AS ENUM('subscribed', 'unsubscribed', 'bounced');
  CREATE TYPE "public"."enum_resources_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__resources_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_home_page_problems_items_illustration" AS ENUM('tools', 'opinions', 'vendors', 'ownership');
  CREATE TYPE "public"."enum_home_page_services_cards_mini" AS ENUM('partner', 'simplify', 'embed', 'data', 'scale', 'buildapp', 'automate');
  CREATE TYPE "public"."enum_home_page_services_cards_width" AS ENUM('wide', 'narrow');
  CREATE TYPE "public"."enum_home_page_trust_cards_icon" AS ENUM('handshake', 'compass', 'target', 'lightbulb', 'shield', 'lightning');
  CREATE TYPE "public"."enum_home_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_page_v_version_problems_items_illustration" AS ENUM('tools', 'opinions', 'vendors', 'ownership');
  CREATE TYPE "public"."enum__home_page_v_version_services_cards_mini" AS ENUM('partner', 'simplify', 'embed', 'data', 'scale', 'buildapp', 'automate');
  CREATE TYPE "public"."enum__home_page_v_version_services_cards_width" AS ENUM('wide', 'narrow');
  CREATE TYPE "public"."enum__home_page_v_version_trust_cards_icon" AS ENUM('handshake', 'compass', 'target', 'lightbulb', 'shield', 'lightning');
  CREATE TYPE "public"."enum__home_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_career_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__career_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_contact_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__contact_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_insights_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__insights_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_privacy_policy_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__privacy_policy_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" "enum_users_role" DEFAULT 'viewer' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "authors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"avatar_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "insights_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "insights_blocks_heading" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"level" "enum_insights_blocks_heading_level" DEFAULT 'h2',
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "insights_blocks_paragraph" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "insights_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"attribution" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "insights_blocks_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" jsonb
  );
  
  CREATE TABLE "insights_blocks_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"style" "enum_insights_blocks_list_style" DEFAULT 'bullet',
  	"block_name" varchar
  );
  
  CREATE TABLE "insights_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "insights" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"title" varchar,
  	"date" timestamp(3) with time zone,
  	"category" "enum_insights_category",
  	"cover_image_id" integer,
  	"excerpt" varchar,
  	"read_time" numeric,
  	"author_id" integer,
  	"featured_on_insights" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_insights_status" DEFAULT 'draft'
  );
  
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
  	"version_author_id" integer,
  	"version_featured_on_insights" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__insights_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar,
  	"subtitle" varchar,
  	"experience" varchar,
  	"department" varchar,
  	"location" varchar DEFAULT 'Remote',
  	"apply_url" varchar,
  	"about_role" varchar,
  	"what_youll_do" jsonb,
  	"requirements" jsonb,
  	"qualifications" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_jobs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_jobs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_title" varchar,
  	"version_subtitle" varchar,
  	"version_experience" varchar,
  	"version_department" varchar,
  	"version_location" varchar DEFAULT 'Remote',
  	"version_apply_url" varchar,
  	"version_about_role" varchar,
  	"version_what_youll_do" jsonb,
  	"version_requirements" jsonb,
  	"version_qualifications" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__jobs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"company" varchar,
  	"role" varchar,
  	"challenge" varchar NOT NULL,
  	"status" "enum_form_submissions_status" DEFAULT 'new',
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "career_applications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"linkedin" varchar,
  	"role" varchar,
  	"cover_letter" varchar,
  	"cv_id" integer,
  	"scan_status" "enum_career_applications_scan_status" DEFAULT 'pending',
  	"cv_scanned_at" timestamp(3) with time zone,
  	"consent_stored" boolean DEFAULT false NOT NULL,
  	"consent_at" timestamp(3) with time zone,
  	"cv_file_size" numeric,
  	"cv_mime_type" varchar,
  	"submitted_at" timestamp(3) with time zone,
  	"cv_blob_path" varchar,
  	"ip_hash" varchar,
  	"postgres_id" varchar,
  	"status" "enum_career_applications_status" DEFAULT 'new',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pages_blocks_hero_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"variant" "enum_pages_blocks_hero_ctas_variant" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"button_label" varchar,
  	"button_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_row_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"caption_line1" varchar,
  	"caption_line2" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_strip_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"name" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonials_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_case_studies_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_pages_v_blocks_hero_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"variant" "enum__pages_v_blocks_hero_ctas_variant" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"button_label" varchar,
  	"button_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_row_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"caption_line1" varchar,
  	"caption_line2" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_strip_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_case_studies_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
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
  
  CREATE TABLE "solution_inquiries" (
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
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"quote" varchar,
  	"author_name" varchar,
  	"author_title" varchar,
  	"author_photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_testimonials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_quote" varchar,
  	"version_author_name" varchar,
  	"version_author_title" varchar,
  	"version_author_photo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__testimonials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "case_studies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar,
  	"category" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"link" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_case_studies_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_case_studies_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_title" varchar,
  	"version_category" varchar,
  	"version_description" varchar,
  	"version_image_id" integer,
  	"version_link" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__case_studies_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "newsletter_subscriptions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"status" "enum_newsletter_subscriptions_status" DEFAULT 'subscribed',
  	"source" varchar,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "resources" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar,
  	"slug" varchar,
  	"description" varchar,
  	"file_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_resources_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_resources_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_description" varchar,
  	"version_file_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__resources_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "analytics_events" (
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
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"authors_id" integer,
  	"insights_id" integer,
  	"jobs_id" integer,
  	"form_submissions_id" integer,
  	"career_applications_id" integer,
  	"pages_id" integer,
  	"solution_inquiries_id" integer,
  	"testimonials_id" integer,
  	"case_studies_id" integer,
  	"newsletter_subscriptions_id" integer,
  	"resources_id" integer,
  	"analytics_events_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_header_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_footer_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_background_video_id" integer,
  	"header_cta_label" varchar DEFAULT 'Let’s talk',
  	"footer_eyebrow" varchar DEFAULT 'Let’s BUILD Your Digital Future',
  	"footer_heading" varchar DEFAULT 'Do you have
  any questions?',
  	"footer_cta_button" varchar DEFAULT 'Coffee’s on us, let’s talk',
  	"footer_email" varchar DEFAULT 'connect@atconglobal.com',
  	"footer_address_label" varchar DEFAULT 'Brussels, Belgium',
  	"footer_address" varchar DEFAULT 'Avenue Louise 523, 1050 Brussels, Belgium',
  	"footer_primary_phone" varchar DEFAULT '+32 470 20 45 12',
  	"footer_secondary_phone" varchar,
  	"seo_defaults_default_title" varchar DEFAULT 'Atcon — A trusted tech partner for business-led innovation',
  	"seo_defaults_title_template" varchar DEFAULT '%s — Atcon',
  	"seo_defaults_default_description" varchar,
  	"seo_defaults_og_image_id" integer,
  	"analytics_plausible_enabled" boolean DEFAULT false,
  	"analytics_plausible_domain" varchar,
  	"analytics_plausible_script_src" varchar DEFAULT 'https://plausible.io/js/script.js',
  	"analytics_ga_enabled" boolean DEFAULT false,
  	"analytics_ga_measurement_id" varchar,
  	"analytics_atcon_analytics_enabled" boolean DEFAULT false,
  	"analytics_cookie_consent_enabled" boolean DEFAULT false,
  	"analytics_respect_do_not_track" boolean DEFAULT true,
  	"analytics_production_only" boolean DEFAULT true,
  	"analytics_debug_log" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_site_settings_v_version_header_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_footer_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_background_video_id" integer,
  	"version_header_cta_label" varchar DEFAULT 'Let’s talk',
  	"version_footer_eyebrow" varchar DEFAULT 'Let’s BUILD Your Digital Future',
  	"version_footer_heading" varchar DEFAULT 'Do you have
  any questions?',
  	"version_footer_cta_button" varchar DEFAULT 'Coffee’s on us, let’s talk',
  	"version_footer_email" varchar DEFAULT 'connect@atconglobal.com',
  	"version_footer_address_label" varchar DEFAULT 'Brussels, Belgium',
  	"version_footer_address" varchar DEFAULT 'Avenue Louise 523, 1050 Brussels, Belgium',
  	"version_footer_primary_phone" varchar DEFAULT '+32 470 20 45 12',
  	"version_footer_secondary_phone" varchar,
  	"version_seo_defaults_default_title" varchar DEFAULT 'Atcon — A trusted tech partner for business-led innovation',
  	"version_seo_defaults_title_template" varchar DEFAULT '%s — Atcon',
  	"version_seo_defaults_default_description" varchar,
  	"version_seo_defaults_og_image_id" integer,
  	"version_analytics_plausible_enabled" boolean DEFAULT false,
  	"version_analytics_plausible_domain" varchar,
  	"version_analytics_plausible_script_src" varchar DEFAULT 'https://plausible.io/js/script.js',
  	"version_analytics_ga_enabled" boolean DEFAULT false,
  	"version_analytics_ga_measurement_id" varchar,
  	"version_analytics_atcon_analytics_enabled" boolean DEFAULT false,
  	"version_analytics_cookie_consent_enabled" boolean DEFAULT false,
  	"version_analytics_respect_do_not_track" boolean DEFAULT true,
  	"version_analytics_production_only" boolean DEFAULT true,
  	"version_analytics_debug_log" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_page_trusted_by_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"name" varchar
  );
  
  CREATE TABLE "home_page_problems_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"illustration" "enum_home_page_problems_items_illustration"
  );
  
  CREATE TABLE "home_page_services_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"mini" "enum_home_page_services_cards_mini",
  	"width" "enum_home_page_services_cards_width"
  );
  
  CREATE TABLE "home_page_process_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "home_page_trust_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_home_page_trust_cards_icon",
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "home_page_impact_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"caption_line1" varchar,
  	"caption_line2" varchar
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" varchar DEFAULT 'A trusted tech partner for business-led innovation.',
  	"hero_subtitle" varchar DEFAULT 'We partner with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems that support long-term growth.',
  	"hero_primary_cta_label" varchar DEFAULT 'Start a Conversation',
  	"hero_primary_cta_href" varchar DEFAULT '/contact-us/',
  	"hero_secondary_cta_label" varchar DEFAULT 'See How We Work',
  	"hero_secondary_cta_href" varchar DEFAULT '#how-we-work',
  	"hero_video_id" integer,
  	"trusted_by_eyebrow" varchar DEFAULT 'Trusted by brands shaping the world',
  	"problems_eyebrow" varchar DEFAULT 'GROWTH CREATES COMPLEXITY.',
  	"problems_heading" varchar DEFAULT 'Technology isn’t the problem, unclear direction is',
  	"statement_lead" varchar DEFAULT 'THIS IS WHERE ATCON COMES IN',
  	"statement_highlight" varchar DEFAULT 'ATCON',
  	"statement_body" varchar DEFAULT 'We sit between strategy and execution. Most technology challenges fall into a gap too technical for business consultants, too strategic for dev teams. That’s where ATCON operates.',
  	"services_eyebrow" varchar DEFAULT 'WHAT WE OFFER?',
  	"services_heading" varchar DEFAULT 'Offering a complete range of tech solution',
  	"process_eyebrow" varchar DEFAULT 'How We Work',
  	"process_heading" varchar DEFAULT 'A partnership approach that ensures your success at every step',
  	"trust_eyebrow" varchar DEFAULT 'WHY TRUST US?',
  	"trust_heading" varchar DEFAULT 'Where design meets reliable engineering',
  	"impact_eyebrow" varchar DEFAULT 'Our Impact',
  	"impact_heading" varchar DEFAULT 'Our proven performance indicators',
  	"impact_lead" varchar DEFAULT 'We’ve worked in complex enterprise environments where the stakes are high and the answers aren''t obvious.',
  	"impact_body" varchar DEFAULT 'Our clients range from venture-backed startups to established enterprises. What they have in common: a commitment to building technology that actually serves their business, not the other way around.',
  	"case_studies_section_eyebrow" varchar DEFAULT 'Case Studies',
  	"case_studies_section_heading" varchar DEFAULT 'Real results from real partnerships',
  	"case_studies_section_cta_label" varchar DEFAULT 'View case study',
  	"testimonials_section_heading" varchar DEFAULT 'What people have to say',
  	"wizard_eyebrow" varchar DEFAULT 'CUSTOM Strategy',
  	"wizard_heading" varchar DEFAULT 'Discover
  your tailored solution',
  	"wizard_options_subtitle" varchar DEFAULT 'Select the option that best describes your situation',
  	"wizard_challenge_title" varchar DEFAULT 'What''s your primary business challenge?',
  	"wizard_timeline_title" varchar DEFAULT 'What''s your preferred timeline?',
  	"wizard_team_title" varchar DEFAULT 'What''s your team size?',
  	"wizard_budget_title" varchar DEFAULT 'What''s your budget range?',
  	"wizard_connect_title" varchar DEFAULT 'Let''s connect',
  	"wizard_connect_subtitle" varchar DEFAULT 'Share your details to receive your personalized recommendation',
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"_status" "enum_home_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_home_page_v_version_trusted_by_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_version_problems_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"illustration" "enum__home_page_v_version_problems_items_illustration",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_version_services_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"mini" "enum__home_page_v_version_services_cards_mini",
  	"width" "enum__home_page_v_version_services_cards_width",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_version_process_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_version_trust_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__home_page_v_version_trust_cards_icon",
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_version_impact_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"caption_line1" varchar,
  	"caption_line2" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_title" varchar DEFAULT 'A trusted tech partner for business-led innovation.',
  	"version_hero_subtitle" varchar DEFAULT 'We partner with ambitious businesses to remove complexity, automate intelligently, and build scalable digital systems that support long-term growth.',
  	"version_hero_primary_cta_label" varchar DEFAULT 'Start a Conversation',
  	"version_hero_primary_cta_href" varchar DEFAULT '/contact-us/',
  	"version_hero_secondary_cta_label" varchar DEFAULT 'See How We Work',
  	"version_hero_secondary_cta_href" varchar DEFAULT '#how-we-work',
  	"version_hero_video_id" integer,
  	"version_trusted_by_eyebrow" varchar DEFAULT 'Trusted by brands shaping the world',
  	"version_problems_eyebrow" varchar DEFAULT 'GROWTH CREATES COMPLEXITY.',
  	"version_problems_heading" varchar DEFAULT 'Technology isn’t the problem, unclear direction is',
  	"version_statement_lead" varchar DEFAULT 'THIS IS WHERE ATCON COMES IN',
  	"version_statement_highlight" varchar DEFAULT 'ATCON',
  	"version_statement_body" varchar DEFAULT 'We sit between strategy and execution. Most technology challenges fall into a gap too technical for business consultants, too strategic for dev teams. That’s where ATCON operates.',
  	"version_services_eyebrow" varchar DEFAULT 'WHAT WE OFFER?',
  	"version_services_heading" varchar DEFAULT 'Offering a complete range of tech solution',
  	"version_process_eyebrow" varchar DEFAULT 'How We Work',
  	"version_process_heading" varchar DEFAULT 'A partnership approach that ensures your success at every step',
  	"version_trust_eyebrow" varchar DEFAULT 'WHY TRUST US?',
  	"version_trust_heading" varchar DEFAULT 'Where design meets reliable engineering',
  	"version_impact_eyebrow" varchar DEFAULT 'Our Impact',
  	"version_impact_heading" varchar DEFAULT 'Our proven performance indicators',
  	"version_impact_lead" varchar DEFAULT 'We’ve worked in complex enterprise environments where the stakes are high and the answers aren''t obvious.',
  	"version_impact_body" varchar DEFAULT 'Our clients range from venture-backed startups to established enterprises. What they have in common: a commitment to building technology that actually serves their business, not the other way around.',
  	"version_case_studies_section_eyebrow" varchar DEFAULT 'Case Studies',
  	"version_case_studies_section_heading" varchar DEFAULT 'Real results from real partnerships',
  	"version_case_studies_section_cta_label" varchar DEFAULT 'View case study',
  	"version_testimonials_section_heading" varchar DEFAULT 'What people have to say',
  	"version_wizard_eyebrow" varchar DEFAULT 'CUSTOM Strategy',
  	"version_wizard_heading" varchar DEFAULT 'Discover
  your tailored solution',
  	"version_wizard_options_subtitle" varchar DEFAULT 'Select the option that best describes your situation',
  	"version_wizard_challenge_title" varchar DEFAULT 'What''s your primary business challenge?',
  	"version_wizard_timeline_title" varchar DEFAULT 'What''s your preferred timeline?',
  	"version_wizard_team_title" varchar DEFAULT 'What''s your team size?',
  	"version_wizard_budget_title" varchar DEFAULT 'What''s your budget range?',
  	"version_wizard_connect_title" varchar DEFAULT 'Let''s connect',
  	"version_wizard_connect_subtitle" varchar DEFAULT 'Share your details to receive your personalized recommendation',
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version__status" "enum__home_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "career_page_orbital_pills" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "career_page_trait_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "career_page_audience_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon_id" integer
  );
  
  CREATE TABLE "career_page_value_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "career_page_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "career_page_way_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "career_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" varchar DEFAULT 'Work With People Who Solve Real Problems.',
  	"hero_subtitle" varchar DEFAULT 'We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.',
  	"hero_primary_cta_label" varchar DEFAULT 'Join Us',
  	"hero_primary_cta_href" varchar DEFAULT '#lets-connect',
  	"hero_secondary_cta_label" varchar DEFAULT 'See Opportunities',
  	"hero_secondary_cta_href" varchar DEFAULT '#opportunities',
  	"orbital_eyebrow" varchar DEFAULT 'WHO WE ARE',
  	"orbital_heading" varchar DEFAULT 'Builders, operators and advisors who execute',
  	"traits_heading" varchar DEFAULT 'We collaborate with professionals who',
  	"traits_intro" varchar DEFAULT 'This is not for everyone and that’s intentional.',
  	"audiences_heading" varchar DEFAULT 'Who we work with',
  	"values_image_id" integer,
  	"benefits_heading" varchar DEFAULT 'What you get',
  	"ways_heading" varchar DEFAULT 'Ways to work with us',
  	"ways_subtitle" varchar DEFAULT 'We don’t hire for volume.
  We bring in the right people when it matters.',
  	"ways_photo_id" integer,
  	"opps_heading" varchar DEFAULT 'Current opportunities',
  	"opps_subtitle" varchar DEFAULT 'We don’t hire for volume.
  We bring in the right people when it matters.',
  	"connect_eyebrow" varchar DEFAULT 'CUSTOM STRATEGY',
  	"connect_heading" varchar DEFAULT 'Discover
  your tailored solution',
  	"form_heading" varchar DEFAULT 'Let''s connect',
  	"form_note" varchar DEFAULT 'Opportunities evolve! If you didn’t find a match above, send us your resume and stay on our radar at careers@atconglobal.com',
  	"form_email" varchar DEFAULT 'careers@atconglobal.com',
  	"form_submit_label" varchar DEFAULT 'Send Application',
  	"seo_title" varchar DEFAULT 'Careers — ATCON',
  	"seo_description" varchar DEFAULT 'Work with people who solve real problems. A collective of senior experts, builders, and problem solvers.',
  	"_status" "enum_career_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_career_page_v_version_orbital_pills" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_career_page_v_version_trait_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_career_page_v_version_audience_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_career_page_v_version_value_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_career_page_v_version_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_career_page_v_version_way_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_career_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_title" varchar DEFAULT 'Work With People Who Solve Real Problems.',
  	"version_hero_subtitle" varchar DEFAULT 'We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.',
  	"version_hero_primary_cta_label" varchar DEFAULT 'Join Us',
  	"version_hero_primary_cta_href" varchar DEFAULT '#lets-connect',
  	"version_hero_secondary_cta_label" varchar DEFAULT 'See Opportunities',
  	"version_hero_secondary_cta_href" varchar DEFAULT '#opportunities',
  	"version_orbital_eyebrow" varchar DEFAULT 'WHO WE ARE',
  	"version_orbital_heading" varchar DEFAULT 'Builders, operators and advisors who execute',
  	"version_traits_heading" varchar DEFAULT 'We collaborate with professionals who',
  	"version_traits_intro" varchar DEFAULT 'This is not for everyone and that’s intentional.',
  	"version_audiences_heading" varchar DEFAULT 'Who we work with',
  	"version_values_image_id" integer,
  	"version_benefits_heading" varchar DEFAULT 'What you get',
  	"version_ways_heading" varchar DEFAULT 'Ways to work with us',
  	"version_ways_subtitle" varchar DEFAULT 'We don’t hire for volume.
  We bring in the right people when it matters.',
  	"version_ways_photo_id" integer,
  	"version_opps_heading" varchar DEFAULT 'Current opportunities',
  	"version_opps_subtitle" varchar DEFAULT 'We don’t hire for volume.
  We bring in the right people when it matters.',
  	"version_connect_eyebrow" varchar DEFAULT 'CUSTOM STRATEGY',
  	"version_connect_heading" varchar DEFAULT 'Discover
  your tailored solution',
  	"version_form_heading" varchar DEFAULT 'Let''s connect',
  	"version_form_note" varchar DEFAULT 'Opportunities evolve! If you didn’t find a match above, send us your resume and stay on our radar at careers@atconglobal.com',
  	"version_form_email" varchar DEFAULT 'careers@atconglobal.com',
  	"version_form_submit_label" varchar DEFAULT 'Send Application',
  	"version_seo_title" varchar DEFAULT 'Careers — ATCON',
  	"version_seo_description" varchar DEFAULT 'Work with people who solve real problems. A collective of senior experts, builders, and problem solvers.',
  	"version__status" "enum__career_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "contact_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" varchar DEFAULT 'Let''s Simplify What''s Slowing You Down',
  	"hero_subtitle" varchar DEFAULT 'If operational complexity is increasing and your systems aren''t keeping up, let''s talk.',
  	"intro_eyebrow" varchar DEFAULT 'Who we work with',
  	"intro_heading" varchar DEFAULT 'Built for growth focused organizations ready for structured transformation.',
  	"intro_body" varchar DEFAULT 'We work best with leaders who see the gap between where they are and where they need to be and are serious about closing it.',
  	"form_heading" varchar DEFAULT 'Share your challenge.',
  	"form_submit_label" varchar DEFAULT 'Send Inquiry',
  	"form_success_title" varchar DEFAULT 'Thank you.',
  	"form_success_body" varchar DEFAULT 'Your inquiry is in. We review every message personally and will get back to you shortly.',
  	"seo_title" varchar DEFAULT 'Contact Us — ATCON',
  	"seo_description" varchar DEFAULT 'Tell us what''s slowing you down. We review every inquiry personally and reply fast.',
  	"_status" "enum_contact_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_contact_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_title" varchar DEFAULT 'Let''s Simplify What''s Slowing You Down',
  	"version_hero_subtitle" varchar DEFAULT 'If operational complexity is increasing and your systems aren''t keeping up, let''s talk.',
  	"version_intro_eyebrow" varchar DEFAULT 'Who we work with',
  	"version_intro_heading" varchar DEFAULT 'Built for growth focused organizations ready for structured transformation.',
  	"version_intro_body" varchar DEFAULT 'We work best with leaders who see the gap between where they are and where they need to be and are serious about closing it.',
  	"version_form_heading" varchar DEFAULT 'Share your challenge.',
  	"version_form_submit_label" varchar DEFAULT 'Send Inquiry',
  	"version_form_success_title" varchar DEFAULT 'Thank you.',
  	"version_form_success_body" varchar DEFAULT 'Your inquiry is in. We review every message personally and will get back to you shortly.',
  	"version_seo_title" varchar DEFAULT 'Contact Us — ATCON',
  	"version_seo_description" varchar DEFAULT 'Tell us what''s slowing you down. We review every inquiry personally and reply fast.',
  	"version__status" "enum__contact_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "insights_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" varchar DEFAULT 'Expert Insights That Drive Innovation and Progress',
  	"hero_subtitle" varchar DEFAULT 'Discover expert perspectives to spark ideas and strengthen your expertise',
  	"newsletter_heading" varchar DEFAULT 'Stay Informed',
  	"newsletter_lead" varchar DEFAULT 'Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.',
  	"newsletter_placeholder" varchar DEFAULT 'your.email@company.com',
  	"newsletter_submit_label" varchar DEFAULT 'Subscribe',
  	"newsletter_note" varchar DEFAULT 'No spam. Unsubscribe anytime.',
  	"resources_eyebrow" varchar DEFAULT 'RESOURCES',
  	"resources_heading" varchar DEFAULT 'Explore Our Resources',
  	"resources_lead" varchar DEFAULT 'Dive deeper into insights, tools, and guides to help you navigate the digital landscape',
  	"resources_card_cta" varchar DEFAULT 'Download',
  	"seo_title" varchar DEFAULT 'Insights',
  	"seo_description" varchar DEFAULT 'Sharper thinking for the AI-native enterprise. Articles, guides, and tools on AI, digital transformation, and technology strategy from Atcon.',
  	"_status" "enum_insights_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_insights_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_title" varchar DEFAULT 'Expert Insights That Drive Innovation and Progress',
  	"version_hero_subtitle" varchar DEFAULT 'Discover expert perspectives to spark ideas and strengthen your expertise',
  	"version_newsletter_heading" varchar DEFAULT 'Stay Informed',
  	"version_newsletter_lead" varchar DEFAULT 'Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.',
  	"version_newsletter_placeholder" varchar DEFAULT 'your.email@company.com',
  	"version_newsletter_submit_label" varchar DEFAULT 'Subscribe',
  	"version_newsletter_note" varchar DEFAULT 'No spam. Unsubscribe anytime.',
  	"version_resources_eyebrow" varchar DEFAULT 'RESOURCES',
  	"version_resources_heading" varchar DEFAULT 'Explore Our Resources',
  	"version_resources_lead" varchar DEFAULT 'Dive deeper into insights, tools, and guides to help you navigate the digital landscape',
  	"version_resources_card_cta" varchar DEFAULT 'Download',
  	"version_seo_title" varchar DEFAULT 'Insights',
  	"version_seo_description" varchar DEFAULT 'Sharper thinking for the AI-native enterprise. Articles, guides, and tools on AI, digital transformation, and technology strategy from Atcon.',
  	"version__status" "enum__insights_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "privacy_policy_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" jsonb
  );
  
  CREATE TABLE "privacy_policy" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Privacy Policy',
  	"last_updated" varchar DEFAULT 'Last updated 21/01/2026',
  	"seo_title" varchar DEFAULT 'Privacy Policy',
  	"seo_description" varchar DEFAULT 'How ATCON Global collects, uses, and protects your personal data.',
  	"_status" "enum_privacy_policy_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_privacy_policy_v_version_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_privacy_policy_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar DEFAULT 'Privacy Policy',
  	"version_last_updated" varchar DEFAULT 'Last updated 21/01/2026',
  	"version_seo_title" varchar DEFAULT 'Privacy Policy',
  	"version_seo_description" varchar DEFAULT 'How ATCON Global collects, uses, and protects your personal data.',
  	"version__status" "enum__privacy_policy_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "authors" ADD CONSTRAINT "authors_avatar_id_media_id_fk" FOREIGN KEY ("avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "insights_tags" ADD CONSTRAINT "insights_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights_blocks_heading" ADD CONSTRAINT "insights_blocks_heading_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights_blocks_paragraph" ADD CONSTRAINT "insights_blocks_paragraph_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights_blocks_quote" ADD CONSTRAINT "insights_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights_blocks_list_items" ADD CONSTRAINT "insights_blocks_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights_blocks_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights_blocks_list" ADD CONSTRAINT "insights_blocks_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights_blocks_image" ADD CONSTRAINT "insights_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "insights_blocks_image" ADD CONSTRAINT "insights_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "insights" ADD CONSTRAINT "insights_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "insights" ADD CONSTRAINT "insights_author_id_authors_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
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
  ALTER TABLE "_insights_v" ADD CONSTRAINT "_insights_v_version_author_id_authors_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_jobs_v" ADD CONSTRAINT "_jobs_v_parent_id_jobs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jobs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_applications" ADD CONSTRAINT "career_applications_cv_id_media_id_fk" FOREIGN KEY ("cv_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_ctas" ADD CONSTRAINT "pages_blocks_hero_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_section" ADD CONSTRAINT "pages_blocks_cta_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_row_stats" ADD CONSTRAINT "pages_blocks_stats_row_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_row" ADD CONSTRAINT "pages_blocks_stats_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip_logos" ADD CONSTRAINT "pages_blocks_logo_strip_logos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip_logos" ADD CONSTRAINT "pages_blocks_logo_strip_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_logo_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip" ADD CONSTRAINT "pages_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials_block" ADD CONSTRAINT "pages_blocks_testimonials_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_studies_block" ADD CONSTRAINT "pages_blocks_case_studies_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items" ADD CONSTRAINT "pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_ctas" ADD CONSTRAINT "_pages_v_blocks_hero_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta_section" ADD CONSTRAINT "_pages_v_blocks_cta_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_row_stats" ADD CONSTRAINT "_pages_v_blocks_stats_row_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_row" ADD CONSTRAINT "_pages_v_blocks_stats_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip_logos" ADD CONSTRAINT "_pages_v_blocks_logo_strip_logos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip_logos" ADD CONSTRAINT "_pages_v_blocks_logo_strip_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_logo_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip" ADD CONSTRAINT "_pages_v_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_block" ADD CONSTRAINT "_pages_v_blocks_testimonials_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_studies_block" ADD CONSTRAINT "_pages_v_blocks_case_studies_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_items" ADD CONSTRAINT "_pages_v_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_author_photo_id_media_id_fk" FOREIGN KEY ("author_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_author_photo_id_media_id_fk" FOREIGN KEY ("version_author_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_parent_id_case_studies_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."case_studies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "resources" ADD CONSTRAINT "resources_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_resources_v" ADD CONSTRAINT "_resources_v_parent_id_resources_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."resources"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_resources_v" ADD CONSTRAINT "_resources_v_version_file_id_media_id_fk" FOREIGN KEY ("version_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_authors_fk" FOREIGN KEY ("authors_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_insights_fk" FOREIGN KEY ("insights_id") REFERENCES "public"."insights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jobs_fk" FOREIGN KEY ("jobs_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_career_applications_fk" FOREIGN KEY ("career_applications_id") REFERENCES "public"."career_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_solution_inquiries_fk" FOREIGN KEY ("solution_inquiries_id") REFERENCES "public"."solution_inquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_newsletter_subscriptions_fk" FOREIGN KEY ("newsletter_subscriptions_id") REFERENCES "public"."newsletter_subscriptions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_resources_fk" FOREIGN KEY ("resources_id") REFERENCES "public"."resources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_analytics_events_fk" FOREIGN KEY ("analytics_events_id") REFERENCES "public"."analytics_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_header_nav_links" ADD CONSTRAINT "site_settings_header_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_nav_links" ADD CONSTRAINT "site_settings_footer_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_background_video_id_media_id_fk" FOREIGN KEY ("hero_background_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_seo_defaults_og_image_id_media_id_fk" FOREIGN KEY ("seo_defaults_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_header_nav_links" ADD CONSTRAINT "_site_settings_v_version_header_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_footer_nav_links" ADD CONSTRAINT "_site_settings_v_version_footer_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_hero_background_video_id_media_id_fk" FOREIGN KEY ("version_hero_background_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_seo_defaults_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_defaults_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_trusted_by_logos" ADD CONSTRAINT "home_page_trusted_by_logos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_trusted_by_logos" ADD CONSTRAINT "home_page_trusted_by_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_problems_items" ADD CONSTRAINT "home_page_problems_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_services_cards" ADD CONSTRAINT "home_page_services_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_process_steps" ADD CONSTRAINT "home_page_process_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_trust_cards" ADD CONSTRAINT "home_page_trust_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_impact_stats" ADD CONSTRAINT "home_page_impact_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_video_id_media_id_fk" FOREIGN KEY ("hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_trusted_by_logos" ADD CONSTRAINT "_home_page_v_version_trusted_by_logos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_trusted_by_logos" ADD CONSTRAINT "_home_page_v_version_trusted_by_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_problems_items" ADD CONSTRAINT "_home_page_v_version_problems_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_services_cards" ADD CONSTRAINT "_home_page_v_version_services_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_process_steps" ADD CONSTRAINT "_home_page_v_version_process_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_trust_cards" ADD CONSTRAINT "_home_page_v_version_trust_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_impact_stats" ADD CONSTRAINT "_home_page_v_version_impact_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v" ADD CONSTRAINT "_home_page_v_version_hero_video_id_media_id_fk" FOREIGN KEY ("version_hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_page_orbital_pills" ADD CONSTRAINT "career_page_orbital_pills_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_page_trait_cards" ADD CONSTRAINT "career_page_trait_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_page_trait_cards" ADD CONSTRAINT "career_page_trait_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_page_audience_cards" ADD CONSTRAINT "career_page_audience_cards_icon_id_media_id_fk" FOREIGN KEY ("icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_page_audience_cards" ADD CONSTRAINT "career_page_audience_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_page_value_items" ADD CONSTRAINT "career_page_value_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_page_value_items" ADD CONSTRAINT "career_page_value_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_page_benefits" ADD CONSTRAINT "career_page_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_page_way_items" ADD CONSTRAINT "career_page_way_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."career_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "career_page" ADD CONSTRAINT "career_page_values_image_id_media_id_fk" FOREIGN KEY ("values_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_page" ADD CONSTRAINT "career_page_ways_photo_id_media_id_fk" FOREIGN KEY ("ways_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_orbital_pills" ADD CONSTRAINT "_career_page_v_version_orbital_pills_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_career_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_trait_cards" ADD CONSTRAINT "_career_page_v_version_trait_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_trait_cards" ADD CONSTRAINT "_career_page_v_version_trait_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_career_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_audience_cards" ADD CONSTRAINT "_career_page_v_version_audience_cards_icon_id_media_id_fk" FOREIGN KEY ("icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_audience_cards" ADD CONSTRAINT "_career_page_v_version_audience_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_career_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_value_items" ADD CONSTRAINT "_career_page_v_version_value_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_value_items" ADD CONSTRAINT "_career_page_v_version_value_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_career_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_benefits" ADD CONSTRAINT "_career_page_v_version_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_career_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_career_page_v_version_way_items" ADD CONSTRAINT "_career_page_v_version_way_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_career_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_career_page_v" ADD CONSTRAINT "_career_page_v_version_values_image_id_media_id_fk" FOREIGN KEY ("version_values_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_career_page_v" ADD CONSTRAINT "_career_page_v_version_ways_photo_id_media_id_fk" FOREIGN KEY ("version_ways_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "privacy_policy_sections" ADD CONSTRAINT "privacy_policy_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."privacy_policy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_privacy_policy_v_version_sections" ADD CONSTRAINT "_privacy_policy_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_privacy_policy_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE INDEX "authors_avatar_idx" ON "authors" USING btree ("avatar_id");
  CREATE INDEX "authors_updated_at_idx" ON "authors" USING btree ("updated_at");
  CREATE INDEX "authors_created_at_idx" ON "authors" USING btree ("created_at");
  CREATE INDEX "insights_tags_order_idx" ON "insights_tags" USING btree ("_order");
  CREATE INDEX "insights_tags_parent_id_idx" ON "insights_tags" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_heading_order_idx" ON "insights_blocks_heading" USING btree ("_order");
  CREATE INDEX "insights_blocks_heading_parent_id_idx" ON "insights_blocks_heading" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_heading_path_idx" ON "insights_blocks_heading" USING btree ("_path");
  CREATE INDEX "insights_blocks_paragraph_order_idx" ON "insights_blocks_paragraph" USING btree ("_order");
  CREATE INDEX "insights_blocks_paragraph_parent_id_idx" ON "insights_blocks_paragraph" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_paragraph_path_idx" ON "insights_blocks_paragraph" USING btree ("_path");
  CREATE INDEX "insights_blocks_quote_order_idx" ON "insights_blocks_quote" USING btree ("_order");
  CREATE INDEX "insights_blocks_quote_parent_id_idx" ON "insights_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_quote_path_idx" ON "insights_blocks_quote" USING btree ("_path");
  CREATE INDEX "insights_blocks_list_items_order_idx" ON "insights_blocks_list_items" USING btree ("_order");
  CREATE INDEX "insights_blocks_list_items_parent_id_idx" ON "insights_blocks_list_items" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_list_order_idx" ON "insights_blocks_list" USING btree ("_order");
  CREATE INDEX "insights_blocks_list_parent_id_idx" ON "insights_blocks_list" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_list_path_idx" ON "insights_blocks_list" USING btree ("_path");
  CREATE INDEX "insights_blocks_image_order_idx" ON "insights_blocks_image" USING btree ("_order");
  CREATE INDEX "insights_blocks_image_parent_id_idx" ON "insights_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "insights_blocks_image_path_idx" ON "insights_blocks_image" USING btree ("_path");
  CREATE INDEX "insights_blocks_image_image_idx" ON "insights_blocks_image" USING btree ("image_id");
  CREATE UNIQUE INDEX "insights_slug_idx" ON "insights" USING btree ("slug");
  CREATE INDEX "insights_cover_image_idx" ON "insights" USING btree ("cover_image_id");
  CREATE INDEX "insights_author_idx" ON "insights" USING btree ("author_id");
  CREATE INDEX "insights_featured_on_insights_idx" ON "insights" USING btree ("featured_on_insights");
  CREATE INDEX "insights_updated_at_idx" ON "insights" USING btree ("updated_at");
  CREATE INDEX "insights_created_at_idx" ON "insights" USING btree ("created_at");
  CREATE INDEX "insights__status_idx" ON "insights" USING btree ("_status");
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
  CREATE INDEX "_insights_v_version_version_author_idx" ON "_insights_v" USING btree ("version_author_id");
  CREATE INDEX "_insights_v_version_version_featured_on_insights_idx" ON "_insights_v" USING btree ("version_featured_on_insights");
  CREATE INDEX "_insights_v_version_version_updated_at_idx" ON "_insights_v" USING btree ("version_updated_at");
  CREATE INDEX "_insights_v_version_version_created_at_idx" ON "_insights_v" USING btree ("version_created_at");
  CREATE INDEX "_insights_v_version_version__status_idx" ON "_insights_v" USING btree ("version__status");
  CREATE INDEX "_insights_v_created_at_idx" ON "_insights_v" USING btree ("created_at");
  CREATE INDEX "_insights_v_updated_at_idx" ON "_insights_v" USING btree ("updated_at");
  CREATE INDEX "_insights_v_latest_idx" ON "_insights_v" USING btree ("latest");
  CREATE INDEX "_insights_v_autosave_idx" ON "_insights_v" USING btree ("autosave");
  CREATE INDEX "jobs__order_idx" ON "jobs" USING btree ("_order");
  CREATE INDEX "jobs_updated_at_idx" ON "jobs" USING btree ("updated_at");
  CREATE INDEX "jobs_created_at_idx" ON "jobs" USING btree ("created_at");
  CREATE INDEX "jobs__status_idx" ON "jobs" USING btree ("_status");
  CREATE INDEX "_jobs_v_parent_idx" ON "_jobs_v" USING btree ("parent_id");
  CREATE INDEX "_jobs_v_version_version__order_idx" ON "_jobs_v" USING btree ("version__order");
  CREATE INDEX "_jobs_v_version_version_updated_at_idx" ON "_jobs_v" USING btree ("version_updated_at");
  CREATE INDEX "_jobs_v_version_version_created_at_idx" ON "_jobs_v" USING btree ("version_created_at");
  CREATE INDEX "_jobs_v_version_version__status_idx" ON "_jobs_v" USING btree ("version__status");
  CREATE INDEX "_jobs_v_created_at_idx" ON "_jobs_v" USING btree ("created_at");
  CREATE INDEX "_jobs_v_updated_at_idx" ON "_jobs_v" USING btree ("updated_at");
  CREATE INDEX "_jobs_v_latest_idx" ON "_jobs_v" USING btree ("latest");
  CREATE INDEX "form_submissions_updated_at_idx" ON "form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "form_submissions" USING btree ("created_at");
  CREATE INDEX "career_applications_cv_idx" ON "career_applications" USING btree ("cv_id");
  CREATE INDEX "career_applications_updated_at_idx" ON "career_applications" USING btree ("updated_at");
  CREATE INDEX "career_applications_created_at_idx" ON "career_applications" USING btree ("created_at");
  CREATE INDEX "pages_blocks_hero_ctas_order_idx" ON "pages_blocks_hero_ctas" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_ctas_parent_id_idx" ON "pages_blocks_hero_ctas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_section_order_idx" ON "pages_blocks_cta_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_section_parent_id_idx" ON "pages_blocks_cta_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_section_path_idx" ON "pages_blocks_cta_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_stats_row_stats_order_idx" ON "pages_blocks_stats_row_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_row_stats_parent_id_idx" ON "pages_blocks_stats_row_stats" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_row_order_idx" ON "pages_blocks_stats_row" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_row_parent_id_idx" ON "pages_blocks_stats_row" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_row_path_idx" ON "pages_blocks_stats_row" USING btree ("_path");
  CREATE INDEX "pages_blocks_logo_strip_logos_order_idx" ON "pages_blocks_logo_strip_logos" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_strip_logos_parent_id_idx" ON "pages_blocks_logo_strip_logos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_logos_image_idx" ON "pages_blocks_logo_strip_logos" USING btree ("image_id");
  CREATE INDEX "pages_blocks_logo_strip_order_idx" ON "pages_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_strip_parent_id_idx" ON "pages_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_path_idx" ON "pages_blocks_logo_strip" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonials_block_order_idx" ON "pages_blocks_testimonials_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_block_parent_id_idx" ON "pages_blocks_testimonials_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_block_path_idx" ON "pages_blocks_testimonials_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_case_studies_block_order_idx" ON "pages_blocks_case_studies_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_studies_block_parent_id_idx" ON "pages_blocks_case_studies_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_studies_block_path_idx" ON "pages_blocks_case_studies_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_faq_items_order_idx" ON "pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_items_parent_id_idx" ON "pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "_pages_v_blocks_hero_ctas_order_idx" ON "_pages_v_blocks_hero_ctas" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_ctas_parent_id_idx" ON "_pages_v_blocks_hero_ctas" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cta_section_order_idx" ON "_pages_v_blocks_cta_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_section_parent_id_idx" ON "_pages_v_blocks_cta_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_section_path_idx" ON "_pages_v_blocks_cta_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_stats_row_stats_order_idx" ON "_pages_v_blocks_stats_row_stats" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_row_stats_parent_id_idx" ON "_pages_v_blocks_stats_row_stats" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_order_idx" ON "_pages_v_blocks_stats_row" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_row_parent_id_idx" ON "_pages_v_blocks_stats_row" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_path_idx" ON "_pages_v_blocks_stats_row" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_logo_strip_logos_order_idx" ON "_pages_v_blocks_logo_strip_logos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_strip_logos_parent_id_idx" ON "_pages_v_blocks_logo_strip_logos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_logos_image_idx" ON "_pages_v_blocks_logo_strip_logos" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_order_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_strip_parent_id_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_path_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonials_block_order_idx" ON "_pages_v_blocks_testimonials_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_block_parent_id_idx" ON "_pages_v_blocks_testimonials_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_block_path_idx" ON "_pages_v_blocks_testimonials_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_case_studies_block_order_idx" ON "_pages_v_blocks_case_studies_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_case_studies_block_parent_id_idx" ON "_pages_v_blocks_case_studies_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_studies_block_path_idx" ON "_pages_v_blocks_case_studies_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_faq_items_order_idx" ON "_pages_v_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_items_parent_id_idx" ON "_pages_v_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_order_idx" ON "_pages_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_parent_id_idx" ON "_pages_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_path_idx" ON "_pages_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE INDEX "solution_inquiries_updated_at_idx" ON "solution_inquiries" USING btree ("updated_at");
  CREATE INDEX "solution_inquiries_created_at_idx" ON "solution_inquiries" USING btree ("created_at");
  CREATE INDEX "testimonials__order_idx" ON "testimonials" USING btree ("_order");
  CREATE INDEX "testimonials_author_photo_idx" ON "testimonials" USING btree ("author_photo_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version__order_idx" ON "_testimonials_v" USING btree ("version__order");
  CREATE INDEX "_testimonials_v_version_version_author_photo_idx" ON "_testimonials_v" USING btree ("version_author_photo_id");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  CREATE INDEX "case_studies__order_idx" ON "case_studies" USING btree ("_order");
  CREATE INDEX "case_studies_image_idx" ON "case_studies" USING btree ("image_id");
  CREATE INDEX "case_studies_updated_at_idx" ON "case_studies" USING btree ("updated_at");
  CREATE INDEX "case_studies_created_at_idx" ON "case_studies" USING btree ("created_at");
  CREATE INDEX "case_studies__status_idx" ON "case_studies" USING btree ("_status");
  CREATE INDEX "_case_studies_v_parent_idx" ON "_case_studies_v" USING btree ("parent_id");
  CREATE INDEX "_case_studies_v_version_version__order_idx" ON "_case_studies_v" USING btree ("version__order");
  CREATE INDEX "_case_studies_v_version_version_image_idx" ON "_case_studies_v" USING btree ("version_image_id");
  CREATE INDEX "_case_studies_v_version_version_updated_at_idx" ON "_case_studies_v" USING btree ("version_updated_at");
  CREATE INDEX "_case_studies_v_version_version_created_at_idx" ON "_case_studies_v" USING btree ("version_created_at");
  CREATE INDEX "_case_studies_v_version_version__status_idx" ON "_case_studies_v" USING btree ("version__status");
  CREATE INDEX "_case_studies_v_created_at_idx" ON "_case_studies_v" USING btree ("created_at");
  CREATE INDEX "_case_studies_v_updated_at_idx" ON "_case_studies_v" USING btree ("updated_at");
  CREATE INDEX "_case_studies_v_latest_idx" ON "_case_studies_v" USING btree ("latest");
  CREATE INDEX "newsletter_subscriptions_email_idx" ON "newsletter_subscriptions" USING btree ("email");
  CREATE INDEX "newsletter_subscriptions_updated_at_idx" ON "newsletter_subscriptions" USING btree ("updated_at");
  CREATE INDEX "newsletter_subscriptions_created_at_idx" ON "newsletter_subscriptions" USING btree ("created_at");
  CREATE INDEX "resources__order_idx" ON "resources" USING btree ("_order");
  CREATE UNIQUE INDEX "resources_slug_idx" ON "resources" USING btree ("slug");
  CREATE INDEX "resources_file_idx" ON "resources" USING btree ("file_id");
  CREATE INDEX "resources_updated_at_idx" ON "resources" USING btree ("updated_at");
  CREATE INDEX "resources_created_at_idx" ON "resources" USING btree ("created_at");
  CREATE INDEX "resources__status_idx" ON "resources" USING btree ("_status");
  CREATE INDEX "_resources_v_parent_idx" ON "_resources_v" USING btree ("parent_id");
  CREATE INDEX "_resources_v_version_version__order_idx" ON "_resources_v" USING btree ("version__order");
  CREATE INDEX "_resources_v_version_version_slug_idx" ON "_resources_v" USING btree ("version_slug");
  CREATE INDEX "_resources_v_version_version_file_idx" ON "_resources_v" USING btree ("version_file_id");
  CREATE INDEX "_resources_v_version_version_updated_at_idx" ON "_resources_v" USING btree ("version_updated_at");
  CREATE INDEX "_resources_v_version_version_created_at_idx" ON "_resources_v" USING btree ("version_created_at");
  CREATE INDEX "_resources_v_version_version__status_idx" ON "_resources_v" USING btree ("version__status");
  CREATE INDEX "_resources_v_created_at_idx" ON "_resources_v" USING btree ("created_at");
  CREATE INDEX "_resources_v_updated_at_idx" ON "_resources_v" USING btree ("updated_at");
  CREATE INDEX "_resources_v_latest_idx" ON "_resources_v" USING btree ("latest");
  CREATE INDEX "analytics_events_path_idx" ON "analytics_events" USING btree ("path");
  CREATE INDEX "analytics_events_visitor_hash_idx" ON "analytics_events" USING btree ("visitor_hash");
  CREATE INDEX "analytics_events_updated_at_idx" ON "analytics_events" USING btree ("updated_at");
  CREATE INDEX "analytics_events_created_at_idx" ON "analytics_events" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_authors_id_idx" ON "payload_locked_documents_rels" USING btree ("authors_id");
  CREATE INDEX "payload_locked_documents_rels_insights_id_idx" ON "payload_locked_documents_rels" USING btree ("insights_id");
  CREATE INDEX "payload_locked_documents_rels_jobs_id_idx" ON "payload_locked_documents_rels" USING btree ("jobs_id");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("form_submissions_id");
  CREATE INDEX "payload_locked_documents_rels_career_applications_id_idx" ON "payload_locked_documents_rels" USING btree ("career_applications_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_solution_inquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("solution_inquiries_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_case_studies_id_idx" ON "payload_locked_documents_rels" USING btree ("case_studies_id");
  CREATE INDEX "payload_locked_documents_rels_newsletter_subscriptions_i_idx" ON "payload_locked_documents_rels" USING btree ("newsletter_subscriptions_id");
  CREATE INDEX "payload_locked_documents_rels_resources_id_idx" ON "payload_locked_documents_rels" USING btree ("resources_id");
  CREATE INDEX "payload_locked_documents_rels_analytics_events_id_idx" ON "payload_locked_documents_rels" USING btree ("analytics_events_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_header_nav_links_order_idx" ON "site_settings_header_nav_links" USING btree ("_order");
  CREATE INDEX "site_settings_header_nav_links_parent_id_idx" ON "site_settings_header_nav_links" USING btree ("_parent_id");
  CREATE INDEX "site_settings_footer_nav_links_order_idx" ON "site_settings_footer_nav_links" USING btree ("_order");
  CREATE INDEX "site_settings_footer_nav_links_parent_id_idx" ON "site_settings_footer_nav_links" USING btree ("_parent_id");
  CREATE INDEX "site_settings_hero_background_video_idx" ON "site_settings" USING btree ("hero_background_video_id");
  CREATE INDEX "site_settings_seo_defaults_seo_defaults_og_image_idx" ON "site_settings" USING btree ("seo_defaults_og_image_id");
  CREATE INDEX "_site_settings_v_version_header_nav_links_order_idx" ON "_site_settings_v_version_header_nav_links" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_header_nav_links_parent_id_idx" ON "_site_settings_v_version_header_nav_links" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_footer_nav_links_order_idx" ON "_site_settings_v_version_footer_nav_links" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_footer_nav_links_parent_id_idx" ON "_site_settings_v_version_footer_nav_links" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_version_hero_background_video_idx" ON "_site_settings_v" USING btree ("version_hero_background_video_id");
  CREATE INDEX "_site_settings_v_version_seo_defaults_version_seo_defaul_idx" ON "_site_settings_v" USING btree ("version_seo_defaults_og_image_id");
  CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX "home_page_trusted_by_logos_order_idx" ON "home_page_trusted_by_logos" USING btree ("_order");
  CREATE INDEX "home_page_trusted_by_logos_parent_id_idx" ON "home_page_trusted_by_logos" USING btree ("_parent_id");
  CREATE INDEX "home_page_trusted_by_logos_image_idx" ON "home_page_trusted_by_logos" USING btree ("image_id");
  CREATE INDEX "home_page_problems_items_order_idx" ON "home_page_problems_items" USING btree ("_order");
  CREATE INDEX "home_page_problems_items_parent_id_idx" ON "home_page_problems_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_services_cards_order_idx" ON "home_page_services_cards" USING btree ("_order");
  CREATE INDEX "home_page_services_cards_parent_id_idx" ON "home_page_services_cards" USING btree ("_parent_id");
  CREATE INDEX "home_page_process_steps_order_idx" ON "home_page_process_steps" USING btree ("_order");
  CREATE INDEX "home_page_process_steps_parent_id_idx" ON "home_page_process_steps" USING btree ("_parent_id");
  CREATE INDEX "home_page_trust_cards_order_idx" ON "home_page_trust_cards" USING btree ("_order");
  CREATE INDEX "home_page_trust_cards_parent_id_idx" ON "home_page_trust_cards" USING btree ("_parent_id");
  CREATE INDEX "home_page_impact_stats_order_idx" ON "home_page_impact_stats" USING btree ("_order");
  CREATE INDEX "home_page_impact_stats_parent_id_idx" ON "home_page_impact_stats" USING btree ("_parent_id");
  CREATE INDEX "home_page_hero_hero_video_idx" ON "home_page" USING btree ("hero_video_id");
  CREATE INDEX "home_page__status_idx" ON "home_page" USING btree ("_status");
  CREATE INDEX "_home_page_v_version_trusted_by_logos_order_idx" ON "_home_page_v_version_trusted_by_logos" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_trusted_by_logos_parent_id_idx" ON "_home_page_v_version_trusted_by_logos" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_trusted_by_logos_image_idx" ON "_home_page_v_version_trusted_by_logos" USING btree ("image_id");
  CREATE INDEX "_home_page_v_version_problems_items_order_idx" ON "_home_page_v_version_problems_items" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_problems_items_parent_id_idx" ON "_home_page_v_version_problems_items" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_services_cards_order_idx" ON "_home_page_v_version_services_cards" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_services_cards_parent_id_idx" ON "_home_page_v_version_services_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_process_steps_order_idx" ON "_home_page_v_version_process_steps" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_process_steps_parent_id_idx" ON "_home_page_v_version_process_steps" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_trust_cards_order_idx" ON "_home_page_v_version_trust_cards" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_trust_cards_parent_id_idx" ON "_home_page_v_version_trust_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_impact_stats_order_idx" ON "_home_page_v_version_impact_stats" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_impact_stats_parent_id_idx" ON "_home_page_v_version_impact_stats" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_hero_version_hero_video_idx" ON "_home_page_v" USING btree ("version_hero_video_id");
  CREATE INDEX "_home_page_v_version_version__status_idx" ON "_home_page_v" USING btree ("version__status");
  CREATE INDEX "_home_page_v_created_at_idx" ON "_home_page_v" USING btree ("created_at");
  CREATE INDEX "_home_page_v_updated_at_idx" ON "_home_page_v" USING btree ("updated_at");
  CREATE INDEX "_home_page_v_latest_idx" ON "_home_page_v" USING btree ("latest");
  CREATE INDEX "_home_page_v_autosave_idx" ON "_home_page_v" USING btree ("autosave");
  CREATE INDEX "career_page_orbital_pills_order_idx" ON "career_page_orbital_pills" USING btree ("_order");
  CREATE INDEX "career_page_orbital_pills_parent_id_idx" ON "career_page_orbital_pills" USING btree ("_parent_id");
  CREATE INDEX "career_page_trait_cards_order_idx" ON "career_page_trait_cards" USING btree ("_order");
  CREATE INDEX "career_page_trait_cards_parent_id_idx" ON "career_page_trait_cards" USING btree ("_parent_id");
  CREATE INDEX "career_page_trait_cards_image_idx" ON "career_page_trait_cards" USING btree ("image_id");
  CREATE INDEX "career_page_audience_cards_order_idx" ON "career_page_audience_cards" USING btree ("_order");
  CREATE INDEX "career_page_audience_cards_parent_id_idx" ON "career_page_audience_cards" USING btree ("_parent_id");
  CREATE INDEX "career_page_audience_cards_icon_idx" ON "career_page_audience_cards" USING btree ("icon_id");
  CREATE INDEX "career_page_value_items_order_idx" ON "career_page_value_items" USING btree ("_order");
  CREATE INDEX "career_page_value_items_parent_id_idx" ON "career_page_value_items" USING btree ("_parent_id");
  CREATE INDEX "career_page_value_items_image_idx" ON "career_page_value_items" USING btree ("image_id");
  CREATE INDEX "career_page_benefits_order_idx" ON "career_page_benefits" USING btree ("_order");
  CREATE INDEX "career_page_benefits_parent_id_idx" ON "career_page_benefits" USING btree ("_parent_id");
  CREATE INDEX "career_page_way_items_order_idx" ON "career_page_way_items" USING btree ("_order");
  CREATE INDEX "career_page_way_items_parent_id_idx" ON "career_page_way_items" USING btree ("_parent_id");
  CREATE INDEX "career_page_values_image_idx" ON "career_page" USING btree ("values_image_id");
  CREATE INDEX "career_page_ways_photo_idx" ON "career_page" USING btree ("ways_photo_id");
  CREATE INDEX "career_page__status_idx" ON "career_page" USING btree ("_status");
  CREATE INDEX "_career_page_v_version_orbital_pills_order_idx" ON "_career_page_v_version_orbital_pills" USING btree ("_order");
  CREATE INDEX "_career_page_v_version_orbital_pills_parent_id_idx" ON "_career_page_v_version_orbital_pills" USING btree ("_parent_id");
  CREATE INDEX "_career_page_v_version_trait_cards_order_idx" ON "_career_page_v_version_trait_cards" USING btree ("_order");
  CREATE INDEX "_career_page_v_version_trait_cards_parent_id_idx" ON "_career_page_v_version_trait_cards" USING btree ("_parent_id");
  CREATE INDEX "_career_page_v_version_trait_cards_image_idx" ON "_career_page_v_version_trait_cards" USING btree ("image_id");
  CREATE INDEX "_career_page_v_version_audience_cards_order_idx" ON "_career_page_v_version_audience_cards" USING btree ("_order");
  CREATE INDEX "_career_page_v_version_audience_cards_parent_id_idx" ON "_career_page_v_version_audience_cards" USING btree ("_parent_id");
  CREATE INDEX "_career_page_v_version_audience_cards_icon_idx" ON "_career_page_v_version_audience_cards" USING btree ("icon_id");
  CREATE INDEX "_career_page_v_version_value_items_order_idx" ON "_career_page_v_version_value_items" USING btree ("_order");
  CREATE INDEX "_career_page_v_version_value_items_parent_id_idx" ON "_career_page_v_version_value_items" USING btree ("_parent_id");
  CREATE INDEX "_career_page_v_version_value_items_image_idx" ON "_career_page_v_version_value_items" USING btree ("image_id");
  CREATE INDEX "_career_page_v_version_benefits_order_idx" ON "_career_page_v_version_benefits" USING btree ("_order");
  CREATE INDEX "_career_page_v_version_benefits_parent_id_idx" ON "_career_page_v_version_benefits" USING btree ("_parent_id");
  CREATE INDEX "_career_page_v_version_way_items_order_idx" ON "_career_page_v_version_way_items" USING btree ("_order");
  CREATE INDEX "_career_page_v_version_way_items_parent_id_idx" ON "_career_page_v_version_way_items" USING btree ("_parent_id");
  CREATE INDEX "_career_page_v_version_version_values_image_idx" ON "_career_page_v" USING btree ("version_values_image_id");
  CREATE INDEX "_career_page_v_version_version_ways_photo_idx" ON "_career_page_v" USING btree ("version_ways_photo_id");
  CREATE INDEX "_career_page_v_version_version__status_idx" ON "_career_page_v" USING btree ("version__status");
  CREATE INDEX "_career_page_v_created_at_idx" ON "_career_page_v" USING btree ("created_at");
  CREATE INDEX "_career_page_v_updated_at_idx" ON "_career_page_v" USING btree ("updated_at");
  CREATE INDEX "_career_page_v_latest_idx" ON "_career_page_v" USING btree ("latest");
  CREATE INDEX "_career_page_v_autosave_idx" ON "_career_page_v" USING btree ("autosave");
  CREATE INDEX "contact_page__status_idx" ON "contact_page" USING btree ("_status");
  CREATE INDEX "_contact_page_v_version_version__status_idx" ON "_contact_page_v" USING btree ("version__status");
  CREATE INDEX "_contact_page_v_created_at_idx" ON "_contact_page_v" USING btree ("created_at");
  CREATE INDEX "_contact_page_v_updated_at_idx" ON "_contact_page_v" USING btree ("updated_at");
  CREATE INDEX "_contact_page_v_latest_idx" ON "_contact_page_v" USING btree ("latest");
  CREATE INDEX "_contact_page_v_autosave_idx" ON "_contact_page_v" USING btree ("autosave");
  CREATE INDEX "insights_page__status_idx" ON "insights_page" USING btree ("_status");
  CREATE INDEX "_insights_page_v_version_version__status_idx" ON "_insights_page_v" USING btree ("version__status");
  CREATE INDEX "_insights_page_v_created_at_idx" ON "_insights_page_v" USING btree ("created_at");
  CREATE INDEX "_insights_page_v_updated_at_idx" ON "_insights_page_v" USING btree ("updated_at");
  CREATE INDEX "_insights_page_v_latest_idx" ON "_insights_page_v" USING btree ("latest");
  CREATE INDEX "_insights_page_v_autosave_idx" ON "_insights_page_v" USING btree ("autosave");
  CREATE INDEX "privacy_policy_sections_order_idx" ON "privacy_policy_sections" USING btree ("_order");
  CREATE INDEX "privacy_policy_sections_parent_id_idx" ON "privacy_policy_sections" USING btree ("_parent_id");
  CREATE INDEX "privacy_policy__status_idx" ON "privacy_policy" USING btree ("_status");
  CREATE INDEX "_privacy_policy_v_version_sections_order_idx" ON "_privacy_policy_v_version_sections" USING btree ("_order");
  CREATE INDEX "_privacy_policy_v_version_sections_parent_id_idx" ON "_privacy_policy_v_version_sections" USING btree ("_parent_id");
  CREATE INDEX "_privacy_policy_v_version_version__status_idx" ON "_privacy_policy_v" USING btree ("version__status");
  CREATE INDEX "_privacy_policy_v_created_at_idx" ON "_privacy_policy_v" USING btree ("created_at");
  CREATE INDEX "_privacy_policy_v_updated_at_idx" ON "_privacy_policy_v" USING btree ("updated_at");
  CREATE INDEX "_privacy_policy_v_latest_idx" ON "_privacy_policy_v" USING btree ("latest");
  CREATE INDEX "_privacy_policy_v_autosave_idx" ON "_privacy_policy_v" USING btree ("autosave");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "authors" CASCADE;
  DROP TABLE "insights_tags" CASCADE;
  DROP TABLE "insights_blocks_heading" CASCADE;
  DROP TABLE "insights_blocks_paragraph" CASCADE;
  DROP TABLE "insights_blocks_quote" CASCADE;
  DROP TABLE "insights_blocks_list_items" CASCADE;
  DROP TABLE "insights_blocks_list" CASCADE;
  DROP TABLE "insights_blocks_image" CASCADE;
  DROP TABLE "insights" CASCADE;
  DROP TABLE "_insights_v_version_tags" CASCADE;
  DROP TABLE "_insights_v_blocks_heading" CASCADE;
  DROP TABLE "_insights_v_blocks_paragraph" CASCADE;
  DROP TABLE "_insights_v_blocks_quote" CASCADE;
  DROP TABLE "_insights_v_blocks_list_items" CASCADE;
  DROP TABLE "_insights_v_blocks_list" CASCADE;
  DROP TABLE "_insights_v_blocks_image" CASCADE;
  DROP TABLE "_insights_v" CASCADE;
  DROP TABLE "jobs" CASCADE;
  DROP TABLE "_jobs_v" CASCADE;
  DROP TABLE "form_submissions" CASCADE;
  DROP TABLE "career_applications" CASCADE;
  DROP TABLE "pages_blocks_hero_ctas" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_cta_section" CASCADE;
  DROP TABLE "pages_blocks_stats_row_stats" CASCADE;
  DROP TABLE "pages_blocks_stats_row" CASCADE;
  DROP TABLE "pages_blocks_logo_strip_logos" CASCADE;
  DROP TABLE "pages_blocks_logo_strip" CASCADE;
  DROP TABLE "pages_blocks_testimonials_block" CASCADE;
  DROP TABLE "pages_blocks_case_studies_block" CASCADE;
  DROP TABLE "pages_blocks_faq_items" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_ctas" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_cta_section" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_row_stats" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_row" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_strip_logos" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_strip" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials_block" CASCADE;
  DROP TABLE "_pages_v_blocks_case_studies_block" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_items" CASCADE;
  DROP TABLE "_pages_v_blocks_faq" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "solution_inquiries" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  DROP TABLE "case_studies" CASCADE;
  DROP TABLE "_case_studies_v" CASCADE;
  DROP TABLE "newsletter_subscriptions" CASCADE;
  DROP TABLE "resources" CASCADE;
  DROP TABLE "_resources_v" CASCADE;
  DROP TABLE "analytics_events" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_header_nav_links" CASCADE;
  DROP TABLE "site_settings_footer_nav_links" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "_site_settings_v_version_header_nav_links" CASCADE;
  DROP TABLE "_site_settings_v_version_footer_nav_links" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TABLE "home_page_trusted_by_logos" CASCADE;
  DROP TABLE "home_page_problems_items" CASCADE;
  DROP TABLE "home_page_services_cards" CASCADE;
  DROP TABLE "home_page_process_steps" CASCADE;
  DROP TABLE "home_page_trust_cards" CASCADE;
  DROP TABLE "home_page_impact_stats" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "_home_page_v_version_trusted_by_logos" CASCADE;
  DROP TABLE "_home_page_v_version_problems_items" CASCADE;
  DROP TABLE "_home_page_v_version_services_cards" CASCADE;
  DROP TABLE "_home_page_v_version_process_steps" CASCADE;
  DROP TABLE "_home_page_v_version_trust_cards" CASCADE;
  DROP TABLE "_home_page_v_version_impact_stats" CASCADE;
  DROP TABLE "_home_page_v" CASCADE;
  DROP TABLE "career_page_orbital_pills" CASCADE;
  DROP TABLE "career_page_trait_cards" CASCADE;
  DROP TABLE "career_page_audience_cards" CASCADE;
  DROP TABLE "career_page_value_items" CASCADE;
  DROP TABLE "career_page_benefits" CASCADE;
  DROP TABLE "career_page_way_items" CASCADE;
  DROP TABLE "career_page" CASCADE;
  DROP TABLE "_career_page_v_version_orbital_pills" CASCADE;
  DROP TABLE "_career_page_v_version_trait_cards" CASCADE;
  DROP TABLE "_career_page_v_version_audience_cards" CASCADE;
  DROP TABLE "_career_page_v_version_value_items" CASCADE;
  DROP TABLE "_career_page_v_version_benefits" CASCADE;
  DROP TABLE "_career_page_v_version_way_items" CASCADE;
  DROP TABLE "_career_page_v" CASCADE;
  DROP TABLE "contact_page" CASCADE;
  DROP TABLE "_contact_page_v" CASCADE;
  DROP TABLE "insights_page" CASCADE;
  DROP TABLE "_insights_page_v" CASCADE;
  DROP TABLE "privacy_policy_sections" CASCADE;
  DROP TABLE "privacy_policy" CASCADE;
  DROP TABLE "_privacy_policy_v_version_sections" CASCADE;
  DROP TABLE "_privacy_policy_v" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_insights_blocks_heading_level";
  DROP TYPE "public"."enum_insights_blocks_list_style";
  DROP TYPE "public"."enum_insights_category";
  DROP TYPE "public"."enum_insights_status";
  DROP TYPE "public"."enum__insights_v_blocks_heading_level";
  DROP TYPE "public"."enum__insights_v_blocks_list_style";
  DROP TYPE "public"."enum__insights_v_version_category";
  DROP TYPE "public"."enum__insights_v_version_status";
  DROP TYPE "public"."enum_jobs_status";
  DROP TYPE "public"."enum__jobs_v_version_status";
  DROP TYPE "public"."enum_form_submissions_status";
  DROP TYPE "public"."enum_career_applications_scan_status";
  DROP TYPE "public"."enum_career_applications_status";
  DROP TYPE "public"."enum_pages_blocks_hero_ctas_variant";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_hero_ctas_variant";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_solution_inquiries_status";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_status";
  DROP TYPE "public"."enum_case_studies_status";
  DROP TYPE "public"."enum__case_studies_v_version_status";
  DROP TYPE "public"."enum_newsletter_subscriptions_status";
  DROP TYPE "public"."enum_resources_status";
  DROP TYPE "public"."enum__resources_v_version_status";
  DROP TYPE "public"."enum_home_page_problems_items_illustration";
  DROP TYPE "public"."enum_home_page_services_cards_mini";
  DROP TYPE "public"."enum_home_page_services_cards_width";
  DROP TYPE "public"."enum_home_page_trust_cards_icon";
  DROP TYPE "public"."enum_home_page_status";
  DROP TYPE "public"."enum__home_page_v_version_problems_items_illustration";
  DROP TYPE "public"."enum__home_page_v_version_services_cards_mini";
  DROP TYPE "public"."enum__home_page_v_version_services_cards_width";
  DROP TYPE "public"."enum__home_page_v_version_trust_cards_icon";
  DROP TYPE "public"."enum__home_page_v_version_status";
  DROP TYPE "public"."enum_career_page_status";
  DROP TYPE "public"."enum__career_page_v_version_status";
  DROP TYPE "public"."enum_contact_page_status";
  DROP TYPE "public"."enum__contact_page_v_version_status";
  DROP TYPE "public"."enum_insights_page_status";
  DROP TYPE "public"."enum__insights_page_v_version_status";
  DROP TYPE "public"."enum_privacy_policy_status";
  DROP TYPE "public"."enum__privacy_policy_v_version_status";`)
}
