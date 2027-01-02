#!/usr/bin/env bash
O=/home/claude/work/out/L15/tools/official; cd /home/claude/work/critter
for s in 13 59 17 71; do a=$(date +%s); nice -n 5 node tests/fuzz_rules.mjs --level waiting-pit --games 1000 --seed $s > $O/fuzz-$s.txt 2>&1; echo "exit $? seconds $(( $(date +%s)-a ))" >> $O/fuzz-$s.txt; done; echo done > $O/fuzz.done
