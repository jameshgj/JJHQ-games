#!/bin/sh
# Everything a mended page needs, on one machine, one step after another.
#
#   sh tests/retest.sh <pack folder> <out folder>
#   setsid nohup sh tests/retest.sh <pack folder> <out folder> > /dev/null 2>&1 &      # detached
#
# <out folder>/retest.log says which step is running and ends with a line starting DONE. Each step has its own <step>.log there.
# A step that passed ends its log with "RETEST-PASS <step> <pack's checksum>". Run the script again with the same two folders (after
# a restart, say) and such steps are skipped; the others run again. A pack that has changed has another checksum, so everything
# runs again. A changed test does not change the checksum: delete that step's log to run it again.
# Run nothing else on the machine meanwhile. About 2 hours for ten levels on two cores, 3 to 4 for twenty (estimate).
[ $# = 2 ] || { echo "usage: sh tests/retest.sh <pack folder> <out folder>" >&2; exit 2; }
[ -f "$1/index.html" ] || { echo "no packed build at $1 (no index.html)" >&2; exit 2; }
B=$(cd "$1" && pwd) || exit 2
mkdir -p "$2" || exit 2
OUT=$(cd "$2" && pwd) || exit 2
cd "$(dirname "$0")/.." || exit 2                 # the game's folder

SUM=$(cd "$B" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum | cut -c1-12)
N=$(node --input-type=module -e "import {levelsIn} from './tests/lib/levels.mjs'; console.log(levelsIn(process.argv[1]).length)" "$B") || exit 2
GAMES=$(( (30 + N - 1) / N ))                     # at least 30 games of random play, the same number on every level
PY=python3; [ -x /usr/bin/python3 ] && PY=/usr/bin/python3
PASSED=0; SKIPPED=0; FAILED=""

say() { echo "$(date +%T) $*" | tee -a "$OUT/retest.log"; }
step() {                                          # step <name> <command...>
  name=$1; shift
  log="$OUT/$name.log"; mark="RETEST-PASS $name $SUM"
  if [ -f "$log" ] && [ "$(tail -n 1 "$log")" = "$mark" ]; then
    SKIPPED=$((SKIPPED + 1)); say "skip  $name (passed before on this pack)"; return
  fi
  say "run   $name"
  if "$@" > "$log" 2>&1; then echo "$mark" >> "$log"; PASSED=$((PASSED + 1)); say "pass  $name"
  else FAILED="$FAILED $name"; say "FAIL  $name (see $log)"; fi
}

say "retest of $B ($SUM), $N levels"
step rules_fair    node tests/rules_fair.mjs
step whatif        node tests/whatif.mjs
step packed_disk   node tests/check_packed.mjs "$B"
step packed_http   node tests/check_packed.mjs "$B" --http
step sc390_home    node tests/scenarios.mjs --build "$B" --size 390x844 --home --with26 --json "$OUT/sc390_home.json"
step sc360         node tests/scenarios.mjs --build "$B" --size 360x640 --with26 --json "$OUT/sc360.json"
step real_clock    node tests/scenarios.mjs --build "$B" --size 390x844 --home --with26 --only P3,A5,LD1,J6,P4c,Z1r,LD6r,E2r
step wins390       node tests/phone_qa.mjs fix 390 --build "$B" --with26 --http --out "$OUT/qa390"
step wins360       node tests/phone_qa.mjs fix 360 --build "$B" --with26 --http --out "$OUT/qa360"
step random        node tests/messy_taps.mjs --build "$B" --size 390x844 --home --with26 --games "$GAMES" --seed 40001 --log "$OUT/random_summary.txt" --out "$OUT/random"
step safari        "$PY" tests/webkit_pass.py "$B" --out "$OUT/safari"

say "DONE $PASSED passed, $SKIPPED skipped as passed before, failed:${FAILED:- none}"
[ -z "$FAILED" ]
