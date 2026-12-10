# Kling: hero v2, "Chain reaction → The catch" (20 s, 1080p, 16:9, no audio)

The site scrubs this video with scroll, so something happens every 2–3 s.
**No logo in the video.** The site places the official ATCON SVG over the final frames, so it is pixel-exact.

## Frames to upload (Kling 4.0 image-to-video, multi-frame / key frames)

| Slot | File | Time |
|---|---|---|
| First frame | `08-hero-START.jpg` | 0 s |
| Middle frame | `10-hero-MIDDLE-catch.jpg` | 11 s |
| Last frame | `11-hero-END.jpg` | 20 s |

`09-hero-impact-optional.jpg` is **not** a key frame: its fall order differs from the catch frame.
Use it only as a style reference if Kling offers one, or as a poster.

## Prompt (paste as is)

```
One continuous cinematic shot, no cuts. A vast dark navy studio with a polished concrete floor, low haze, and five tall matte navy-black monoliths standing in a diagonal row, each edged by an electric-blue rim light. Photoreal, ARRI Alexa, 35mm anamorphic, shallow depth of field, premium and restrained.

0–3 s: Total stillness. The camera pushes in very slowly at knee height. Haze drifts through the blue rim light, and tiny dust particles float.
3–5 s: The farthest monolith at the back right tips over and strikes the next one. A burst of fine grey dust explodes at the impact point and catches the blue light. Speed ramp into slow motion on the impact.
5–7 s: The chain reaction travels toward the camera. The second monolith falls onto the third, with another dust burst and small debris skipping across the floor. The camera starts a slow orbit to the right.
7–9 s: The third falls onto the fourth, the heaviest impact: a shockwave ripples through the haze, dust plumes rise, and debris hangs in the air in extreme slow motion.
9–11 s: The front monolith, closest to the camera, begins to tip. At the last moment, a single thin beam of intensely bright light snaps in horizontally from the left, gradient from pale mint to lime yellow to electric blue, and catches it mid-fall. The monolith freezes, tilted, braced by the beam. The dust stops in mid-air.
11–13 s: A beat of suspended time. The beam hums with light, reflections glow green and blue on the floor, and the camera drifts slightly closer.
13–17 s: Rewind: everything flows backwards with clean precision. The dust is pulled back into the impact points, and the fallen monoliths rise back up one by one into place, from front to back. The beam slides down to the floor and turns into a thin glowing line of light along the base of the row.
17–20 s: The camera rises and widens slowly. All five monoliths stand perfectly upright and evenly spaced, connected by the glowing gradient line at their base. The haze clears. Hold almost still for the last second.

Keep the monoliths identical, solid and rigid throughout (they never bend or melt). No text, no letters, no logos, no people.
```

## Negative prompt

```
text, letters, logo, watermark, people, hands, bending objects, melting, morphing shapes, extra monoliths, cuts, scene change, flicker, camera shake, cartoon, low detail, overexposed
```

## Settings

- Kling 4.0 (or newest Master), **Professional**, 1080p, **20 s**, 16:9, creativity about 0.4.
- Download **without the watermark**.
- Make 2 takes if credits allow; the falls and the rewind are the hardest part, so pick the cleaner one.

## After download

Save it as `public/landing/raw/d1.mp4` (Desktop `SAVE-VIDEOS-HERE`) and tell Claude. Claude then:
- Cuts frames and evens out the pacing.
- Switches the hero to the dark film.
- Pins the problem labels ("Too many tools" …) to each pillar as it falls, with an impact flash on each hit.
- At the catch, wipes in the official ATCON logo along the beam ("Here comes ATCON").
- At the end, the five standing pillars hand over to the capabilities.
