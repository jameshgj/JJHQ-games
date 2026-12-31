#!/bin/bash
# The broken copies under the old check and the new one, 300 games a level
A=/home/claude/work/out/rules8/A; rm -f $A/broke/done
for l in long-way-round level1; do
  for b in broken_1 broken_2; do for t in fuzz_old fuzz_rules; do (cd $A/$b && node tests/$t.mjs --level $l --games 300 --seed 17 > $A/broke/$b.$t.$l.txt 2>&1); done; done
  for b in broken_3a broken_3b; do for t in fuzz_old fuzz_rules; do node $A/sabotage.mjs $A/$b $t $l 300 17 > $A/broke/$b.$t.$l.txt 2>&1; done; done
done
echo done > $A/broke/done
