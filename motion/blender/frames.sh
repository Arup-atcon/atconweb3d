#!/usr/bin/env bash
# Turn the Blender hero render into the scroll-scrubbed frame sets used by _ti/Hero.tsx.
# Keeps every second frame of the 360-frame, 30 fps render (180 frames), as webp.
#   motion/blender/frames.sh <render.mp4>
set -euo pipefail
SRC="${1:?usage: frames.sh <render.mp4>}"
FF="${FFMPEG:-$HOME/.local/bin/ffmpeg-static}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$ROOT/public/landing/hero"
rm -rf "$OUT/lg" "$OUT/sm"
mkdir -p "$OUT/lg" "$OUT/sm"
"$FF" -v error -i "$SRC" -vf "select='not(mod(n\,2))',scale=1280:-2:flags=lanczos" -fps_mode passthrough \
  -c:v libwebp -quality 82 -start_number 0 "$OUT/lg/%03d.webp"
"$FF" -v error -i "$SRC" -vf "select='not(mod(n\,2))',scale=720:-2:flags=lanczos" -fps_mode passthrough \
  -c:v libwebp -quality 74 -start_number 0 "$OUT/sm/%03d.webp"
echo "lg: $(ls "$OUT/lg" | wc -l | tr -d ' ') frames, sm: $(ls "$OUT/sm" | wc -l | tr -d ' ') frames"
du -sh "$OUT/lg" "$OUT/sm"
