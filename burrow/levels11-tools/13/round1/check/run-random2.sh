#!/bin/sh
cd /home/claude/work/out/L13/check
while pgrep -f "node r1-random.mjs" > /dev/null; do sleep 2; done
for a in "nostair+ 12000 14" "any+ 10000 16" "any 8000 15"; do
  nice -n 5 node r1-random.mjs $a >> r1-random.out 2>&1
done
echo ALL DONE >> r1-random.out
