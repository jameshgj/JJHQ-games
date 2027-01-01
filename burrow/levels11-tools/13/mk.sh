#!/usr/bin/env bash
# builds the level in the working copy from gen13.py and its key=value arguments
set -e
L=/home/claude/work/critter/levels/step-by-step; mkdir -p $L
python3 "$(dirname "$0")/gen13.py" $L "$@"
cd /home/claude/work/critter && python3 tools/blueprint.py levels/step-by-step
[ -f $L/door.webp ] || true
