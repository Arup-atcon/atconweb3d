import * as migration_20260511_181741_initial from './20260511_181741_initial';
import * as migration_20260512_075827_solution_inquiries from './20260512_075827_solution_inquiries';
import * as migration_20260512_154500_testimonials from './20260512_154500_testimonials';
import * as migration_20260513_113200_cookie_consent from './20260513_113200_cookie_consent';
import * as migration_20260513_115500_analytics_events from './20260513_115500_analytics_events';
import * as migration_20260513_120000_analytics_settings from './20260513_120000_analytics_settings';
import * as migration_20260513_120500_analytics_events_rels from './20260513_120500_analytics_events_rels';
import * as migration_20260513_180000_remediation from './20260513_180000_remediation';
import * as migration_20260514_150000_career_cv_scan from './20260514_150000_career_cv_scan';
import * as migration_20260515_054811 from './20260515_054811';
import * as migration_20260516_120000_jobs from './20260516_120000_jobs';
import * as migration_20260516_140000_jobs_sections from './20260516_140000_jobs_sections';
import * as migration_20260516_150000_site_settings_contact_seo from './20260516_150000_site_settings_contact_seo';
import * as migration_20260516_160000_newsletter_subscriptions from './20260516_160000_newsletter_subscriptions';
import * as migration_20260516_160500_resources from './20260516_160500_resources';
import * as migration_20260516_170000_site_settings_branding from './20260516_170000_site_settings_branding';
import * as migration_20260516_180000_site_settings_insights_home from './20260516_180000_site_settings_insights_home';
import * as migration_20260516_190000_site_settings_home_hero from './20260516_190000_site_settings_home_hero';
import * as migration_20260516_200000_site_settings_all_pages from './20260516_200000_site_settings_all_pages';
import * as migration_20260516_210000_site_settings_home_content from './20260516_210000_site_settings_home_content';
import * as migration_20260516_220000_site_settings_home_stats from './20260516_220000_site_settings_home_stats';
import * as migration_20260517_230000_site_settings_tailored_solution from './20260517_230000_site_settings_tailored_solution';
import * as migration_20260518_120000_insights_order_featured from './20260518_120000_insights_order_featured';
import * as migration_20260518_140000_insights_body_blocks from './20260518_140000_insights_body_blocks';
import * as migration_20260523_100000_insights_category_add_ai from './20260523_100000_insights_category_add_ai';
import * as migration_20260604_185559_live_preview_drafts from './20260604_185559_live_preview_drafts';
import * as migration_20260604_190000_drafts_nullable_fields from './20260604_190000_drafts_nullable_fields';
import * as migration_20260605_010000_cms_field_reconciliation from './20260605_010000_cms_field_reconciliation';

