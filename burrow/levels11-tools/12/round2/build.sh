#!/bin/sh
# sh build.sh [key=val ...]            -> into the game (levels/blue-ice)
# V=name sh build.sh [key=val ...]     -> a trial ground in round2/v_name
O=/home/claude/work/out/levels11/12/round2
if [ -n "$V" ]; then D=$O/v_$V; mkdir -p $D; cp /home/claude/work/critter/levels/blue-ice/level.json $D/; else D=/home/claude/work/critter/levels/blue-ice; fi
cp $O/demo.js $D/demo.js 2>/dev/null
python3 $O/gen.py $D "$@" && cd /home/claude/work/critter && python3 tools/blueprint.py $D >/dev/null && cp $D/start.jpg $D/start_flat.jpg && echo built $D
