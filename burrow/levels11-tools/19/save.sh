#!/bin/bash
# Copies Level 19's folder into the clone, commits and pushes this branch. usage: bash save.sh "message"
set -e
C=/home/claude/studio; W=/home/claude/work/critter
mkdir -p $C/burrow/game/levels/long-winter
cp $W/levels/long-winter/start.jpg $W/levels/long-winter/start_flat.jpg
cp $W/levels/long-winter/{blueprint.json,demo.js,level.json,mask.bin,mask.png,sketch.png,start_flat.jpg,start.jpg} $C/burrow/game/levels/long-winter/
cd $C && git add burrow/game/levels/long-winter burrow/levels11-tools/19 handoff/critter-escape-level-19.md
git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" || true
test "$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session)" = 0 || { echo "a chat link is in a commit message: not pushed"; exit 1; }
git push -q origin work/critter-escape-level-19 2>&1 | grep -v "remote:" || true
git status -sb | head -1; git log --oneline -1 | cat
