#!/bin/bash
# N1's table: the checks at each commit, and how many of each commit's checks fail on the rules just before it
C=/home/claude/studio; T=/home/claude/work/out/rulesN1b/bc; mkdir -p $T
for c in 23e7994 1872a0a 49011fe 2d0bb6d 5401e7a; do rm -rf $T/t; mkdir -p $T/t; git -C $C archive $c burrow/game/engine burrow/game/tests burrow/game/levels burrow/game/package.json 2>/dev/null | tar -x -C $T/t --strip-components=2 || git -C $C archive $c burrow/game/engine burrow/game/tests burrow/game/levels | tar -x -C $T/t --strip-components=2; [ -f $T/t/package.json ] || echo '{"type":"module"}' > $T/t/package.json
 echo "$c $(node $T/t/tests/rules_fair.mjs | tail -1)"; git -C $C show $c^:burrow/game/engine/rules.js > $T/t/engine/rules.js; echo "   its checks on the rules just before: $(node $T/t/tests/rules_fair.mjs | tail -1)"; done
