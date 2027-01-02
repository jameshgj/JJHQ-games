#!/bin/bash
# Every measurement of the handoff note, on the level as it stands in the working copy; the results go to results/. About an hour on one core.
# (the sweep and the fuzz are run beside it: see the note)
cd "$(dirname "$0")"; O=results
while pgrep -f "fuzz_rules.mjs --level long-winter" > /dev/null; do sleep 10; done
node accept.mjs > $O/accept.txt; node windows.mjs > $O/windows.txt; node guards.mjs > $O/guards.txt; node rescue.mjs > $O/rescue.txt; node lead.mjs > $O/lead.txt
for j in build dig tunnel slant; do node extra.mjs $j 300 21; done > $O/extra.txt
(cd /home/claude/work/critter && node tests/solve.mjs long-winter report --sims 20000) > $O/solve.txt 2>&1
cp /home/claude/work/critter/tests/reports/long-winter.json $O/solve.json
for m in A B C; do node skip.mjs $m 2500 41; done > $O/skip.txt
echo DONE > $O/done.txt
