#!/usr/bin/env bash
# the search: as built, then in a scratch copy with no Dig, no Tunnel, one Build
set -u; O=/home/claude/work/out/L15/tools/official; G=/home/claude/work/critter; S=/home/claude/work/out/L15/nodig
cd $G; nice -n 5 node tests/solve.mjs waiting-pit report --sims 20000 > $O/solve.txt 2>&1; cp tests/reports/waiting-pit.json $O/solve.json && rm tests/reports/waiting-pit.json
rm -rf $S; cp -a $G $S
for v in dig:0 tunnel:0 build:1; do k=${v%:*}; n=${v#*:}; cp $G/levels/waiting-pit/level.json $S/levels/waiting-pit/level.json
  python3 - $S/levels/waiting-pit/level.json $k $n <<'P'
import json,sys
p,k,n=sys.argv[1:]; d=json.load(open(p)); d['jobs'][k]=int(n); json.dump(d,open(p,'w'),indent=2)
P
  (cd $S && nice -n 5 node tests/solve.mjs waiting-pit report --sims 20000 > $O/solve-no-$k.txt 2>&1; cp tests/reports/waiting-pit.json $O/solve-no-$k.json)
done; echo done > $O/solve.done
