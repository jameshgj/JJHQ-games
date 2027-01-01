#!/usr/bin/env bash
# build.sh [key=value ...]: the blueprint, the level's files and the solution, in the working game
set -e; H=$(dirname "$(readlink -f "$0")"); L=/home/claude/work/critter/levels/under-the-pond
python3 $H/gen17.py $L "$@"; cd /home/claude/work/critter; python3 tools/blueprint.py levels/under-the-pond >/dev/null
cp $H/demo.js $L/demo.js; cp $L/start.jpg $L/start_flat.jpg
