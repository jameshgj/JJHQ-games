#!/bin/bash
# The level's full proof on the ground as it is in the working copy. Results land in this folder. About an hour on one core.
cd "$(dirname "$0")"; H=$PWD; G=/home/claude/work/critter
node cells.mjs > cells.txt; (cd $G && node tests/sim.mjs over-the-ice) > sim.txt
(cd $G && node tests/sweep.mjs --level over-the-ice --all --spare --json $H/sweep.json) > sweep.txt 2> /dev/null; node sweeprows.mjs > /dev/null
(cd $G && node tests/solve.mjs over-the-ice report --sims 20000) > solve.txt 2> /dev/null; mv $G/tests/reports/over-the-ice.json solve.json; node skip.mjs > /dev/null
: > fuzz.txt; for s in 13 59 17 71; do echo "seed $s" >> fuzz.txt; (cd $G && node tests/fuzz_rules.mjs --level over-the-ice --games 1000 --seed $s) >> fuzz.txt 2>&1; done
sha256sum $G/levels/over-the-ice/mask.bin $G/levels/over-the-ice/demo.js | sed 's# /.*/# #' > proved.txt; echo DONE >> proved.txt
