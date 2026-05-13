import * as migration_20260511_181741_initial from './20260511_181741_initial';
import * as migration_20260512_075827_solution_inquiries from './20260512_075827_solution_inquiries';
import * as migration_20260512_154500_testimonials from './20260512_154500_testimonials';
import * as migration_20260513_120000_analytics_settings from './20260513_120000_analytics_settings';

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
    up: migration_20260513_120000_analytics_settings.up,
    down: migration_20260513_120000_analytics_settings.down,
    name: '20260513_120000_analytics_settings'
  },
];
