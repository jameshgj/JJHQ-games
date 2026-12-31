#!/bin/sh
# Fuzz batches one at a time. Usage: batches.sh <output folder>
out=$1; mkdir -p "$out"; cd /home/claude/work/critter || exit 1
for l in level1 home-before-dark long-way-round two-ways-down; do node tests/fuzz_rules.mjs --level $l --seed 13 --games 1000 > "$out/s13_$l.log" 2>&1; echo "$l 13 exit $?" >> "$out/progress"; done
for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do node tests/fuzz_rules.mjs --level $l --seed 5 --games 200 > "$out/s5_$l.log" 2>&1; echo "$l 5 exit $?" >> "$out/progress"; done
echo ALL >> "$out/progress"
