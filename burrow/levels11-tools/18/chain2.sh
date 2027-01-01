#!/bin/sh
# round 2: the searches, the fuzz and the falls, one after another
cd /home/claude/work/out/level18
FPS=20 node skip.mjs full 40000 1 > skip_full.txt 2>&1
for t in guard1 glide1 tunnel0 build0; do FPS=20 node skip.mjs $t 25000 2 > skip_$t.txt 2>&1; done
for s in 13 59 17 71; do (cd /home/claude/work/critter && node tests/fuzz_rules.mjs --level both-sides --games 1000 --seed $s > /home/claude/work/out/level18/fuzz_$s.txt 2>&1); done
node fall.mjs > fall.txt 2>&1
echo done > chain.flag
