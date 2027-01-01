#!/usr/bin/env bash
# save.sh "what was finished"
# Copies Level 10's own files and this folder's scripts, tables and notes into the git clone, commits them on the
# work branch and pushes it. Run it after every finished step: the machine is throwaway, and what is not pushed
# does not exist. It never touches any other branch, and it copies nothing but this level and this folder.
# The co-author line names the model that did the work: set COAUTHOR="Claude <model>" (default: the builder helper's).
# Not copied: try/, run/, before/ (the level as it was is in git already), node_modules, *.log, files over 5 MB.
set -euo pipefail
MSG="${1:?usage: save.sh \"what was finished\"}"
BRANCH=work/critter-escape-level-10
CLONE=/home/claude/studio
L10=/home/claude/work/out/levels6/L10
LIVE=/home/claude/work/critter/levels/home-before-dark
cd "$CLONE"
[ "$(git rev-parse --abbrev-ref HEAD)" = "$BRANCH" ] || { echo "save.sh: the clone is not on $BRANCH; nothing saved"; exit 1; }
mkdir -p burrow/game/levels/home-before-dark burrow/levels6-tools/L10
for f in blueprint.json demo.js level.json mask.bin mask.png sketch.png start_flat.jpg start.jpg; do
  [ -f "$LIVE/$f" ] && cp "$LIVE/$f" "burrow/game/levels/home-before-dark/$f"
done
# this folder: top-level files and small sub-folders, without the scratch ones
( cd "$L10" && find . -type f \
    -not -path './try/*' -not -path './run/*' -not -path './before/*' -not -path '*/node_modules/*' \
    -not -path './scratch/*' -not -name '*.log' -not -name '*.done' -not -name '*.err' -size -5000k -print0 ) \
  | while IFS= read -r -d '' f; do
      mkdir -p "burrow/levels6-tools/L10/$(dirname "$f")"
      cp "$L10/$f" "burrow/levels6-tools/L10/$f"
    done
# a file that has gone from this folder (moved or deleted) goes from the clone too
( cd burrow/levels6-tools/L10 && find . -type f -print0 ) | while IFS= read -r -d '' f; do
  [ -e "$L10/$f" ] || rm -f "burrow/levels6-tools/L10/$f"
done
git add -A burrow/game/levels/home-before-dark burrow/levels6-tools/L10 handoff
if git diff --cached --quiet; then echo "save.sh: nothing new to save"; exit 0; fi
# only this level, this folder and the handoff note may be in the commit
bad=$(git diff --cached --name-only | grep -v -e '^burrow/game/levels/home-before-dark/' -e '^burrow/levels6-tools/L10/' -e '^handoff/critter-escape-level-10.md$' || true)
[ -z "$bad" ] || { echo "save.sh: files outside the job are staged, nothing committed:"; echo "$bad"; git reset -q; exit 1; }
git commit -q -m "Critter Escape: Level 10: $MSG

Co-Authored-By: ${COAUTHOR:-Claude Sonnet 5.6} <noreply@anthropic.com>"
# WORKERS.md: no link to a chat in a commit message (this repository is public). Nothing is pushed if one is found.
if [ "$(git log 8d29ac9..HEAD --format=%B | grep -c 'Claude-Session' || true)" != "0" ]; then
  echo "save.sh: a commit message holds a Claude-Session line; NOT pushed. Write the message again without it."; exit 1
fi
for try in 1 2 3; do
  if git push -q origin "$BRANCH"; then echo "save.sh: saved and pushed: $(git log --format='%h %s' -1)"; exit 0; fi
  echo "save.sh: push failed, try $try of 3"; sleep 5
done
echo "save.sh: committed but NOT pushed"; exit 1
