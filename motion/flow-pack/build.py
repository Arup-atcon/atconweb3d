#!/usr/bin/env python3
"""Turn the Google Flow clips in public/landing/raw/ into scroll frame sequences.

  d1.mp4            -> public/landing/story/{lg 1600w}/NNN.webp + story-sm (960w)  (hero film)
  o1, o2, o3 .mp4   -> public/landing/office/{lg,sm}/NNN.webp + manifest.json      (office world)

Run:  uv run --no-project python motion/flow-pack/build.py   (or plain python3)
Frames are 24 fps. The last frame of each office clip duplicates the next clip's first, so it is dropped.
"""
from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "public/landing/raw"
FF = Path.home() / ".local/bin/ffmpeg-static"
FPS = 24


def frames(src: Path, out: Path, width: int, quality: int) -> int:
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    subprocess.run(
        [str(FF), "-y", "-loglevel", "error", "-i", str(src), "-vf", f"fps={FPS},scale={width}:-2",
         "-c:v", "libwebp", "-quality", str(quality), "-start_number", "0", str(out / "%03d.webp")],
        check=True,
    )
    return len(list(out.glob("*.webp")))


def hero() -> None:
    src = RAW / "d1.mp4"
    if not src.exists():
        print("skip hero: no d1.mp4")
        return
    n = frames(src, ROOT / "public/landing/story", 1600, 80)
    frames(src, ROOT / "public/landing/story-sm", 960, 74)
    print(f"hero: {n} frames ({n / FPS:.2f}s) -> update FRAMES / FILM_SECONDS / FALLS in _ti/Hero.tsx")


def office() -> None:
    single = RAW / "office.mp4"
    clips = [single] if single.exists() else [RAW / f"o{i}.mp4" for i in (1, 2, 3)]
    have = [c for c in clips if c.exists()]
    if not have:
        print("skip office: no o1/o2/o3.mp4")
        return
    base = ROOT / "public/landing/office"
    manifest: dict = {"frames": 0, "clips": []}
    for size, width, q in (("lg", 1600, 80), ("sm", 960, 74)):
        out = base / size
        if out.exists():
            shutil.rmtree(out)
        out.mkdir(parents=True)
        idx = 0
        clips_meta = []
        for k, clip in enumerate(have):
            tmp = base / f"_tmp_{size}"
            n = frames(clip, tmp, width, q)
            files = sorted(tmp.glob("*.webp"))
            if k < len(have) - 1:
                files = files[:-1]  # shared join frame
            start = idx
            for f in files:
                f.rename(out / f"{idx:03d}.webp")
                idx += 1
            shutil.rmtree(tmp)
            clips_meta.append({"name": clip.stem, "start": start, "end": idx - 1})
        manifest = {"frames": idx, "clips": clips_meta}
    (base / "manifest.json").write_text(json.dumps(manifest, indent=2))
    print(f"office: {manifest['frames']} frames, clips {[c['name'] for c in manifest['clips']]}")


if __name__ == "__main__":
    hero()
    office()
