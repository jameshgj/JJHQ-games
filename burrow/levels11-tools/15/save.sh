#!/usr/bin/env bash
# save.sh "what was finished"   copies this level's files and this folder into the clone, commits them on the work branch, pushes.
# The co-author line names the model that did the work: COAUTHOR="Claude Sonnet 5.6" save.sh "..." for a Sonnet helper.
# Not copied: try/, run/, *.log, files over 3 MB. Never touches any other branch or file.
set -euo pipefail; exec 9>/tmp/claude-0/save15.lock; flock 9      # one save at a time
MSG="${1:?usage: save.sh \"what was finished\"}"; B=work/critter-escape-level-15; C=/home/claude/studio; W=/home/claude/work/out/L15/tools; L=/home/claude/work/critter/levels/waiting-pit
cd "$C"; [ "$(git rev-parse --abbrev-ref HEAD)" = "$B" ] || { echo "the clone is not on $B; nothing saved"; exit 1; }
mkdir -p burrow/game/levels/waiting-pit burrow/levels11-tools/15
for f in blueprint.json demo.js level.json mask.bin mask.png sketch.png start_flat.jpg start.jpg; do [ -f "$L/$f" ] && cp "$L/$f" burrow/game/levels/waiting-pit/; done
rsync -a --delete --exclude 'try/' --exclude 'run/' --exclude 'node_modules/' --exclude '*.log' --max-size=3m "$W/" burrow/levels11-tools/15/ 2>/dev/null || (cd "$W" && find . -type f -not -path './try/*' -not -path './run/*' -not -name '*.log' -size -3000k -exec cp --parents {} "$C/burrow/levels11-tools/15/" \;)
git add -A burrow/game/levels/waiting-pit burrow/levels11-tools/15 handoff/critter-escape-level-15.md
git diff --cached --quiet && { echo "nothing new to save"; exit 0; }
bad=$(git diff --cached --name-only | grep -v -e '^burrow/game/levels/waiting-pit/' -e '^burrow/levels11-tools/15/' -e '^handoff/critter-escape-level-15.md$' || true)
[ -z "$bad" ] || { echo "files outside the job are staged, nothing committed: $bad"; git reset -q; exit 1; }
git commit -q -m "Critter Escape: Level 15: $MSG

Co-Authored-By: ${COAUTHOR:-Claude Opus 5.6} <noreply@anthropic.com>"
[ "$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session || true)" = 0 ] || { echo "a commit carries a link to the chat: not pushed"; exit 1; }
for t in 1 2 3 4; do git push -q -u origin "$B" && { echo "saved and pushed: $(git log --format='%h %s' -1)"; exit 0; }; sleep $((2**t)); done
echo "committed but NOT pushed"; exit 1
