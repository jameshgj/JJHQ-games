#!/usr/bin/env bash
# save.sh "what was finished": copies the level and this job's results into the clone, commits on the work branch, pushes it
set -euo pipefail
MSG="${1:?usage: save.sh \"what was finished\"}"; B=work/critter-escape-level-17; C=/home/claude/studio; L=/home/claude/work/critter/levels/under-the-pond
cd $C; [ "$(git rev-parse --abbrev-ref HEAD)" = "$B" ] || { echo "not on $B"; exit 1; }
mkdir -p burrow/game/levels/under-the-pond
for f in blueprint.json demo.js level.json mask.bin mask.png sketch.png start_flat.jpg start.jpg; do cp $L/$f burrow/game/levels/under-the-pond/$f; done
cp /home/claude/work/out/levels11/17/PROGRESS.md burrow/levels11-tools/17/PROGRESS.md
git add -A burrow/game/levels/under-the-pond burrow/levels11-tools/17 handoff/critter-escape-level-17.md
bad=$(git diff --cached --name-only | grep -v -e '^burrow/game/levels/under-the-pond/' -e '^burrow/levels11-tools/17/' -e '^handoff/critter-escape-level-17.md$' || true)
[ -z "$bad" ] || { echo "outside the job: $bad"; git reset -q; exit 1; }
git diff --cached --quiet && { echo "nothing new"; exit 0; }
git commit -q -m "Critter Escape: Level 17: $MSG

Co-Authored-By: ${COAUTHOR:-Claude Opus 5.6} <noreply@anthropic.com>"
n=$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session || true); [ "$n" = 0 ] || { echo "a chat link is in a commit message"; exit 1; }
for t in 1 2 3; do git push -q origin $B && { git log --format='saved: %h %s' -1; exit 0; }; sleep 5; done; echo "NOT pushed"; exit 1
