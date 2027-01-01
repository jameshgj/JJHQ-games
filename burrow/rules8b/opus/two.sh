#!/bin/bash
# run a script with the rules now (words) as new and those I checked before (game_after) as old
export NEW=/home/claude/work/out/rules8/words OLD=/home/claude/work/out/rules8/game_after; exec nice -n 12 timeout ${T:-100} node "$@"
