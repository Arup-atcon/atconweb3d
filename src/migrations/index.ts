import * as migration_20260511_181741_initial from './20260511_181741_initial';
import * as migration_20260512_075827_solution_inquiries from './20260512_075827_solution_inquiries';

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
];
