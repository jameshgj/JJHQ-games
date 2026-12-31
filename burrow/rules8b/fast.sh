#!/bin/bash
# The quick measurements on one copy of the game. Usage: fast.sh <critter folder> <out folder>
G=$1; O=$2; mkdir -p $O; T=/home/claude/work/out/rules8/my
ALL="dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark"
(cd $G && node tests/rules_fair.mjs | tail -3) > $O/rules_fair.txt 2>&1
(cd $G && for l in $ALL; do echo "$l $(node tests/sim.mjs $l | tail -1)"; done) > $O/sims.txt 2>&1
for l in $ALL; do node $T/stairs_demo.mjs $G $l; done > $O/stairs.txt 2>&1
echo done > $O/fast.done
