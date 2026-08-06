import type { MigrateUpArgs, MigrateDownArgs } from "@payloadcms/db-postgres";
import { sql } from "@payloadcms/db-postgres";

/**
 * Reconciles the schema with the Payload config.
 *
 * The checked-in migrations had drifted from the collections/globals: 39
 * tables, 66 columns and 11 enums the app queries were never
 * created. Migrate passed while every page that reads them returned 500.
 *
 * Generated from a drizzle-push scratch schema (scripts/generate-drift-migration.ts)
 * and verified by scripts/schema-diff.ts. Additive and idempotent: safe on a
 * fresh database and on the existing production database alike.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
CREATE TYPE "public"."enum__career_page_v_blocks_hero_ctas_variant" AS ENUM('primary', 'secondary');
CREATE TYPE "public"."enum__career_page_v_blocks_image_text_image_side" AS ENUM('right', 'left');
CREATE TYPE "public"."enum__home_page_v_blocks_hero_ctas_variant" AS ENUM('primary', 'secondary');
CREATE TYPE "public"."enum__home_page_v_blocks_image_text_image_side" AS ENUM('right', 'left');
CREATE TYPE "public"."enum__insights_page_v_version_category_labels_value" AS ENUM('ai', 'cybersecurity', 'finance', 'healthcare', 'strategy', 'ecommerce', 'engineering');
CREATE TYPE "public"."enum__pages_v_blocks_image_text_image_side" AS ENUM('right', 'left');
CREATE TYPE "public"."enum_career_page_blocks_hero_ctas_variant" AS ENUM('primary', 'secondary');
CREATE TYPE "public"."enum_career_page_blocks_image_text_image_side" AS ENUM('right', 'left');
CREATE TYPE "public"."enum_home_page_blocks_hero_ctas_variant" AS ENUM('primary', 'secondary');
CREATE TYPE "public"."enum_home_page_blocks_image_text_image_side" AS ENUM('right', 'left');
CREATE TYPE "public"."enum_pages_blocks_image_text_image_side" AS ENUM('right', 'left');
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_case_studies_block (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    eyebrow character varying,
    heading character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_case_studies_block_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_case_studies_block_id_seq OWNED BY public._career_page_v_blocks_case_studies_block.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_cta_section (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    eyebrow character varying,
    heading character varying,
    button_label character varying,
    button_href character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_cta_section_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_cta_section_id_seq OWNED BY public._career_page_v_blocks_cta_section.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_faq (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_faq_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_faq_id_seq OWNED BY public._career_page_v_blocks_faq.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_faq_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    question character varying,
    answer character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_faq_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_faq_items_id_seq OWNED BY public._career_page_v_blocks_faq_items.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_hero (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    title character varying,
    subtitle character varying,
    _uuid character varying,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_hero_ctas (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    href character varying,
    variant public.enum__career_page_v_blocks_hero_ctas_variant DEFAULT 'primary'::public.enum__career_page_v_blocks_hero_ctas_variant,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_hero_ctas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_hero_ctas_id_seq OWNED BY public._career_page_v_blocks_hero_ctas.id;
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_hero_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_hero_id_seq OWNED BY public._career_page_v_blocks_hero.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_image_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    body character varying,
    image_id integer,
    image_side public.enum__career_page_v_blocks_image_text_image_side DEFAULT 'right'::public.enum__career_page_v_blocks_image_text_image_side,
    button_label character varying,
    button_href character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_image_text_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_image_text_id_seq OWNED BY public._career_page_v_blocks_image_text.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_logo_strip (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    eyebrow character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_logo_strip_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_logo_strip_id_seq OWNED BY public._career_page_v_blocks_logo_strip.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_logo_strip_logos (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    image_id integer,
    name character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_logo_strip_logos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_logo_strip_logos_id_seq OWNED BY public._career_page_v_blocks_logo_strip_logos.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_rich_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    content jsonb,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_rich_text_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_rich_text_id_seq OWNED BY public._career_page_v_blocks_rich_text.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_stats_row (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_stats_row_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_stats_row_id_seq OWNED BY public._career_page_v_blocks_stats_row.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_stats_row_stats (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    value character varying,
    caption_line1 character varying,
    caption_line2 character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_stats_row_stats_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_stats_row_stats_id_seq OWNED BY public._career_page_v_blocks_stats_row_stats.id;
CREATE TABLE IF NOT EXISTS public._career_page_v_blocks_testimonials_block (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._career_page_v_blocks_testimonials_block_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._career_page_v_blocks_testimonials_block_id_seq OWNED BY public._career_page_v_blocks_testimonials_block.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_case_studies_block (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    eyebrow character varying,
    heading character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_case_studies_block_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_case_studies_block_id_seq OWNED BY public._home_page_v_blocks_case_studies_block.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_cta_section (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    eyebrow character varying,
    heading character varying,
    button_label character varying,
    button_href character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_cta_section_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_cta_section_id_seq OWNED BY public._home_page_v_blocks_cta_section.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_faq (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_faq_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_faq_id_seq OWNED BY public._home_page_v_blocks_faq.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_faq_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    question character varying,
    answer character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_faq_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_faq_items_id_seq OWNED BY public._home_page_v_blocks_faq_items.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_hero (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    title character varying,
    subtitle character varying,
    _uuid character varying,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_hero_ctas (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    href character varying,
    variant public.enum__home_page_v_blocks_hero_ctas_variant DEFAULT 'primary'::public.enum__home_page_v_blocks_hero_ctas_variant,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_hero_ctas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_hero_ctas_id_seq OWNED BY public._home_page_v_blocks_hero_ctas.id;
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_hero_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_hero_id_seq OWNED BY public._home_page_v_blocks_hero.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_image_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    body character varying,
    image_id integer,
    image_side public.enum__home_page_v_blocks_image_text_image_side DEFAULT 'right'::public.enum__home_page_v_blocks_image_text_image_side,
    button_label character varying,
    button_href character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_image_text_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_image_text_id_seq OWNED BY public._home_page_v_blocks_image_text.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_logo_strip (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    eyebrow character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_logo_strip_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_logo_strip_id_seq OWNED BY public._home_page_v_blocks_logo_strip.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_logo_strip_logos (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    image_id integer,
    name character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_logo_strip_logos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_logo_strip_logos_id_seq OWNED BY public._home_page_v_blocks_logo_strip_logos.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_rich_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    content jsonb,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_rich_text_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_rich_text_id_seq OWNED BY public._home_page_v_blocks_rich_text.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_stats_row (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_stats_row_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_stats_row_id_seq OWNED BY public._home_page_v_blocks_stats_row.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_stats_row_stats (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    value character varying,
    caption_line1 character varying,
    caption_line2 character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_stats_row_stats_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_stats_row_stats_id_seq OWNED BY public._home_page_v_blocks_stats_row_stats.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_blocks_testimonials_block (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_blocks_testimonials_block_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_blocks_testimonials_block_id_seq OWNED BY public._home_page_v_blocks_testimonials_block.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_version_wizard_budgets (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_version_wizard_budgets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_version_wizard_budgets_id_seq OWNED BY public._home_page_v_version_wizard_budgets.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_version_wizard_challenges (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    rec_title character varying,
    rec_description character varying,
    rec_timeline character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_version_wizard_challenges_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_version_wizard_challenges_id_seq OWNED BY public._home_page_v_version_wizard_challenges.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_version_wizard_challenges_rec_services (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_version_wizard_challenges_rec_services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_version_wizard_challenges_rec_services_id_seq OWNED BY public._home_page_v_version_wizard_challenges_rec_services.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_version_wizard_team_sizes (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_version_wizard_team_sizes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_version_wizard_team_sizes_id_seq OWNED BY public._home_page_v_version_wizard_team_sizes.id;
CREATE TABLE IF NOT EXISTS public._home_page_v_version_wizard_timelines (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._home_page_v_version_wizard_timelines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._home_page_v_version_wizard_timelines_id_seq OWNED BY public._home_page_v_version_wizard_timelines.id;
CREATE TABLE IF NOT EXISTS public._insights_page_v_version_category_labels (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    value public.enum__insights_page_v_version_category_labels_value,
    label character varying,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._insights_page_v_version_category_labels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._insights_page_v_version_category_labels_id_seq OWNED BY public._insights_page_v_version_category_labels.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_image_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id integer NOT NULL,
    heading character varying,
    body character varying,
    image_id integer,
    image_side public.enum__pages_v_blocks_image_text_image_side DEFAULT 'right'::public.enum__pages_v_blocks_image_text_image_side,
    button_label character varying,
    button_href character varying,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_image_text_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_image_text_id_seq OWNED BY public._pages_v_blocks_image_text.id;
CREATE TABLE IF NOT EXISTS public._site_settings_v_version_not_found_suggested_links (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    label character varying NOT NULL,
    href character varying NOT NULL,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._site_settings_v_version_not_found_suggested_links_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._site_settings_v_version_not_found_suggested_links_id_seq OWNED BY public._site_settings_v_version_not_found_suggested_links.id;
CREATE TABLE IF NOT EXISTS public._site_settings_v_version_notifications_form_notify_to (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    email character varying NOT NULL,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._site_settings_v_version_notifications_form_notify_to_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public._site_settings_v_version_notifications_form_notify_to_id_seq OWNED BY public._site_settings_v_version_notifications_form_notify_to.id;
CREATE TABLE IF NOT EXISTS public.career_page_blocks_image_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    body character varying,
    image_id integer,
    image_side public.enum_career_page_blocks_image_text_image_side DEFAULT 'right'::public.enum_career_page_blocks_image_text_image_side,
    button_label character varying,
    button_href character varying,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.home_page_blocks_image_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    body character varying,
    image_id integer,
    image_side public.enum_home_page_blocks_image_text_image_side DEFAULT 'right'::public.enum_home_page_blocks_image_text_image_side,
    button_label character varying,
    button_href character varying,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_image_text (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    body character varying,
    image_id integer,
    image_side public.enum_pages_blocks_image_text_image_side DEFAULT 'right'::public.enum_pages_blocks_image_text_image_side,
    button_label character varying,
    button_href character varying,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.site_settings_notifications_form_notify_to (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    email character varying NOT NULL
);
ALTER TABLE ONLY public._career_page_v_blocks_case_studies_block ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_case_studies_block_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_cta_section ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_cta_section_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_faq ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_faq_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_faq_items ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_faq_items_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_hero ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_hero_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_hero_ctas ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_hero_ctas_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_image_text ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_image_text_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_logo_strip_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip_logos ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_logo_strip_logos_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_rich_text ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_rich_text_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_stats_row ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_stats_row_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_stats_row_stats ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_stats_row_stats_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_testimonials_block ALTER COLUMN id SET DEFAULT nextval('public._career_page_v_blocks_testimonials_block_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_case_studies_block ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_case_studies_block_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_cta_section ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_cta_section_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_faq ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_faq_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_faq_items ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_faq_items_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_hero ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_hero_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_hero_ctas ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_hero_ctas_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_image_text ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_image_text_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_logo_strip_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip_logos ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_logo_strip_logos_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_rich_text ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_rich_text_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_stats_row ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_stats_row_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_stats_row_stats ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_stats_row_stats_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_blocks_testimonials_block ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_blocks_testimonials_block_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_version_wizard_budgets ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_version_wizard_budgets_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_version_wizard_challenges ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_version_wizard_challenges_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_version_wizard_challenges_rec_services ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_version_wizard_challenges_rec_services_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_version_wizard_team_sizes ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_version_wizard_team_sizes_id_seq'::regclass);
ALTER TABLE ONLY public._home_page_v_version_wizard_timelines ALTER COLUMN id SET DEFAULT nextval('public._home_page_v_version_wizard_timelines_id_seq'::regclass);
ALTER TABLE ONLY public._insights_page_v_version_category_labels ALTER COLUMN id SET DEFAULT nextval('public._insights_page_v_version_category_labels_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_image_text ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_image_text_id_seq'::regclass);
ALTER TABLE ONLY public._site_settings_v_version_not_found_suggested_links ALTER COLUMN id SET DEFAULT nextval('public._site_settings_v_version_not_found_suggested_links_id_seq'::regclass);
ALTER TABLE ONLY public._site_settings_v_version_notifications_form_notify_to ALTER COLUMN id SET DEFAULT nextval('public._site_settings_v_version_notifications_form_notify_to_id_seq'::regclass);
ALTER TABLE ONLY public._career_page_v_blocks_case_studies_block
    ADD CONSTRAINT _career_page_v_blocks_case_studies_block_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_cta_section
    ADD CONSTRAINT _career_page_v_blocks_cta_section_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_faq_items
    ADD CONSTRAINT _career_page_v_blocks_faq_items_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_faq
    ADD CONSTRAINT _career_page_v_blocks_faq_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_hero_ctas
    ADD CONSTRAINT _career_page_v_blocks_hero_ctas_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_hero
    ADD CONSTRAINT _career_page_v_blocks_hero_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_image_text
    ADD CONSTRAINT _career_page_v_blocks_image_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip_logos
    ADD CONSTRAINT _career_page_v_blocks_logo_strip_logos_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip
    ADD CONSTRAINT _career_page_v_blocks_logo_strip_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_rich_text
    ADD CONSTRAINT _career_page_v_blocks_rich_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_stats_row
    ADD CONSTRAINT _career_page_v_blocks_stats_row_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_stats_row_stats
    ADD CONSTRAINT _career_page_v_blocks_stats_row_stats_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._career_page_v_blocks_testimonials_block
    ADD CONSTRAINT _career_page_v_blocks_testimonials_block_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_case_studies_block
    ADD CONSTRAINT _home_page_v_blocks_case_studies_block_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_cta_section
    ADD CONSTRAINT _home_page_v_blocks_cta_section_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_faq_items
    ADD CONSTRAINT _home_page_v_blocks_faq_items_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_faq
    ADD CONSTRAINT _home_page_v_blocks_faq_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_hero_ctas
    ADD CONSTRAINT _home_page_v_blocks_hero_ctas_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_hero
    ADD CONSTRAINT _home_page_v_blocks_hero_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_image_text
    ADD CONSTRAINT _home_page_v_blocks_image_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip_logos
    ADD CONSTRAINT _home_page_v_blocks_logo_strip_logos_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip
    ADD CONSTRAINT _home_page_v_blocks_logo_strip_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_rich_text
    ADD CONSTRAINT _home_page_v_blocks_rich_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_stats_row
    ADD CONSTRAINT _home_page_v_blocks_stats_row_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_stats_row_stats
    ADD CONSTRAINT _home_page_v_blocks_stats_row_stats_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_blocks_testimonials_block
    ADD CONSTRAINT _home_page_v_blocks_testimonials_block_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_version_wizard_budgets
    ADD CONSTRAINT _home_page_v_version_wizard_budgets_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_version_wizard_challenges
    ADD CONSTRAINT _home_page_v_version_wizard_challenges_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_version_wizard_challenges_rec_services
    ADD CONSTRAINT _home_page_v_version_wizard_challenges_rec_services_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_version_wizard_team_sizes
    ADD CONSTRAINT _home_page_v_version_wizard_team_sizes_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._home_page_v_version_wizard_timelines
    ADD CONSTRAINT _home_page_v_version_wizard_timelines_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._insights_page_v_version_category_labels
    ADD CONSTRAINT _insights_page_v_version_category_labels_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._pages_v_blocks_image_text
    ADD CONSTRAINT _pages_v_blocks_image_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._site_settings_v_version_not_found_suggested_links
    ADD CONSTRAINT _site_settings_v_version_not_found_suggested_links_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public._site_settings_v_version_notifications_form_notify_to
    ADD CONSTRAINT _site_settings_v_version_notifications_form_notify_to_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.career_page_blocks_image_text
    ADD CONSTRAINT career_page_blocks_image_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_image_text
    ADD CONSTRAINT home_page_blocks_image_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.pages_blocks_image_text
    ADD CONSTRAINT pages_blocks_image_text_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.site_settings_notifications_form_notify_to
    ADD CONSTRAINT site_settings_notifications_form_notify_to_pkey PRIMARY KEY (id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_case_studies_block_order_idx ON public._career_page_v_blocks_case_studies_block USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_case_studies_block_parent_id_idx ON public._career_page_v_blocks_case_studies_block USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_case_studies_block_path_idx ON public._career_page_v_blocks_case_studies_block USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_cta_section_order_idx ON public._career_page_v_blocks_cta_section USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_cta_section_parent_id_idx ON public._career_page_v_blocks_cta_section USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_cta_section_path_idx ON public._career_page_v_blocks_cta_section USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_faq_items_order_idx ON public._career_page_v_blocks_faq_items USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_faq_items_parent_id_idx ON public._career_page_v_blocks_faq_items USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_faq_order_idx ON public._career_page_v_blocks_faq USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_faq_parent_id_idx ON public._career_page_v_blocks_faq USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_faq_path_idx ON public._career_page_v_blocks_faq USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_hero_ctas_order_idx ON public._career_page_v_blocks_hero_ctas USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_hero_ctas_parent_id_idx ON public._career_page_v_blocks_hero_ctas USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_hero_order_idx ON public._career_page_v_blocks_hero USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_hero_parent_id_idx ON public._career_page_v_blocks_hero USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_hero_path_idx ON public._career_page_v_blocks_hero USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_image_text_image_idx ON public._career_page_v_blocks_image_text USING btree (image_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_image_text_order_idx ON public._career_page_v_blocks_image_text USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_image_text_parent_id_idx ON public._career_page_v_blocks_image_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_image_text_path_idx ON public._career_page_v_blocks_image_text USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_logo_strip_logos_image_idx ON public._career_page_v_blocks_logo_strip_logos USING btree (image_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_logo_strip_logos_order_idx ON public._career_page_v_blocks_logo_strip_logos USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_logo_strip_logos_parent_id_idx ON public._career_page_v_blocks_logo_strip_logos USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_logo_strip_order_idx ON public._career_page_v_blocks_logo_strip USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_logo_strip_parent_id_idx ON public._career_page_v_blocks_logo_strip USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_logo_strip_path_idx ON public._career_page_v_blocks_logo_strip USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_rich_text_order_idx ON public._career_page_v_blocks_rich_text USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_rich_text_parent_id_idx ON public._career_page_v_blocks_rich_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_rich_text_path_idx ON public._career_page_v_blocks_rich_text USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_stats_row_order_idx ON public._career_page_v_blocks_stats_row USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_stats_row_parent_id_idx ON public._career_page_v_blocks_stats_row USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_stats_row_path_idx ON public._career_page_v_blocks_stats_row USING btree (_path);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_stats_row_stats_order_idx ON public._career_page_v_blocks_stats_row_stats USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_stats_row_stats_parent_id_idx ON public._career_page_v_blocks_stats_row_stats USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_testimonials_block_order_idx ON public._career_page_v_blocks_testimonials_block USING btree (_order);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_testimonials_block_parent_id_idx ON public._career_page_v_blocks_testimonials_block USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _career_page_v_blocks_testimonials_block_path_idx ON public._career_page_v_blocks_testimonials_block USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_case_studies_block_order_idx ON public._home_page_v_blocks_case_studies_block USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_case_studies_block_parent_id_idx ON public._home_page_v_blocks_case_studies_block USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_case_studies_block_path_idx ON public._home_page_v_blocks_case_studies_block USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_cta_section_order_idx ON public._home_page_v_blocks_cta_section USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_cta_section_parent_id_idx ON public._home_page_v_blocks_cta_section USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_cta_section_path_idx ON public._home_page_v_blocks_cta_section USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_faq_items_order_idx ON public._home_page_v_blocks_faq_items USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_faq_items_parent_id_idx ON public._home_page_v_blocks_faq_items USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_faq_order_idx ON public._home_page_v_blocks_faq USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_faq_parent_id_idx ON public._home_page_v_blocks_faq USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_faq_path_idx ON public._home_page_v_blocks_faq USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_hero_ctas_order_idx ON public._home_page_v_blocks_hero_ctas USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_hero_ctas_parent_id_idx ON public._home_page_v_blocks_hero_ctas USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_hero_order_idx ON public._home_page_v_blocks_hero USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_hero_parent_id_idx ON public._home_page_v_blocks_hero USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_hero_path_idx ON public._home_page_v_blocks_hero USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_image_text_image_idx ON public._home_page_v_blocks_image_text USING btree (image_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_image_text_order_idx ON public._home_page_v_blocks_image_text USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_image_text_parent_id_idx ON public._home_page_v_blocks_image_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_image_text_path_idx ON public._home_page_v_blocks_image_text USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_logo_strip_logos_image_idx ON public._home_page_v_blocks_logo_strip_logos USING btree (image_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_logo_strip_logos_order_idx ON public._home_page_v_blocks_logo_strip_logos USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_logo_strip_logos_parent_id_idx ON public._home_page_v_blocks_logo_strip_logos USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_logo_strip_order_idx ON public._home_page_v_blocks_logo_strip USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_logo_strip_parent_id_idx ON public._home_page_v_blocks_logo_strip USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_logo_strip_path_idx ON public._home_page_v_blocks_logo_strip USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_rich_text_order_idx ON public._home_page_v_blocks_rich_text USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_rich_text_parent_id_idx ON public._home_page_v_blocks_rich_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_rich_text_path_idx ON public._home_page_v_blocks_rich_text USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_stats_row_order_idx ON public._home_page_v_blocks_stats_row USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_stats_row_parent_id_idx ON public._home_page_v_blocks_stats_row USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_stats_row_path_idx ON public._home_page_v_blocks_stats_row USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_stats_row_stats_order_idx ON public._home_page_v_blocks_stats_row_stats USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_stats_row_stats_parent_id_idx ON public._home_page_v_blocks_stats_row_stats USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_testimonials_block_order_idx ON public._home_page_v_blocks_testimonials_block USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_testimonials_block_parent_id_idx ON public._home_page_v_blocks_testimonials_block USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_blocks_testimonials_block_path_idx ON public._home_page_v_blocks_testimonials_block USING btree (_path);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_budgets_order_idx ON public._home_page_v_version_wizard_budgets USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_budgets_parent_id_idx ON public._home_page_v_version_wizard_budgets USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_challenges_order_idx ON public._home_page_v_version_wizard_challenges USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_challenges_parent_id_idx ON public._home_page_v_version_wizard_challenges USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_challenges_rec_services_order_idx ON public._home_page_v_version_wizard_challenges_rec_services USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_challenges_rec_services_parent_id_i ON public._home_page_v_version_wizard_challenges_rec_services USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_team_sizes_order_idx ON public._home_page_v_version_wizard_team_sizes USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_team_sizes_parent_id_idx ON public._home_page_v_version_wizard_team_sizes USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_timelines_order_idx ON public._home_page_v_version_wizard_timelines USING btree (_order);
CREATE INDEX IF NOT EXISTS _home_page_v_version_wizard_timelines_parent_id_idx ON public._home_page_v_version_wizard_timelines USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _insights_page_v_version_category_labels_order_idx ON public._insights_page_v_version_category_labels USING btree (_order);
CREATE INDEX IF NOT EXISTS _insights_page_v_version_category_labels_parent_id_idx ON public._insights_page_v_version_category_labels USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_image_text_image_idx ON public._pages_v_blocks_image_text USING btree (image_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_image_text_order_idx ON public._pages_v_blocks_image_text USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_image_text_parent_id_idx ON public._pages_v_blocks_image_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_image_text_path_idx ON public._pages_v_blocks_image_text USING btree (_path);
CREATE INDEX IF NOT EXISTS _site_settings_v_version_not_found_suggested_links_order_idx ON public._site_settings_v_version_not_found_suggested_links USING btree (_order);
CREATE INDEX IF NOT EXISTS _site_settings_v_version_not_found_suggested_links_parent_id_id ON public._site_settings_v_version_not_found_suggested_links USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _site_settings_v_version_notifications_form_notify_to_order_idx ON public._site_settings_v_version_notifications_form_notify_to USING btree (_order);
CREATE INDEX IF NOT EXISTS _site_settings_v_version_notifications_form_notify_to_parent_id ON public._site_settings_v_version_notifications_form_notify_to USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS career_page_blocks_image_text_image_idx ON public.career_page_blocks_image_text USING btree (image_id);
CREATE INDEX IF NOT EXISTS career_page_blocks_image_text_order_idx ON public.career_page_blocks_image_text USING btree (_order);
CREATE INDEX IF NOT EXISTS career_page_blocks_image_text_parent_id_idx ON public.career_page_blocks_image_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS career_page_blocks_image_text_path_idx ON public.career_page_blocks_image_text USING btree (_path);
CREATE INDEX IF NOT EXISTS home_page_blocks_image_text_image_idx ON public.home_page_blocks_image_text USING btree (image_id);
CREATE INDEX IF NOT EXISTS home_page_blocks_image_text_order_idx ON public.home_page_blocks_image_text USING btree (_order);
CREATE INDEX IF NOT EXISTS home_page_blocks_image_text_parent_id_idx ON public.home_page_blocks_image_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS home_page_blocks_image_text_path_idx ON public.home_page_blocks_image_text USING btree (_path);
CREATE INDEX IF NOT EXISTS pages_blocks_image_text_image_idx ON public.pages_blocks_image_text USING btree (image_id);
CREATE INDEX IF NOT EXISTS pages_blocks_image_text_order_idx ON public.pages_blocks_image_text USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_image_text_parent_id_idx ON public.pages_blocks_image_text USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_image_text_path_idx ON public.pages_blocks_image_text USING btree (_path);
CREATE INDEX IF NOT EXISTS site_settings_notifications_form_notify_to_order_idx ON public.site_settings_notifications_form_notify_to USING btree (_order);
CREATE INDEX IF NOT EXISTS site_settings_notifications_form_notify_to_parent_id_idx ON public.site_settings_notifications_form_notify_to USING btree (_parent_id);
ALTER TABLE ONLY public._career_page_v_blocks_case_studies_block
    ADD CONSTRAINT _career_page_v_blocks_case_studies_block_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_cta_section
    ADD CONSTRAINT _career_page_v_blocks_cta_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_faq_items
    ADD CONSTRAINT _career_page_v_blocks_faq_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v_blocks_faq(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_faq
    ADD CONSTRAINT _career_page_v_blocks_faq_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_hero_ctas
    ADD CONSTRAINT _career_page_v_blocks_hero_ctas_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v_blocks_hero(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_hero
    ADD CONSTRAINT _career_page_v_blocks_hero_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_image_text
    ADD CONSTRAINT _career_page_v_blocks_image_text_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public._career_page_v_blocks_image_text
    ADD CONSTRAINT _career_page_v_blocks_image_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip_logos
    ADD CONSTRAINT _career_page_v_blocks_logo_strip_logos_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip_logos
    ADD CONSTRAINT _career_page_v_blocks_logo_strip_logos_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v_blocks_logo_strip(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_logo_strip
    ADD CONSTRAINT _career_page_v_blocks_logo_strip_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_rich_text
    ADD CONSTRAINT _career_page_v_blocks_rich_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_stats_row
    ADD CONSTRAINT _career_page_v_blocks_stats_row_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_stats_row_stats
    ADD CONSTRAINT _career_page_v_blocks_stats_row_stats_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v_blocks_stats_row(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._career_page_v_blocks_testimonials_block
    ADD CONSTRAINT _career_page_v_blocks_testimonials_block_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._career_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_case_studies_block
    ADD CONSTRAINT _home_page_v_blocks_case_studies_block_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_cta_section
    ADD CONSTRAINT _home_page_v_blocks_cta_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_faq_items
    ADD CONSTRAINT _home_page_v_blocks_faq_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v_blocks_faq(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_faq
    ADD CONSTRAINT _home_page_v_blocks_faq_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_hero_ctas
    ADD CONSTRAINT _home_page_v_blocks_hero_ctas_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v_blocks_hero(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_hero
    ADD CONSTRAINT _home_page_v_blocks_hero_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_image_text
    ADD CONSTRAINT _home_page_v_blocks_image_text_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public._home_page_v_blocks_image_text
    ADD CONSTRAINT _home_page_v_blocks_image_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip_logos
    ADD CONSTRAINT _home_page_v_blocks_logo_strip_logos_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip_logos
    ADD CONSTRAINT _home_page_v_blocks_logo_strip_logos_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v_blocks_logo_strip(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_logo_strip
    ADD CONSTRAINT _home_page_v_blocks_logo_strip_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_rich_text
    ADD CONSTRAINT _home_page_v_blocks_rich_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_stats_row
    ADD CONSTRAINT _home_page_v_blocks_stats_row_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_stats_row_stats
    ADD CONSTRAINT _home_page_v_blocks_stats_row_stats_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v_blocks_stats_row(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_blocks_testimonials_block
    ADD CONSTRAINT _home_page_v_blocks_testimonials_block_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_version_wizard_budgets
    ADD CONSTRAINT _home_page_v_version_wizard_budgets_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_version_wizard_challenges
    ADD CONSTRAINT _home_page_v_version_wizard_challenges_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_version_wizard_challenges_rec_services
    ADD CONSTRAINT _home_page_v_version_wizard_challenges_rec_services_parent_id_f FOREIGN KEY (_parent_id) REFERENCES public._home_page_v_version_wizard_challenges(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_version_wizard_team_sizes
    ADD CONSTRAINT _home_page_v_version_wizard_team_sizes_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._home_page_v_version_wizard_timelines
    ADD CONSTRAINT _home_page_v_version_wizard_timelines_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._home_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._insights_page_v_version_category_labels
    ADD CONSTRAINT _insights_page_v_version_category_labels_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._insights_page_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._pages_v_blocks_image_text
    ADD CONSTRAINT _pages_v_blocks_image_text_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public._pages_v_blocks_image_text
    ADD CONSTRAINT _pages_v_blocks_image_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._site_settings_v_version_not_found_suggested_links
    ADD CONSTRAINT _site_settings_v_version_not_found_suggested_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._site_settings_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public._site_settings_v_version_notifications_form_notify_to
    ADD CONSTRAINT _site_settings_v_version_notifications_form_notify_to_parent_id FOREIGN KEY (_parent_id) REFERENCES public._site_settings_v(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.career_page_blocks_image_text
    ADD CONSTRAINT career_page_blocks_image_text_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.career_page_blocks_image_text
    ADD CONSTRAINT career_page_blocks_image_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.career_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_image_text
    ADD CONSTRAINT home_page_blocks_image_text_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.home_page_blocks_image_text
    ADD CONSTRAINT home_page_blocks_image_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.pages_blocks_image_text
    ADD CONSTRAINT pages_blocks_image_text_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.pages_blocks_image_text
    ADD CONSTRAINT pages_blocks_image_text_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.site_settings_notifications_form_notify_to
    ADD CONSTRAINT site_settings_notifications_form_notify_to_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.site_settings(id) ON DELETE CASCADE;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_name_label" varchar DEFAULT 'Name'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_name_placeholder" varchar DEFAULT 'John Smith'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_email_label" varchar DEFAULT 'Email'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_email_placeholder" varchar DEFAULT 'john@company.com'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_cv_label" varchar DEFAULT 'Resume'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_cv_hint" varchar DEFAULT 'Max file size: 5MB (PDF, DOC, DOCX)'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_success_title" varchar DEFAULT 'Thanks — you’re on our radar.'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_success_body" varchar DEFAULT 'We’ll reach out if a role fits. Great people don’t wait long.'::character varying;
ALTER TABLE "_career_page_v" ADD COLUMN IF NOT EXISTS "version_form_submitting_label" varchar DEFAULT 'Sending…'::character varying;
ALTER TABLE "_career_page_v_version_value_items" ADD COLUMN IF NOT EXISTS "icon_id" integer;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_subheading" varchar DEFAULT 'We review every inquiry personally.'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_name_label" varchar DEFAULT 'Name'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_name_placeholder" varchar DEFAULT 'John Smith'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_email_label" varchar DEFAULT 'Email'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_email_placeholder" varchar DEFAULT 'your@email.com'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_company_label" varchar DEFAULT 'Company'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_company_placeholder" varchar DEFAULT 'Company name'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_role_label" varchar DEFAULT 'Role'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_role_placeholder" varchar DEFAULT 'Your role'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_challenge_label" varchar DEFAULT 'Brief description of your challenge'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_challenge_placeholder" varchar DEFAULT 'Tell us what you’re facing…'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_note" varchar DEFAULT '• We review every inquiry personally.'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_validation_error" varchar DEFAULT 'Please fill in your name, a valid email, and your challenge.'::character varying;
ALTER TABLE "_contact_page_v" ADD COLUMN IF NOT EXISTS "version_form_submitting_label" varchar DEFAULT 'Sending…'::character varying;
ALTER TABLE "_home_page_v" ADD COLUMN IF NOT EXISTS "version_wizard_submit_label" varchar DEFAULT 'Get my recommendation'::character varying;
ALTER TABLE "_insights_page_v" ADD COLUMN IF NOT EXISTS "version_hero_video_id" integer;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_header_logo_id" integer;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_header_logo_alt" varchar DEFAULT 'Atcon'::character varying;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_header_logo_width" numeric DEFAULT 131;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_header_cta_href" varchar DEFAULT '/contact-us/'::character varying;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_footer_cta_href" varchar DEFAULT '/contact-us/'::character varying;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_footer_wordmark_id" integer;
ALTER TABLE "_site_settings_v" ADD COLUMN IF NOT EXISTS "version_footer_wordmark_alt" varchar;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_name_label" varchar DEFAULT 'Name'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_name_placeholder" varchar DEFAULT 'John Smith'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_email_label" varchar DEFAULT 'Email'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_email_placeholder" varchar DEFAULT 'john@company.com'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_cv_label" varchar DEFAULT 'Resume'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_cv_hint" varchar DEFAULT 'Max file size: 5MB (PDF, DOC, DOCX)'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_success_title" varchar DEFAULT 'Thanks — you’re on our radar.'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_success_body" varchar DEFAULT 'We’ll reach out if a role fits. Great people don’t wait long.'::character varying;
ALTER TABLE "career_page" ADD COLUMN IF NOT EXISTS "form_submitting_label" varchar DEFAULT 'Sending…'::character varying;
ALTER TABLE "career_page_value_items" ADD COLUMN IF NOT EXISTS "icon_id" integer;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_subheading" varchar DEFAULT 'We review every inquiry personally.'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_name_label" varchar DEFAULT 'Name'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_name_placeholder" varchar DEFAULT 'John Smith'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_email_label" varchar DEFAULT 'Email'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_email_placeholder" varchar DEFAULT 'your@email.com'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_company_label" varchar DEFAULT 'Company'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_company_placeholder" varchar DEFAULT 'Company name'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_role_label" varchar DEFAULT 'Role'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_role_placeholder" varchar DEFAULT 'Your role'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_challenge_label" varchar DEFAULT 'Brief description of your challenge'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_challenge_placeholder" varchar DEFAULT 'Tell us what you’re facing…'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_note" varchar DEFAULT '• We review every inquiry personally.'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_validation_error" varchar DEFAULT 'Please fill in your name, a valid email, and your challenge.'::character varying;
ALTER TABLE "contact_page" ADD COLUMN IF NOT EXISTS "form_submitting_label" varchar DEFAULT 'Sending…'::character varying;
ALTER TABLE "home_page" ADD COLUMN IF NOT EXISTS "wizard_submit_label" varchar DEFAULT 'Get my recommendation'::character varying;
ALTER TABLE "insights_page" ADD COLUMN IF NOT EXISTS "hero_video_id" integer;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "header_logo_id" integer;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "header_logo_alt" varchar DEFAULT 'Atcon'::character varying;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "header_logo_width" numeric DEFAULT 131;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "header_cta_href" varchar DEFAULT '/contact-us/'::character varying;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "footer_cta_href" varchar DEFAULT '/contact-us/'::character varying;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "footer_wordmark_id" integer;
ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "footer_wordmark_alt" varchar;
`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Additive migration; intentionally not reversed so production data is never
  // dropped by a rollback.
  void db;
}
