#!/bin/bash
# Saves Level 16: copies the level's folder from the working copy into the clone, commits it with this folder and the note, pushes the branch.
# Usage: bash save.sh "what was done"
set -e
C=/home/claude/studio; W=/home/claude/work/critter/levels/over-the-ice; B=work/critter-escape-level-16
cd $C; [ "$(git branch --show-current)" = $B ] || { echo "wrong branch"; exit 1; }
if [ -d $W ]; then mkdir -p burrow/game/levels/over-the-ice; for f in blueprint.json demo.js level.json mask.bin mask.png sketch.png start_flat.jpg start.jpg; do [ -f $W/$f ] && cp $W/$f burrow/game/levels/over-the-ice/; done; fi
git add burrow/levels11-tools/16 handoff/critter-escape-level-16.md; [ -d burrow/game/levels/over-the-ice ] && git add burrow/game/levels/over-the-ice
git diff --cached --quiet && { echo "nothing new"; exit 0; }
git commit -q -m "Level 16: $1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
n=$(git log origin/studio..HEAD --format=%B | grep -c 'Claude-Session' || true); [ "$n" = 0 ] || { echo "a commit carries a link to a chat: mend it before pushing"; exit 1; }
git push -q origin $B 2>&1 | grep -v 'moved\|new location\|^remote: *$\|JJHQ-games.git' || true; git log -1 --oneline
