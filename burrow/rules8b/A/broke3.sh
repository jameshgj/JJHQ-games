#!/bin/bash
A=/home/claude/work/out/rules8/A; mkdir -p $A/broke3; rm -f $A/broke3/done
for b in b3_alone b3_late b3_keep b3_back; do for l in long-way-round level1 home-before-dark; do (cd $A/$b && node tests/fuzz_rules.mjs --level $l --games 300 --seed 17 > $A/broke3/$b.$l.txt 2>&1); done; done
echo done > $A/broke3/done
