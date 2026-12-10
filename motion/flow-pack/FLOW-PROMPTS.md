# Google Flow pack — ATCON scroll world

Settings for every clip: **Veo 3.1 – Quality** (Fast only for test takes), **16:9**, **8 s**, **1080p**, audio off / ignore.
Mode: **Frames to Video**. Make **2 variants**, keep the best. Download the 1080p MP4 with the exact file name shown.
Drop the files into `public/landing/raw/` and tell me — I extract the frames and wire them in.

Checklist before you keep a take: one continuous shot (no cuts) · camera smooth, never jumps · objects keep their shape and count · no text/logos appear · nothing passes through anything.

---

## 1 · `d1.mp4` — Dominoes (replaces the current hero film)
- **First frame:** `01-domino-START.jpg`
- **Last frame:** `02-domino-END.jpg`

**Prompt**
```
Static locked-off camera with a very slow, steady push-in, one continuous shot. Seamless soft-white gallery studio, five identical tall matte graphite pillars stand upright in a row. For the first two seconds nothing moves. Then the pillar furthest to the right tips over and falls onto the next one, which falls onto the next, then the next: four pillars fall one by one with an even rhythm, about one second apart, heavy and physically correct, every pillar stays rigid and identical. The fourth pillar lands against the fifth pillar, which shudders slightly but stays standing, holding the whole chain. The last second is completely still. Soft diffused light from the ceiling, soft shadows, subtle floor reflection, photoreal, cinematic, 35mm.
```
Avoid (if Flow offers a negative field): `camera tracking, camera shake, extra pillars, pillars changing size, pillars bending, the fifth pillar falling, text, logos, cuts`

---

## 2 · `o1.mp4` — Entering the office
- **First frame:** `03-office-hall-START.jpg`
- **Last frame:** none

**Prompt**
```
Smooth cinematic gimbal shot, one continuous move at walking pace: the camera glides forward through the open white double doors of the elegant Brussels townhouse hall into the bright open-plan office beyond, passing pale-oak desks where a small team works calmly, people stay natural and in soft focus, nobody looks at the camera. The camera keeps moving forward and gently curves to the right, ending facing a glass-walled meeting room at the side of the office. Herringbone oak floor, white plaster mouldings, tall windows, soft morning daylight, photoreal architectural film, 35mm.
```
Avoid: `cuts, camera stops, warped faces, people looking at camera, text, logos, signage`

👉 When you have the take you like: in Flow, open it, scrub to the **very last frame** and use **Save frame as asset** (or just send me the MP4 and I extract the frame). That frame is the start of clip 3.

---

## 3 · `o2.mp4` — Into the meeting room
- **First frame:** the last frame of `o1.mp4`
- **Last frame:** `04-meeting-table.jpg`

**Prompt**
```
Smooth cinematic gimbal shot, one continuous move: the camera continues forward, passes through the open glass door into the bright meeting room and rises slightly, settling into a high three-quarter view of the long pale-oak meeting table with navy chairs and five small sculptural objects standing in a row on the table. The room is empty and calm. Soft morning daylight from tall windows, photoreal architectural film, 35mm.
```
Avoid: `cuts, objects changing, extra objects, people, text, logos`

---

## 4 · `o3.mp4` — The table (capabilities)
- **First frame:** `04-meeting-table.jpg`
- **Last frame:** none

**Prompt**
```
Slow, perfectly smooth orbit of the camera around the meeting table, about 90 degrees to the right at the same height, constant speed, one continuous move. The five sculptural objects on the table stay completely still and keep their exact shapes: three aligned navy cubes, two interlocking brass and navy gears, a navy bar-chart model with one lime bar, a stacked white and navy server model, a clear glass globe. Empty calm meeting room, soft morning daylight moving gently across the oak, photoreal product film, 35mm.
```
Avoid: `objects moving, objects morphing, extra objects, people, text, logos, cuts`

---

### If a take fails
- Pillars glitch → regenerate with Quality, keep the prompt; if the 5th pillar falls, add “the fifth pillar never falls”.
- Office camera wanders → shorten the move: “the camera moves only a few metres forward”.
- Order to generate: 1 → 2 → 3 (needs 2's last frame) → 4. Clip 4 can be made any time.
