#!/bin/sh
# Demo film of the 3D Engineering Cutaway style: picture, sound, final file.
# usage: sh build.sh        (writes to $OUT, default ../out next to this folder)
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE/../out}
mkdir -p "$OUT"
cd "$LIB"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers 3 --out "$OUT/video.mp4"
node core/render/events.mjs "$HERE" --out "$OUT/events.json"
.venv/bin/python "$HERE/mix.py" "$LIB" "$OUT/events.json" "$OUT/mix.wav"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/test.mp4" 30 0
echo "film: $OUT/test.mp4"
