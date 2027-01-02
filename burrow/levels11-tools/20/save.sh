# copies only this level's folder into the clone, commits and pushes the work branch. usage: bash save.sh "what"
set -e
cd /home/claude/studio
[ "$(git branch --show-current)" = work/critter-escape-level-20 ] || { echo "wrong branch"; exit 1; }
if [ -d /home/claude/work/critter/levels/last-light ]; then
  mkdir -p burrow/game/levels/last-light
  cp /home/claude/work/critter/levels/last-light/* burrow/game/levels/last-light/
  git add burrow/game/levels/last-light
fi
git add burrow/levels11-tools/20 handoff/critter-escape-level-20.md
git commit -q -m "Level 20: $1" -m "Co-Authored-By: ${COAUTHOR:-Claude Opus 5.6} <noreply@anthropic.com>" || { echo "nothing to save"; exit 0; }
n=$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session || true); [ "$n" = 0 ] || { echo "a chat link is in a commit message: $n"; exit 1; }
git push -q origin HEAD:work/critter-escape-level-20 2>&1 | tail -2
git log --oneline -1
