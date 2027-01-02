#!/bin/bash
# pack.sh <level folder> <pack folder>
# Packs the game (every level of engine/levels.js that has a folder, as toolkit/setup.sh does in its self-test; flat pictures
# allowed) into <pack folder>, which must be inside /home/claude/work/out/art12, then runs tests/check_packed.mjs on it.
# The game is read from /home/claude/work/critter, so <level folder> must be its levels/<name>: that is checked, and the
# packed picture is compared byte for byte with it.
set -u
[ $# = 2 ] || { echo "usage: pack.sh <level folder> <pack folder>" >&2; exit 2; }
GAME=/home/claude/work/critter
LEVEL=$(realpath "$1") || exit 2
PACK=$(realpath -m "$2")
NAME=$(basename "$LEVEL")
[ "$LEVEL" = "$(realpath "$GAME/levels/$NAME")" ] || { echo "STOP: the pack reads $GAME/levels/$NAME, not $LEVEL" >&2; exit 2; }
case "$PACK" in /home/claude/work/out/art12/?*) ;; *) echo "STOP: the pack folder must be inside /home/claude/work/out/art12" >&2; exit 2;; esac
cd "$GAME" || exit 2
NAMES=$(node --input-type=module -e "import {LEVELS} from './engine/levels.js'; import fs from 'node:fs'; console.log(LEVELS.filter((n) => fs.existsSync('levels/' + n + '/level.json')).join(' '))")
[ -n "$NAMES" ] || { echo "STOP: no levels found" >&2; exit 2; }
echo "levels ($(wc -w <<< "$NAMES")): $NAMES"
rm -rf "$PACK"
node tools/pack.mjs "$PACK" $NAMES --allow-flat || exit 1
found=0
for f in $(find "$PACK" -type f -name '*.jpg'); do cmp -s "$f" "$LEVEL/start.jpg" && { echo "the pack holds the level's start.jpg as ${f#$PACK/}"; found=1; }; done
[ $found = 1 ] || { echo "FAIL: the level's start.jpg is not in the pack" >&2; exit 1; }
cmp -s "$LEVEL/start.jpg" "$LEVEL/start_flat.jpg" && echo "NOTE: start.jpg is still the flat stand-in"
LOG="$PACK.check_packed.log"
timeout 1800 node tests/check_packed.mjs "$PACK" > "$LOG" 2>&1; rc=$?
echo "check_packed: exit $rc, $(grep -c '^ok ' "$LOG") ok, $(grep -c '^FAIL ' "$LOG") FAIL (log $LOG)"
grep '^FAIL ' "$LOG"
echo "(a FAIL from a test that wants exactly the ten names it knows is expected; read each line)"
exit $rc
