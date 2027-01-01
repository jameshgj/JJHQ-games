#!/usr/bin/env bash
# the long proofs of the final ground, one at a time; each writes its own file in tables/
T=/home/claude/studio/burrow/levels11-tools/13/tables; cd /home/claude/work/critter; L=step-by-step
md5sum levels/$L/mask.bin levels/$L/level.json levels/$L/demo.js engine/rules.js > $T/files.md5
node tests/sweep.mjs --level $L --all --spare --json $T/sweep.json > $T/sweep.txt 2>&1
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level $L --games 1000 --seed $s > $T/fuzz_$s.txt 2>&1; echo "exit $?" >> $T/fuzz_$s.txt; done
for s in 1 2; do node tests/solve.mjs $L report --sims 8000 --seed $s > $T/solve_$s.txt 2>&1; mv tests/reports/$L.json $T/solve_$s.json; done
cd /home/claude/studio/burrow/levels11-tools/13
node haz.mjs 30 0.5 252 420 > $T/haz.txt 2>&1
node third.mjs > $T/third.txt 2>&1
for s in 1 2; do cp $T/solve_$s.json step-by-step_$s.json; node allwins.mjs $s > $T/allwins_$s.txt 2>&1; rm -f step-by-step_$s.json; done
echo ALL DONE > $T/done.txt
