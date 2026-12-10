# ATCON hero — video prompt pack

Story: problems fall like dominoes → ATCON's Λ right leg catches the last one → logo reveal → the work (café, meeting, office).
All clips: **16:9, 8 s, 1080p, no audio needed, one continuous shot (no cuts)** — they are scrubbed by scroll, so steady, continuous camera motion matters more than action.

Reference image: `motion/flow-refs/atcon-mark-ref.png` (the real mark: long graphite left leg, shorter separate right leg with mint → lime → cobalt → navy gradient).

Save downloads as `public/landing/raw/s1.mp4` … `s6.mp4`.

## Flow workflow
1. **Make the start frame first** (Flow image, cheap): paste the *Still* prompt. For S2/S3 add `atcon-mark-ref.png` as an ingredient/reference.
2. Re-roll the still until it is right — fixing a still is cheap, fixing video is not.
3. **Frames to Video**: start frame = the approved still (S3 also end frame), paste the *Motion* prompt.
4. Generate 2 variants, keep the best, upscale to 1080p.

## Shared style (already included in every prompt below)
> Light cinematic product film. Seamless soft-white and pale-grey studio, large diffused softbox key light from top left, gentle soft shadows, subtle floor reflection, shallow depth of field, 35mm anamorphic look, clean premium tech aesthetic, colour accents only lime #EBFF39 and cobalt blue #0065ED, photoreal, no text, no logos, no people unless stated.

---

## S1 — The fall (problems topple)
**Still:**
A long winding line of tall matte white and graphite dominoes standing on a seamless pale-grey studio floor, receding into soft white haze, low camera at domino height, one domino near the front edged in a thin lime line. Light cinematic product film, large diffused softbox key light from top left, soft shadows, subtle floor reflection, shallow depth of field, 35mm anamorphic look, photoreal, no text, no logos, no people.

**Motion:**
The dominoes topple one after another in a smooth chain reaction travelling toward the camera, each impact crisp and physically correct, slow-motion feel. Camera tracks slowly backward at domino height, staying ahead of the falling wave. One continuous shot, no cuts. Light cinematic product film, soft-white studio, diffused softbox light, soft shadows, subtle reflections, shallow depth of field, photoreal, no text, no logos, no people.

> Labels ("Too many tools", "Too many vendors"…) are added by the website on top — do not ask the model for text.

## S2 — The catch
**Still** (ingredient: `atcon-mark-ref.png`):
A tall architectural sculpture shaped exactly like the reference logo stands on a seamless pale-grey studio floor: the left leg a long slanted bar of matte graphite, the right leg a shorter separate slanted bar of polished glass with an internal gradient from mint to lime to cobalt blue to deep navy. In front of it, the last few matte graphite dominoes of a fallen chain, one still standing and tilting toward the glass leg. Camera low, three-quarter view. Light cinematic product film, diffused softbox light from top left, soft shadows, subtle floor reflection, shallow depth of field, photoreal, no text.

**Motion:**
The last domino tips over and falls onto the glass right leg of the sculpture, which catches it cleanly and holds it at a steady angle; the domino stops, nothing else falls. A soft wave of lime-to-cobalt light passes up through the glass leg at the moment of contact. Camera slowly pushes in and arcs slightly to the right. One continuous shot, no cuts. Light cinematic product film, soft-white studio, soft shadows, subtle reflections, photoreal, no text.

## S3 — Logo reveal
**Start still** (ingredient: `atcon-mark-ref.png`):
Extreme close-up of polished glass with an internal gradient from mint to lime to cobalt blue to deep navy, soft highlights rolling across its bevelled edge, seamless soft-white background, shallow depth of field, light cinematic product film, photoreal, no text.

**End still** (ingredient: `atcon-mark-ref.png`):
Front-on, centred view of a sculpture shaped exactly like the reference logo on a seamless soft-white studio floor: long slanted matte graphite left leg, shorter separate slanted glass right leg with mint-lime-cobalt-navy gradient, generous empty space around it, soft shadow beneath, subtle floor reflection, light cinematic product film, photoreal, no text.

**Motion** (start + end frames):
Camera starts in an extreme close-up on the gradient glass and pulls back smoothly while arcing to a front-on view, revealing the full sculpture centred in frame. Slow, elegant, decelerating into the final position and holding still for the last second. One continuous shot, no cuts. Soft-white studio, diffused light, soft shadows, photoreal, no text.

## S4 — European café
**Still:**
A bright European café terrace in the morning, Lisbon/Amsterdam feel: marble bistro table with two laptops and espresso cups, two business people in smart casual clothes mid-conversation, one pointing at a laptop screen showing a clean dashboard, warm natural daylight, white and pale stone architecture, soft greenery, shallow depth of field, light cinematic, photoreal, colour accents lime and cobalt in small details, no readable text, no logos.

**Motion:**
Camera slowly orbits around the table about 90 degrees at seated eye level, constant speed, smooth gimbal move. The people talk naturally, small gestures, one nods and smiles. Background passers-by softly blurred. One continuous shot, no cuts. Light cinematic, warm daylight, shallow depth of field, photoreal, no readable text, no logos.

## S5 — Meeting room
**Still:**
A modern light meeting room with floor-to-ceiling windows over a European city, pale oak table, four people of mixed ages and backgrounds in a workshop session, sticky notes and a large screen with an abstract flow diagram in cobalt and lime, soft overcast daylight, white walls, light cinematic, shallow depth of field, photoreal, no readable text, no logos.

**Motion:**
Camera slowly orbits around the meeting table about 90 degrees, slightly above eye level, constant speed, smooth. One person stands and moves a sticky note on the glass wall while others lean in and react. One continuous shot, no cuts. Light cinematic, soft daylight, shallow depth of field, photoreal, no readable text, no logos.

## S6 — Office / delivery
**Still:**
A calm, bright open-plan office in Europe with large windows, white and pale-oak furniture, plants, a small team at desks with large monitors showing clean code and dashboards in cobalt and lime, one person at a standing desk, soft daylight, light cinematic, shallow depth of field, photoreal, no readable text, no logos.

**Motion:**
Camera glides slowly forward between the desks and arcs around the standing-desk worker about 60 degrees, constant speed, smooth dolly move. People work, type, and one turns to a colleague and smiles. One continuous shot, no cuts. Light cinematic, soft daylight, shallow depth of field, photoreal, no readable text, no logos.

---

## Local (Wan 2.2 via mlx-video / Draw Things) — S4–S6 fallback
Use the S4–S6 *Motion* prompts above as-is with the approved still as the I2V start image.
**Negative prompt (all):**
`text, letters, watermark, logo, subtitles, cuts, scene change, jitter, flicker, warped faces, extra fingers, deformed hands, distorted limbs, low quality, oversaturated, dark, night`

## Checklist per clip before saving
- one continuous shot, no cut, no jump
- camera never stops mid-clip (except S3 final hold)
- no garbled text or fake logos visible
- the Λ shape in S2/S3 matches the reference (long left leg, short separate right leg)
