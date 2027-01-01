#!/usr/bin/env bash
# ALL THE PROOFS of the level as it stands in the working copy, in two lanes (the machine has two cores). Results in official/, one line per step in official/progress.log
T=/home/claude/work/out/L15/tools; O=$T/official; C=/home/claude/work/critter; L=$C/levels/waiting-pit; N=/home/claude/work/out/L15/variants; cd $C
note() { echo "$(date '+%H:%M:%S') $*" >> $O/progress.log; }
variant() { rm -rf $N/$1; mkdir -p $N/$1/levels; cp -r $C/engine $C/tests $C/package.json $N/$1/; cp -r $L $N/$1/levels/; python3 - $N/$1/levels/waiting-pit/level.json "$2" <<'PY'
import json,sys
p=sys.argv[1]; d=json.load(open(p)); d['jobs'].update(json.loads(sys.argv[2])); json.dump(d,open(p,'w'),indent=2)
PY
}
one() { variant as-built '{}'; variant nodig '{"dig":0}'; variant notunnel '{"tunnel":0}'; variant onebuild '{"build":1}'; note "lane 1 starts"
  nice -n 5 node tests/sweep.mjs --level waiting-pit --all --spare --json $O/sweep.json > $O/sweep.txt 2>&1; note "sweep done"
  for v in as-built:20000 nodig:20000 notunnel:8000 onebuild:8000; do n=${v%%:*}; nice -n 5 node $N/$n/tests/solve.mjs waiting-pit report --sims ${v##*:} > $O/solve_$n.txt 2>&1; cp $N/$n/tests/reports/waiting-pit.json $O/solve_$n.json; note "solver $n done"; done; note "lane 1 ends"; }
two() { note "lane 2 starts"; cd $T
  nice -n 5 node nopit.mjs 4 1/30,1/60,1/120,1/20 > $O/nopit.txt 2>&1; note "no pit done"
  (cd $C && for s in 13 59 17 71; do nice -n 5 node tests/fuzz_rules.mjs --level waiting-pit --games 1000 --seed $s > $O/fuzz_$s.txt 2>&1; note "fuzz $s done: $(tail -1 $O/fuzz_$s.txt | cut -c1-120)"; done)
  nice -n 5 node whodigs.mjs 3 3 1/30,1/60,1/24 > $O/c_whodigs.txt 2>&1; note "who digs done"
  for dt in 1/30 1/60; do for j in build dig tunnel; do echo "== $j, dt $dt"; nice -n 5 node every.mjs $j 1 $dt; done; done > $O/e_every.txt 2>&1; note "tap anywhere done"
  for xd in 135.5 125 115 105 97; do echo "== pit at $xd"; O2=1 O="{\"xd\":$xd}" nice -n 5 node every.mjs tunnel 1 1/60; done > $O/e_tunnel_pits.txt 2>&1
  for xb in 319 360 377; do for j in dig tunnel build; do echo "== first stair at $xb: $j"; O="{\"xb1\":$xb}" nice -n 5 node every.mjs $j 2 1/30; done; done > $O/e_first_stair.txt 2>&1; note "pits and first stairs done"
  (node wrongidea.mjs 1 1/30; node wrongidea.mjs 1 1/60; node ends.mjs | tail -1; node gaps.mjs 1.45 1; python3 bed.py; cd $C; node tests/sim.mjs waiting-pit; node tests/sim.mjs waiting-pit --idle; node tests/sim.mjs waiting-pit --to-end) > $O/small.txt 2>&1; note "lane 2 ends"; }
case "$1" in one) one;; two) two;; *) : > $O/progress.log; sha256sum $L/mask.bin $L/level.json $L/demo.js > $O/proved_files.txt; setsid nohup bash $T/final.sh one >/dev/null 2>&1 & setsid nohup bash $T/final.sh two >/dev/null 2>&1 & ;; esac
