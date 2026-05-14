import * as migration_20260511_181741_initial from './20260511_181741_initial';
import * as migration_20260512_075827_solution_inquiries from './20260512_075827_solution_inquiries';
import * as migration_20260512_154500_testimonials from './20260512_154500_testimonials';
import * as migration_20260513_113200_cookie_consent from './20260513_113200_cookie_consent';
import * as migration_20260513_115500_analytics_events from './20260513_115500_analytics_events';
import * as migration_20260513_120000_analytics_settings from './20260513_120000_analytics_settings';
import * as migration_20260513_120500_analytics_events_rels from './20260513_120500_analytics_events_rels';
import * as migration_20260513_180000_remediation from './20260513_180000_remediation';
import * as migration_20260514_150000_career_cv_scan from './20260514_150000_career_cv_scan';

export const migrations = [
  {
    up: migration_20260511_181741_initial.up,
    down: migration_20260511_181741_initial.down,
    name: '20260511_181741_initial'
  },
  {
    up: migration_20260512_075827_solution_inquiries.up,
    down: migration_20260512_075827_solution_inquiries.down,
    name: '20260512_075827_solution_inquiries'
  },
  {
    up: migration_20260512_154500_testimonials.up,
    down: migration_20260512_154500_testimonials.down,
    name: '20260512_154500_testimonials'
  },
  {
    up: migration_20260513_113200_cookie_consent.up,
    down: migration_20260513_113200_cookie_consent.down,
    name: '20260513_113200_cookie_consent'
  },
  {
    up: migration_20260513_115500_analytics_events.up,
    down: migration_20260513_115500_analytics_events.down,
    name: '20260513_115500_analytics_events'
  },
  {
    up: migration_20260513_120000_analytics_settings.up,
    down: migration_20260513_120000_analytics_settings.down,
    name: '20260513_120000_analytics_settings'
  },
  {
    up: migration_20260513_120500_analytics_events_rels.up,
    down: migration_20260513_120500_analytics_events_rels.down,
    name: '20260513_120500_analytics_events_rels'
  },
  {
    up: migration_20260513_180000_remediation.up,
    down: migration_20260513_180000_remediation.down,
    name: '20260513_180000_remediation'
  },
  {
    up: migration_20260514_150000_career_cv_scan.up,
    down: migration_20260514_150000_career_cv_scan.down,
    name: '20260514_150000_career_cv_scan'
  },
];
