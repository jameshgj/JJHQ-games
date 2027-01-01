#!/bin/bash
# After a change of the ground that should change nothing: the mistake tests and the independent checker's own awkward taps and searches again.
cd "$(dirname "$0")"
for s in first guards pit strayB extraT gallery; do node step3.mjs $s > /dev/null; done
node tunnelspots.mjs 5 4 > tunnelspots.txt
cd check; (echo "== c-build"; node c-build.mjs; echo "== c-guard"; node c-guard.mjs; echo "== c-pit"; node c-pit.mjs; echo "== c-tunnel"; node c-tunnel.mjs; echo "== e-taps"; node e-taps.mjs; echo "== cells"; node cells.mjs) > again.txt 2>&1
sha256sum /home/claude/work/critter/levels/over-the-ice/mask.bin | cut -c1-64 >> again.txt; echo DONE >> again.txt
