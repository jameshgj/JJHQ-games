#!/usr/bin/env bash
# save.sh "what was finished": copies this level's folder and this job's scripts and tables into the clone, commits them on
# the work branch and pushes it. Nothing else is ever in the commit. No link to a chat goes into the message (WORKERS.md).
set -euo pipefail
MSG="${1:?usage: save.sh \"what was finished\"}"
BRANCH=work/critter-escape-level-18
CLONE=/home/claude/studio; OUT=/home/claude/work/out/level18; LIVE=/home/claude/work/critter/levels/both-sides
cd "$CLONE"
[ "$(git rev-parse --abbrev-ref HEAD)" = "$BRANCH" ] || { echo "not on $BRANCH; nothing saved"; exit 1; }
mkdir -p burrow/game/levels/both-sides burrow/levels11-tools/18
for f in blueprint.json demo.js level.json mask.bin mask.png sketch.png start_flat.jpg start.jpg; do
  if [ -f "$LIVE/$f" ]; then cp "$LIVE/$f" "burrow/game/levels/both-sides/$f"; fi
done
( cd "$OUT" && find . -type f -not -path './scratch/*' -not -path './run/*' -not -path '*/node_modules/*' -not -name '*.log' \
    -not -name '*.err' -not -name 'package-lock.json' -size -4000k -print0 ) | while IFS= read -r -d '' f; do
  mkdir -p "burrow/levels11-tools/18/$(dirname "$f")"; cp "$OUT/$f" "burrow/levels11-tools/18/$f"; done
git add -A burrow/game/levels/both-sides burrow/levels11-tools/18 handoff/critter-escape-level-18.md
if git diff --cached --quiet; then echo "nothing new to save"; exit 0; fi
bad=$(git diff --cached --name-only | grep -v -e '^burrow/game/levels/both-sides/' -e '^burrow/levels11-tools/18/' -e '^handoff/critter-escape-level-18.md$' || true)
[ -z "$bad" ] || { echo "files outside the job are staged, nothing committed:"; echo "$bad"; git reset -q; exit 1; }
git commit -q -m "Critter Escape: Level 18: $MSG

Co-Authored-By: ${COAUTHOR:-Claude Opus 5.6} <noreply@anthropic.com>"
[ "$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session || true)" = 0 ] || { echo "a chat link is in a commit message: not pushed"; exit 1; }
for try in 1 2 3; do
  if git push -q -u origin "$BRANCH"; then echo "saved and pushed: $(git log --format='%h %s' -1)"; exit 0; fi
  echo "push failed, try $try of 3"; sleep 5
done
echo "committed but NOT pushed"; exit 1
