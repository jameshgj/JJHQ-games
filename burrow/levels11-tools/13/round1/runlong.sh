#!/usr/bin/env bash
# fuzz (4 seeds) then solver (seeds 1, 2), one after another
O=/home/claude/studio/burrow/levels11-tools/13
cd /home/claude/work/critter
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level step-by-step --games 1000 --seed $s > $O/fuzz_$s.txt 2>&1; echo "exit $?" >> $O/fuzz_$s.txt; echo fuzz $s done; done
for s in 1 2; do node tests/solve.mjs step-by-step report --sims 8000 --seed $s > $O/solve_$s.txt 2>&1; echo "exit $?" >> $O/solve_$s.txt
  [ -f tests/reports/step-by-step.json ] && cp tests/reports/step-by-step.json $O/step-by-step_$s.json && rm tests/reports/step-by-step.json; echo solve $s done; done
echo ALL DONE
