#!/bin/bash
# Makes the frozen trees my probes compare (paths as in lib.mjs). Run from a clone that has the branches studio, work/critter-escape-rules-8b
# and work/critter-escape-rules-next. Then: node instrument.mjs joined a bA baseA
C=${1:-/home/claude/studio}; V=/home/claude/work/out/rulesN1b/v
for p in base:8fba87d a:6cbad3d b:origin/work/critter-escape-rules-8b joined:origin/work/critter-escape-rules-next; do n=${p%%:*}; mkdir -p $V/$n; git -C $C archive ${p#*:} burrow/game | tar -x -C $V/$n --strip-components=2; [ -f $V/$n/package.json ] || echo '{"type":"module"}' > $V/$n/package.json; done
# baseA, bA: base and line (b) with only the wave line put in, so that between a and baseA, and joined and bA, the one difference is B
for p in base:baseA b:bA; do d=$V/${p#*:}; mkdir -p $d/engine; echo '{"type":"module"}' > $d/package.json; sed "s/o\.state === 'exit')\.length === need - 1 ?/o.state === 'exit').length === need ?/" $V/${p%%:*}/engine/rules.js > $d/engine/rules.js; done
