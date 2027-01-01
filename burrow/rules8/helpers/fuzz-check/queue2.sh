#!/bin/sh
# one heavy run at a time; new mended file (owner marker)
T=/home/claude/work/out/rules8/t3
LV="long-way-round dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down home-before-dark"
mkdir -p $T/runs2
for n in 1 2 3; do cd $T/broken$n/critter && node tests/list_mended.mjs --level long-way-round --seed 17 --games 1000 > $T/runs2/broken$n.log 2>&1; cd $T/broken$n/critter && node tests/list_orig.mjs --level long-way-round --seed 17 --games 1000 > $T/runs2/broken${n}_orig.log 2>&1; done
echo done > $T/runs2/broken.done
for l in $LV; do cd $T/owner/critter && node tests/fuzz_rules.mjs --level $l --seed 17 --games 1000 > $T/runs2/oracle_s17_$l.log 2>&1; done
echo done > $T/runs2/oracle.done
for l in $LV; do cd $T/critter && node tests/fuzz_rules.mjs --level $l --seed 17 --games 1000 > $T/runs2/s17_${l}_mended.log 2>&1; cp $T/runs/s17_${l}_orig.log $T/runs2/; done
echo done > $T/runs2/s17.done
for l in $LV; do
  cd $T/orig/critter && node tests/fuzz_rules.mjs --level $l --seed 13 --games 1000 > $T/runs2/s13_${l}_orig.log 2>&1
  cd $T/critter && node tests/fuzz_rules.mjs --level $l --seed 13 --games 1000 > $T/runs2/s13_${l}_mended.log 2>&1
done
echo done > $T/runs2/s13.done
