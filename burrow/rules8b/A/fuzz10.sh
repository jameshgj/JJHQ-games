#!/bin/bash
# 1000 games on each of the ten levels, seeds 43 and 47, on a frozen copy of the live game
A=/home/claude/work/out/rules8/A; O=$A/fuzz10; mkdir -p $O; rm -f $O/done
cd $A/a3copy
for s in 43 47; do for l in long-way-round level1 home-before-dark dig-down stand-guard soft-landing turn-back up-and-over hold-the-line two-ways-down; do node tests/fuzz_rules.mjs --level $l --games 1000 --seed $s > $O/$l.$s.txt 2>&1; echo "$l $s exit $?" >> $O/log; done; done
echo done > $O/done
