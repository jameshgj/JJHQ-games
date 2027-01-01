#!/bin/sh
cd /home/claude/work/out/L13/check
while pgrep -f "node r1-random.mjs" > /dev/null; do sleep 2; done
nice -n 5 node c5-caught.mjs 4000 21 > c5-caught.out 2>&1
nice -n 5 node r1-random.mjs any+ 6000 16 >> r1-random.out 2>&1
BUILDS=4 nice -n 5 node r2-variants.mjs noguard+ 12000 17 >> r2-variants.out 2>&1
BUILDS=4 LIP=396 nice -n 5 node r2-variants.mjs noguard+ 12000 18 >> r2-variants.out 2>&1
BUILDS=4 nice -n 5 node r2-variants.mjs any+ 4000 16 >> r2-variants.out 2>&1
echo ALL DONE >> r2-variants.out
