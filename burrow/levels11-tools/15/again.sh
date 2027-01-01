#!/usr/bin/env bash
# after a change of demo.js only: the sweep and the solver once more
T=/home/claude/work/out/L15/tools; O=$T/official; C=/home/claude/work/critter; L=$C/levels/waiting-pit; N=/home/claude/work/out/L15/variants; cd $C
sha256sum $L/mask.bin $L/level.json $L/demo.js > $O/proved_files.txt; cp $L/demo.js $N/as-built/levels/waiting-pit/demo.js
nice -n 5 node $N/as-built/tests/solve.mjs waiting-pit report --sims 20000 > $O/solve_as-built.txt 2>&1; cp $N/as-built/tests/reports/waiting-pit.json $O/solve_as-built.json; echo "$(date '+%H:%M:%S') solver again done (demo.js moved its taps earlier)" >> $O/progress.log
nice -n 5 node tests/sweep.mjs --level waiting-pit --all --spare --json $O/sweep.json > $O/sweep.txt 2>&1; echo "$(date '+%H:%M:%S') sweep again done (demo.js moved its taps earlier)" >> $O/progress.log
