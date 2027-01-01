#!/usr/bin/env bash
# copies this level's folder into the clone, commits this job's files only and pushes the work branch:  bash save.sh "message"
set -e
S=/home/claude/studio; L=step-by-step; C=/home/claude/work/critter/levels/$L
cp $C/start.jpg $C/start_flat.jpg
mkdir -p $S/burrow/game/levels/$L && cp $C/{blueprint.json,demo.js,level.json,mask.bin,mask.png,sketch.png,start.jpg,start_flat.jpg} $S/burrow/game/levels/$L/
cd $S && test "$(git branch --show-current)" = work/critter-escape-level-13
git add burrow/game/levels/$L burrow/levels11-tools/13 handoff/critter-escape-level-13.md
git diff --cached --quiet || git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
test "$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session)" = 0
git push -q -u origin work/critter-escape-level-13 2>&1 | grep -v 'moved\|new location\|JJHQ-games.git\|^remote: *$' || true
git log -1 --format='pushed %h %s'; git status --short | head -5
