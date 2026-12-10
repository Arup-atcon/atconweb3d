# ATCON scroll world — plan (2026-12-10)

Goal: wlt.design / baptistebouault.com level. The page scrolls through **one continuous filmed world** instead of separate sections:
opening domino film → navy "Here comes ATCON" (code, approved) → camera enters ATCON's European office → into the meeting room → orbit of the meeting table where the five capabilities sit as objects, labelled live by the site.

## Rules learned from earlier takes (why the first film was not perfect)
1. **Camera nearly still** during physical action. Tracking + falling bodies = glitches. Only a slow push-in.
2. **Start and end keyframe for every clip, generated from the same reference** (same lens, height, light). End frame of clip N = start frame of clip N+1 (extracted from the video, free), so clips join with no cut.
3. **Nothing the model can't do:** no logo assembly, no text, no people in shots that the camera orbits closely (faces warp).
4. Holds: 1.5 s still at the start (headline types) and 1 s at the end (scroll handover).
5. Approve **stills first** (7–11 cr), spend on video only after approval.

## Chapter 1 — Dominoes, remade (replaces current 4.4 s film)
- **D1 start:** five identical matte graphite pillars upright (existing approved `keys/k1.png`, 2K).
- **D1 end (new still):** pillars 1–4 fallen in a chain, the 4th resting against the 5th; the **5th still stands** — "your business is next".
- **Motion:** hold 1.5 s → pillars fall one by one with even beats → 4th hits the 5th, which wobbles and holds → hold. Static camera, slow push-in.
- Model: Veo 3.1 quality, 8 s, 1080p, no audio. Scrubbed as ~190 WebP frames (24 fps × 8 s) → twice as smooth and long as now.

## Chapter 2 — The office (after the navy ATCON chapter)
Style: Brussels townhouse turned modern office — tall Haussmann windows, herringbone oak floor, white walls with mouldings, navy and pale-oak furniture, plants, soft morning daylight. Brand accents only navy/blue, lime as one tiny detail.
| Clip | Start frame | Motion | End frame |
|---|---|---|---|
| O1 | Entrance hall, view through open double doors to the bright office | Camera glides forward through the doors into the open-plan office, people working at a distance | Open office wide, glass meeting room visible ahead |
| O2 | = O1 last frame | Camera arcs towards the glass meeting room and passes through its open glass door | Inside the meeting room, table in centre |
| O3 | Meeting table, 3/4 high angle, five objects on the oak table | Slow 120° orbit around the table, objects stay perfectly still | Opposite side of the table |

**The table "shows things":** five sculptural objects matching the capabilities panel — three aligned blocks (Simplify), two meshing brass-and-navy gears (Automate), a bar-chart model with one lime bar (Data), a stacked server model (Scale), a glass globe (Embed). While O3 is scrubbed, the site draws a lime tracking box + label on each object in turn (same HUD as the capabilities panel) and the copy for that capability appears.

## Site integration (code, no credits)
- Generic `ScrollFilm` (from the Hero player): multiple clips joined into one frame sequence, coarse-to-fine loading, per-chapter overlays and hotspots keyed to frame ranges.
- Order: Hero (D1) → Here comes ATCON → **Office world (O1–O3, pinned ~600svh)** with capability hotspots → rest of page.
- Mobile: 960 px frame set; reduced motion: one still per chapter.

## Budget (Runway credits)
| Item | Fast | Quality |
|---|---|---|
| Look stills (3, 1K) — **now** | 21 | 21 |
| Final keyframes (4, 2K) | 44 | 44 |
| D1 video 8 s | 80 | 160 |
| O1–O3 videos 3 × 8 s | 240 | 480 |
| Retake reserve (1 clip) | 80 | 160 |
| **Total** | **~465** | **~865** |
Balance before this plan: 101. Video needs a top-up — or generate the clips in Google Flow (Veo 3.1, included with Google AI Pro) using these keyframes and prompts; drop MP4s into `public/landing/raw/` and the site pipeline does the rest.
