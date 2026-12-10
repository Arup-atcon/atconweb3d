#!/usr/bin/env python3
"""Office film → scroll frames with even visual pacing.

Crops the Kling watermarks, measures how much each frame changes, then keeps N frames
spaced evenly in *visual change* (static stretches collapse, moving stretches keep detail).
Writes public/landing/office/{lg,sm}/NNN.webp + manifest.json.

  uv run --no-project --with numpy python motion/flow-pack/office.py [N]
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
import os as _os
# FILM=hero reuses this for the hero flythrough (raw/d1.mp4 -> landing/hero).
FILM = _os.environ.get("FILM", "office")
SRC = ROOT / ("public/landing/raw/d1.mp4" if FILM == "hero" else "public/landing/raw/office.mp4")
OUT = ROOT / f"public/landing/{FILM}"
FF = str(Path.home() / ".local/bin/ffmpeg-static")
import os
# Removes the corner watermarks of Kling app downloads (1280×716 source). OFFICE_CROP=none for clean downloads.
CROP = "null" if os.environ.get("OFFICE_CROP") == "none" else "crop=1087:608:96:60"
N = int(sys.argv[1]) if len(sys.argv) > 1 else 170

# 1) per-frame change on 96×54 greyscale thumbnails
w, h = 96, 54
raw = subprocess.run(
    [FF, "-loglevel", "error", "-i", str(SRC), "-vf", f"{CROP},scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
    check=True, capture_output=True,
).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
diff = np.r_[0, np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))]
diff = np.maximum(diff, np.percentile(diff[1:], 20) * 0.25)  # static still advances a little
cum = np.cumsum(diff)
cum /= cum[-1]
pick = sorted({int(np.searchsorted(cum, t)) for t in np.linspace(0, 1, N)} | {0, len(frames) - 1})
print(f"source {len(frames)} frames → keep {len(pick)}")

# 2) export all frames once per size, then keep the picked ones
for size, width, q in (("lg", 1600, 80), ("sm", 960, 74)):
    tmp = OUT / f"_all_{size}"
    dst = OUT / size
    for d in (tmp, dst):
        if d.exists():
            shutil.rmtree(d)
        d.mkdir(parents=True)
    subprocess.run(
        [FF, "-y", "-loglevel", "error", "-i", str(SRC), "-vf", f"{CROP},scale={width}:-2",
         "-c:v", "libwebp", "-quality", str(q), "-start_number", "0", str(tmp / "%03d.webp")],
        check=True,
    )
    for k, i in enumerate(pick):
        (tmp / f"{i:03d}.webp").rename(dst / f"{k:03d}.webp")
    shutil.rmtree(tmp)

# Source time of each kept frame, so overlays can be keyed to moments in the film.
manifest = {
    "frames": len(pick),
    "clips": [{"name": FILM, "start": 0, "end": len(pick) - 1}],
    "sourceSeconds": [round(i / 24, 3) for i in pick],
}
(OUT / "manifest.json").write_text(json.dumps(manifest))
size = sum(f.stat().st_size for f in (OUT / "lg").glob("*.webp")) / 1e6
size_sm = sum(f.stat().st_size for f in (OUT / "sm").glob("*.webp")) / 1e6
print(f"lg {size:.1f} MB · sm {size_sm:.1f} MB")
