#!/bin/bash
# The long proofs again on the final rules: the two sweeps with Tunnel taps on a level with a stair, and all 22 fuzz runs. (The other three levels' sweeps give no Tunnel, and only the Tunnel changed since run/after.)
R=/home/claude/work/out/rules8; A=$R/game_final; B=$R/game_before2; O=$R/run/final; mkdir -p $O/fuzz $R/run/before2
sweep() { local t0=$(date +%s); (cd $1 && node tests/sweep.mjs $1 --level $3 --all --spare --json $2/sweep_$3.json > $2/sweep_$3.txt 2> $2/sweep_$3.err); echo "$3 exit $? $(( $(date +%s) - t0 )) s" >> $2/sweeps.log; }
fuzz() { local t0=$(date +%s); (cd $A && node tests/fuzz_rules.mjs --level $1 --games 1000 --seed $2 > $O/fuzz/$1.$2.txt 2>&1); echo "$1 $2 exit $? $(( $(date +%s) - t0 )) s: $(grep -o 'failed games [0-9]*' $O/fuzz/$1.$2.txt)" >> $O/fuzz.log; }
( sweep $A $O long-way-round; sweep $A $O home-before-dark; for l in two-ways-down long-way-round home-before-dark level1; do fuzz $l 67; done; fuzz level1 733 ) &
( for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do fuzz $l 23; done; for l in dig-down stand-guard soft-landing turn-back up-and-over hold-the-line; do fuzz $l 67; done; fuzz level1 311 ) &
wait; echo done > $O/proofs.done
