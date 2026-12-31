#!/bin/bash
# fuzz.sh <critter folder> <out folder> <games> "<seeds>" "<levels>": one level and seed after another
G=$1; O=$2; N=$3; mkdir -p $O; rm -f $O/done
for s in $4; do for l in $5; do (cd $G && node tests/fuzz_rules.mjs --level $l --games $N --seed $s > $O/$l.$s.txt 2>&1); done; done
echo done > $O/done
