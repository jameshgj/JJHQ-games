#!/usr/bin/env bash
O=/home/claude/studio/burrow/levels11-tools/13
cd $O
while ! grep -q "ALL DONE" runlong.log; do sleep 30; done
for s in 1 2; do node allwins.mjs $s > allwins_$s.txt 2>&1; echo allwins $s done; done
node m7.mjs > m7.txt 2>&1; echo ALL2
