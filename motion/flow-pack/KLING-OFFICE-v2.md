# Kling: office walk-through v2 (20 s, 1080p, 16:9, no audio)

The website scrubs this video with scroll, so **every second needs something to look at**.
v1 drifted slowly with only a start and an end frame. v2 has a beat every 2–3 s and
middle frames that lock the route.

## Frames to upload (Kling 4.0 image-to-video, "Multi-frame" / key frames)

| Slot | File | Time |
|---|---|---|
| First frame | `03-office-hall-START.jpg` | 0 s |
| Middle frame | `05-mid-studio-doors.jpg` | 5 s |
| Middle frame | `06-mid-team-floor.jpg` | 10 s |
| Middle frame | `07-mid-glass-room.jpg` | 15 s |
| Last frame | `04-meeting-table.jpg` | 20 s |

## Prompt (paste as is)

```
One continuous handheld-gimbal shot, no cuts, eye level 150 cm, steady forward walking pace with gentle natural sway. A bright, premium Brussels Haussmann-style office: white wall panelling, ornate ceiling mouldings, oak herringbone floor, tall French windows with soft overcast daylight. Photoreal, 35mm lens, shallow depth of field, crisp detail, calm editorial colour grade (whites, warm oak, deep navy upholstery, a single lime-green accent).

0–2 s: Start in the entrance hall facing tall double doors. The doors are swung fully open by two hands just out of frame; light floods in. The camera begins to move forward.
2–5 s: Pass through the doors. A potted fiddle-leaf fig slides past the left edge of the frame and a navy sofa with a lime cushion slides past on the right. Dust motes catch the window light.
5–7 s: Studio corridor. On the left wall, a large whiteboard covered in a hand-drawn process map with sticky notes. A woman in a cream sweater steps out of frame on the right, carrying a laptop and coffee cup.
7–10 s: The camera curves gently right onto the team floor: a long oak desk with eight people working on laptops. A man in a navy suit stands at the head of the desk and points at a monitor showing a blue bar chart, and two colleagues lean in. Someone laughs.
10–12 s: Track along the desk at shoulder height. Parallax between foreground plants, laptops and people. A woman in a grey sweater looks up and smiles briefly at the camera, then goes back to work.
12–15 s: Pan right toward a glass-walled meeting room. Reflections slide across the glass. A colleague holds the glass door open and the camera passes through.
15–18 s: Inside the meeting room: a long oak table with navy chairs. On the table, left to right, sit five small sculptural desk objects: three navy cubes in a row, two interlocking gears (brass and navy), a stepped navy bar chart with one tall lime-green bar, a stack of white-and-navy striped blocks, and a clear glass sphere on a navy base. The camera slows and lowers slightly.
18–20 s: Slow settle to a stop on the composition of the final frame. Hold almost still for the last second (tiny breathing motion only).

Keep the architecture and the objects consistent throughout. No text, no logos, no signage, no screens with readable words, no camera shake, no morphing, no extra limbs, no fast whip pans.
```

## Negative prompt (if the field exists)

```
cuts, scene change, text, letters, logo, watermark, fisheye, warping walls, flicker, morphing people, crowds, dark lighting, night, cartoon, CGI look, oversaturated
```

## Settings

- Model: **Kling 4.0** (or the newest "Master" model), Professional mode, 1080p, 20 s, 16:9.
- Creativity / CFG: medium-low (0.4–0.5) so it follows the key frames.
- **Download without the watermark** (paid plan). v1 had corner watermarks that we cropped out, which cost resolution.

## After download

Save it as `public/landing/raw/office.mp4` (the Desktop `SAVE-VIDEOS-HERE` shortcut), then:

```
OFFICE_CROP=none uv run --no-project --with numpy motion/flow-pack/office.py   # clean download
uv run --no-project --with numpy motion/flow-pack/office.py                     # watermarked: crops the corners
```

The site's beats are keyed to frame indices in `OfficeWorld.tsx` (`ROOMS`, `STEP_FRAMES`, `TRACKS`, `SPOTS`).
Re-measure them after any new video.
