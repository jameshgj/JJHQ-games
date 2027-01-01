# copies only this level's folder into the clone, commits and pushes the work branch. usage: bash save.sh "what"
set -e
cd /home/claude/studio
[ "$(git branch --show-current)" = work/critter-escape-level-14 ] || { echo "wrong branch"; exit 1; }
mkdir -p burrow/game/levels/the-scout
cp /home/claude/work/critter/levels/the-scout/* burrow/game/levels/the-scout/
git add burrow/game/levels/the-scout burrow/levels11-tools/14 handoff/critter-escape-level-14.md
git commit -q -m "Level 14: $1" -m "Co-Authored-By: ${COAUTHOR:-Claude Opus 5.6} <noreply@anthropic.com>" || { echo "nothing to save"; exit 0; }
n=$(git log origin/studio..HEAD --format=%B | grep -c Claude-Session || true); [ "$n" = 0 ] || { echo "a chat link is in a commit message: $n"; exit 1; }
git push -q origin HEAD:work/critter-escape-level-14 2>&1 | tail -2
git log --oneline -1
