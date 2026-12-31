#!/bin/bash
# The fuzz runs of the brief, one at a time. Usage: fz.sh <game folder> <out file>
cd $1
for l in level1 up-and-over hold-the-line long-way-round home-before-dark; do for seed in 53 61; do
  t0=$(date +%s); echo "== $l seed $seed"; node tests/fuzz_rules.mjs --level $l --games 1000 --seed $seed; echo "exit $? $(( $(date +%s) - t0 )) s"
done; done
echo ALLDONE