export const migrations = [
  {
    up: migration_20260511_181741_initial.up,
    down: migration_20260511_181741_initial.down,
    name: '20260511_181741_initial',
  },
  {
    up: migration_20260512_075827_solution_inquiries.up,
    down: migration_20260512_075827_solution_inquiries.down,
    name: '20260512_075827_solution_inquiries',
  },
  {
    up: migration_20260512_154500_testimonials.up,
    down: migration_20260512_154500_testimonials.down,
    name: '20260512_154500_testimonials',
  },
  {
    up: migration_20260513_113200_cookie_consent.up,
    down: migration_20260513_113200_cookie_consent.down,
    name: '20260513_113200_cookie_consent',
  },
  {
    up: migration_20260513_115500_analytics_events.up,
    down: migration_20260513_115500_analytics_events.down,
    name: '20260513_115500_analytics_events',
  },
  {
    up: migration_20260513_120000_analytics_settings.up,
    down: migration_20260513_120000_analytics_settings.down,
    name: '20260513_120000_analytics_settings',
  },
  {
    up: migration_20260513_120500_analytics_events_rels.up,
    down: migration_20260513_120500_analytics_events_rels.down,
    name: '20260513_120500_analytics_events_rels',
  },
  {
    up: migration_20260513_180000_remediation.up,
    down: migration_20260513_180000_remediation.down,
    name: '20260513_180000_remediation',
  },
  {
    up: migration_20260514_150000_career_cv_scan.up,
    down: migration_20260514_150000_career_cv_scan.down,
    name: '20260514_150000_career_cv_scan',
  },
  {
    up: migration_20260515_054811.up,
    down: migration_20260515_054811.down,
    name: '20260515_054811',
  },
  {
    up: migration_20260516_120000_jobs.up,
    down: migration_20260516_120000_jobs.down,
    name: '20260516_120000_jobs',
  },
  {
    up: migration_20260516_140000_jobs_sections.up,
    down: migration_20260516_140000_jobs_sections.down,
    name: '20260516_140000_jobs_sections',
  },
  {
    up: migration_20260516_150000_site_settings_contact_seo.up,
    down: migration_20260516_150000_site_settings_contact_seo.down,
    name: '20260516_150000_site_settings_contact_seo',
  },
  {
    up: migration_20260516_160000_newsletter_subscriptions.up,
    down: migration_20260516_160000_newsletter_subscriptions.down,
    name: '20260516_160000_newsletter_subscriptions',
  },
  {
    up: migration_20260516_160500_resources.up,
    down: migration_20260516_160500_resources.down,
    name: '20260516_160500_resources',
  },
  {
    up: migration_20260516_170000_site_settings_branding.up,
    down: migration_20260516_170000_site_settings_branding.down,
    name: '20260516_170000_site_settings_branding',
  },
  {
    up: migration_20260516_180000_site_settings_insights_home.up,
    down: migration_20260516_180000_site_settings_insights_home.down,
    name: '20260516_180000_site_settings_insights_home',
  },
  {
    up: migration_20260516_190000_site_settings_home_hero.up,
    down: migration_20260516_190000_site_settings_home_hero.down,
    name: '20260516_190000_site_settings_home_hero',
  },
  {
    up: migration_20260516_200000_site_settings_all_pages.up,
    down: migration_20260516_200000_site_settings_all_pages.down,
    name: '20260516_200000_site_settings_all_pages',
  },
  {
    up: migration_20260516_210000_site_settings_home_content.up,
    down: migration_20260516_210000_site_settings_home_content.down,
    name: '20260516_210000_site_settings_home_content',
  },
  {
    up: migration_20260516_220000_site_settings_home_stats.up,
    down: migration_20260516_220000_site_settings_home_stats.down,
    name: '20260516_220000_site_settings_home_stats',
  },
  {
    up: migration_20260517_230000_site_settings_tailored_solution.up,
    down: migration_20260517_230000_site_settings_tailored_solution.down,
    name: '20260517_230000_site_settings_tailored_solution',
  },
  {
    up: migration_20260518_120000_insights_order_featured.up,
    down: migration_20260518_120000_insights_order_featured.down,
    name: '20260518_120000_insights_order_featured',
  },
  {
    up: migration_20260518_140000_insights_body_blocks.up,
    down: migration_20260518_140000_insights_body_blocks.down,
    name: '20260518_140000_insights_body_blocks',
  },
  {
    up: migration_20260523_100000_insights_category_add_ai.up,
    down: migration_20260523_100000_insights_category_add_ai.down,
    name: '20260523_100000_insights_category_add_ai',
  },
  {
    up: migration_20260604_185559_live_preview_drafts.up,
    down: migration_20260604_185559_live_preview_drafts.down,
    name: '20260604_185559_live_preview_drafts'
  },
  {
    up: migration_20260604_190000_drafts_nullable_fields.up,
    down: migration_20260604_190000_drafts_nullable_fields.down,
    name: '20260604_190000_drafts_nullable_fields',
  },
  {
    up: migration_20260605_010000_cms_field_reconciliation.up,
    down: migration_20260605_010000_cms_field_reconciliation.down,
    name: '20260605_010000_cms_field_reconciliation',
  },
];
