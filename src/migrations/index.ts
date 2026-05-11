import * as migration_20260511_181741_initial from './20260511_181741_initial';

export const migrations = [
  {
    up: migration_20260511_181741_initial.up,
    down: migration_20260511_181741_initial.down,
    name: '20260511_181741_initial'
  },
];
