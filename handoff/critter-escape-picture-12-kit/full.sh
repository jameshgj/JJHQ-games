#!/usr/bin/env bash
# the two full pictures, one after the other: D (the patched copy, --blue), then S (the tool of studio, unchanged)
cd /home/claude/work/critter
R=/home/claude/work/out/art12
t0=$(date +%s); echo "D begins $(TZ=America/Los_Angeles date +%H:%M:%S)"
python3 tools/render_level_p12.py $R/D/blue-ice --width 1075 --tiles --camy 692.2 --shade 5 --lining 2 --blue --out $R/full/D.png > $R/full/D.log 2>&1
echo "D exit $? after $(( $(date +%s)-t0 )) s, $(TZ=America/Los_Angeles date +%H:%M:%S)"
t0=$(date +%s)
cmp tools/render_level.py /home/claude/studio/burrow/game/tools/render_level.py && echo "the tool is studio's"
python3 tools/render_level.py $R/S/blue-ice --width 1075 --tiles --camy 692.2 --shade 5 --lining 2 --out $R/full/S.png > $R/full/S.log 2>&1
echo "S exit $? after $(( $(date +%s)-t0 )) s, $(TZ=America/Los_Angeles date +%H:%M:%S)"
