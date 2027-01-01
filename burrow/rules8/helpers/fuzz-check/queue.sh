#!/bin/sh
# one heavy run at a time
T=/home/claude/work/out/rules8/t3
for n in 1 2 3; do for f in fuzz_orig fuzz_rules; do
  cd $T/broken$n/critter && node tests/$f.mjs --level long-way-round --seed 17 --games 1000 > $T/runs/broken${n}_long-way-round_$f.log 2>&1
done; done
echo BROKEN_DONE > $T/runs/broken.done
for seed in 17 13; do
  for l in long-way-round dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down home-before-dark; do
    cd $T/critter
    node $T/orig/critter/tests/fuzz_rules.mjs --level $l --seed $seed --games 1000 > $T/runs/s${seed}_${l}_orig.log 2>&1
    node tests/fuzz_rules.mjs --level $l --seed $seed --games 1000 > $T/runs/s${seed}_${l}_mended.log 2>&1
  done
  echo done > $T/runs/s${seed}.done
done
