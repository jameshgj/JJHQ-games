#!/bin/sh
T=/home/claude/work/out/rules8/t3
for l in long-way-round dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down home-before-dark; do
  cd $T/owner/critter && node tests/fuzz_rules.mjs --level $l --seed 17 --games 1000 > $T/runs/oracle_s17_${l}.log 2>&1
done
echo done > $T/runs/oracle.done
for l in long-way-round dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down home-before-dark; do
  cd $T/orig/critter && node tests/fuzz_rules.mjs --level $l --seed 13 --games 1000 > $T/runs/s13_${l}_orig.log 2>&1
  cd $T/critter && node tests/fuzz_rules.mjs --level $l --seed 13 --games 1000 > $T/runs/s13_${l}_mended.log 2>&1
done
echo done > $T/runs/s13.done
