// Kling 4.0 jobs — see motion/PLAN-world.md. Keyframes live in motion/flow-pack/.
const LOOK = "Photoreal, cinematic, 35mm lens, soft natural light, no text, no logos, no watermark, no cuts.";

export const jobs = {
  d1: {
    duration: 8,
    frames: [
      { type: "first_frame", path: "motion/flow-pack/01-domino-START.jpg", id: "start" },
      { type: "last_frame", path: "motion/flow-pack/02-domino-END.jpg", id: "end" },
    ],
    prompt: `Start exactly on @start: a seamless soft-white gallery studio with five identical tall matte graphite pillars standing upright in one row. The camera is locked off and only pushes in very slowly and steadily for the whole shot. For the first two seconds nothing moves. Then the pillar furthest to the right tips over to the left and falls onto its neighbour, which falls onto the next, then the next: four pillars fall one after another with an even rhythm, about one second apart, heavy, rigid and physically correct. The fourth pillar lands against the fifth, leftmost pillar, which shudders slightly but stays standing and holds the whole chain. End exactly on @end and hold completely still for the last second. Exactly five pillars at all times, all identical in size and material, nothing bends, nothing passes through anything, the fifth pillar never falls, no camera shake, no tracking. ${LOOK}`,
  },
  office: {
    duration: 20,
    frames: [
      { type: "first_frame", path: "motion/flow-pack/03-office-hall-START.jpg", id: "hall" },
      { type: "last_frame", path: "motion/flow-pack/04-meeting-table.jpg", id: "table" },
    ],
    prompt: `One continuous smooth gimbal shot at walking pace, no cuts. Start exactly on @hall: the elegant Brussels townhouse entrance hall with open white double doors. The camera glides forward through the doors into the bright open-plan office, passing pale-oak desks where a small team works calmly in soft focus, nobody looks at the camera. The camera keeps moving and curves to the right towards a glass-walled meeting room, passes through its open glass door, rises slightly and settles into a high three-quarter view of the long pale-oak meeting table, ending exactly on @table with the five small sculptural objects on the table, and holds still for the last second. Same architecture throughout: white plaster mouldings, herringbone oak floor, tall windows, soft morning daylight. Objects never change shape, no extra objects, no warped faces. ${LOOK}`,
  },
};
