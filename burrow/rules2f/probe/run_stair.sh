#!/bin/sh
# the stair searches, one at a time, on the rules as found (before) and with A and B (after_B)
P=/home/claude/work/out/rules2f/probe; L=/home/claude/work/out/rules2f/logs
L10=208,209,210,211,212,213,214,215,216,226,227,228,229,230,231,232,233,234,235,236,237
for v in before after_B; do
  export RULES=$P/r/$v.mjs
  cd $P/l10 && nice node stairdig.mjs $L10 3 > $L/l10_dig_$v.log 2>&1 && mv stairdig_208.json stairdig_$v.json
  cd $P && nice node stairjobs.mjs hold-the-line 330 350 2 4 > $L/l7_$v.log 2>&1
  nice node stairjobs.mjs long-way-round 172 240 4 4 > $L/l9_$v.log 2>&1
done
echo done > $L/stair.done
