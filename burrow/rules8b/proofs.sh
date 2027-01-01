#!/bin/bash
# The one set of long proofs: sweeps and fuzz, two at a time. Results in run/after (and run/before2 for the before sweep of the new Level 10).
R=/home/claude/work/out/rules8; A=$R/game_after; B=$R/game_before2; O=$R/run/after; mkdir -p $O/fuzz $R/run/before2
sweep() { local t0=$(date +%s); (cd $1 && node tests/sweep.mjs $1 --level $3 --all --spare --json $2/sweep_$3.json > $2/sweep_$3.txt 2> $2/sweep_$3.err); echo "$3 exit $? $(( $(date +%s) - t0 )) s" >> $2/sweeps.log; }
fuzz() { local t0=$(date +%s); (cd $A && node tests/fuzz_rules.mjs --level $1 --games 1000 --seed $2 > $O/fuzz/$1.$2.txt 2>&1); echo "$1 $2 exit $? $(( $(date +%s) - t0 )) s: $(grep -o 'failed games [0-9]*' $O/fuzz/$1.$2.txt)" >> $O/fuzz.log; }
( sweep $A $O level1 ) &
( for s in 23 67; do for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do fuzz $l $s; done; done; fuzz level1 311; fuzz level1 733
  for l in up-and-over hold-the-line long-way-round home-before-dark; do sweep $A $O $l; done; sweep $B $R/run/before2 home-before-dark ) &
wait; echo done > $O/proofs.done
