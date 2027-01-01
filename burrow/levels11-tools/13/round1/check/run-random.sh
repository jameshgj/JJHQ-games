#!/bin/sh
cd /home/claude/work/out/L13/check
for a in "noguard 30000 11" "noguard+ 30000 12" "nostair 20000 13" "nostair+ 25000 14" "any 20000 15" "any+ 20000 16"; do
  nice -n 5 node r1-random.mjs $a >> r1-random.out 2>&1
done
echo ALL DONE >> r1-random.out
