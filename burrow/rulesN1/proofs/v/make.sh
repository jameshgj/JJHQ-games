#!/bin/bash
# Makes the old versions the proofs compare with, from the repository's history (they are not kept as files here).
# Usage: bash make.sh <clone of the repository> <folder to write to, normally .../proofs/v>
C=$1; V=$2; G=burrow/game; mkdir -p $V/tree_r0/engine
git -C $C show 467e5fa:$G/engine/rules.js > $V/r0.mjs                 # before all five changes of 31 Dec
git -C $C show 8fba87d:$G/engine/rules.js > $V/r3.mjs                 # with the first three
sed "s/o\.state === 'exit')\.length === need - 1 ?/o.state === 'exit').length === need ?/" $V/r3.mjs > $V/rA.mjs     # and the wave (A)
git -C $C show 0aaf7b4:$G/tests/fuzz_rules.mjs > $V/fuzz_old.mjs      # the fuzz check before its bookkeeping was mended
cp $V/r0.mjs $V/tree_r0/engine/rules.js; git -C $C show 467e5fa:$G/engine/replay.js > $V/tree_r0/engine/replay.js
echo '{"type":"module"}' > $V/tree_r0/package.json
