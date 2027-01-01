#!/bin/sh
# Makes picture 56 again. usage: sh make56.sh <out.jpg>
# The eighth tile is thump.png beside this script (python3 cut_thump.py <frame.png>); the stand-in is cut if it is missing.
set -e
[ -n "$1" ] || { echo "usage: sh make56.sh <out.jpg>" >&2; exit 2; }
out=$(realpath -m "$1"); cd "$(dirname "$0")"
[ -f thump.png ] || python3 cut_thump.py
python3 - <<'PY'
from PIL import Image
s = Image.new("RGBA", (960, 120), (0, 0, 0, 0))
s.paste(Image.open("/home/claude/studio/burrow/game/assets/jobs.webp").convert("RGBA"), (0, 0))
t = Image.open("thump.png").convert("RGBA"); assert t.size == (120, 120), t.size
s.paste(t, (840, 0)); s.save("jobs8.png")
PY
mkdir -p "$(dirname "$out")"
node shoot.js "$out"
