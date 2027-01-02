#!/bin/bash
# writes the blueprint (with any key=value), builds the level, plays the solution. usage: bash mk.sh [key=value ...]
cd /home/claude/work/critter && python3 /home/claude/studio/burrow/levels11-tools/19/gen19.py levels/long-winter "$@" && python3 tools/blueprint.py levels/long-winter && node tests/sim.mjs long-winter
