#!/bin/bash
# the checker's px runs; VERS (default rB = the version under test); GAME from run.sh
H=$(dirname "$0"); for v in ${VERS:-rB}; do for x in 308 332 357; do nice node $H/px.mjs $v hold-the-line $x .7; done; for x in 180 200 220 238 240; do nice node $H/px.mjs $v long-way-round $x .4; done; for x in 176 190 196 212 222 232 238 240; do nice node $H/px.mjs $v home-before-dark $x .4;done; done
