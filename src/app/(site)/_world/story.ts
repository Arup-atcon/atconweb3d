/**
 * The thread that ties the page together: the eleven problems that fall in the hero film
 * (in the order they fall) are carried through the office and the services stage, where each
 * one is owned and stood back up. One list, one counter, from 00 down to 11/11 standing.
 */

export const PROBLEMS = [
  "Manual workarounds",
  "Scattered spreadsheets",
  "Too many tools",
  "Too many vendors",
  "Disconnected systems",
  "Data silos",
  "Legacy tech",
  "Security gaps",
  "Too many opinions",
  "Not enough ownership",
  "Unclear direction",
] as const;

/** down: knocked over in the hero. work: being solved. up: standing again. */
export type PState = "down" | "work" | "up";

const P = (name: (typeof PROBLEMS)[number]) => PROBLEMS.indexOf(name);

/**
 * The team owns the organisational problems. The capability problems are taken on at the desk
 * and stand back up on the stage.
 */
export const OFFICE_EFFECTS: { up?: number[]; work?: number[] }[] = [
  {}, // 0 match cut: the logo from the hero
  { up: [P("Too many vendors")] }, // 1 one team
  { work: [P("Too many tools"), P("Manual workarounds"), P("Scattered spreadsheets"), P("Data silos")] }, // 2 desk, east
  { work: [P("Legacy tech"), P("Disconnected systems"), P("Security gaps")] }, // 3 desk, west
  { up: [P("Unclear direction")] }, // 4 lounge: readiness check
  { up: [P("Too many opinions")] }, // 5 whiteboard: one method
  {}, // 6 proof
  {}, // 7 the arch
  {}, // 8 out into the light
];

/** What each capability stands back up, in platform.services order. */
export const SERVICE_FIXES: number[][] = [
  [P("Too many tools")],
  [P("Manual workarounds")],
  [P("Scattered spreadsheets"), P("Data silos")],
  [P("Legacy tech"), P("Disconnected systems"), P("Security gaps")],
  [P("Not enough ownership")],
];

/** Which problem each live office surface is working on (hover tips). */
export const SURFACE_FIXES: Record<string, number[]> = {
  S_screen_0: SERVICE_FIXES[0] ?? [],
  S_screen_1: SERVICE_FIXES[1] ?? [],
  S_screen_2: SERVICE_FIXES[2] ?? [],
  S_screen_3: SERVICE_FIXES[3] ?? [],
  S_screen_4: SERVICE_FIXES[4] ?? [],
  S_screen_laptop: [P("Unclear direction")],
  S_board_process: [P("Too many opinions")],
};

/** State of every problem after the office walk has reached stop `stop` (inclusive). */
export function officeStates(stop: number): PState[] {
  const s: PState[] = PROBLEMS.map(() => "down");
  OFFICE_EFFECTS.slice(0, stop + 1).forEach((e) => {
    e.work?.forEach((i) => (s[i] = "work"));
    e.up?.forEach((i) => (s[i] = "up"));
  });
  return s;
}

/** State of every problem on the stage, once capability `active` (0..4) has been reached. */
export function stageStates(active: number): PState[] {
  const s = officeStates(OFFICE_EFFECTS.length - 1);
  SERVICE_FIXES.slice(0, active + 1).forEach((list) => list.forEach((i) => (s[i] = "up")));
  return s;
}

/** Sky colour of the stage: the light the office walk steps out into. */
export const DAYLIGHT = "#c1ccd8";
