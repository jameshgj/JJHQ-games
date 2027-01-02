#!/bin/bash
# after the render of E: encode, install where the tests look, play, pack, test the pack, photograph, measure, make the sheets
R=/home/claude/work/out/art15; cd $R; L=$R/afterE.log; : > $L
while ! grep -q QUEUEDONE full/E.log 2>/dev/null; do sleep 5; done
{ set -x
python3 scripts/encode.py full/E.png E/waiting-pit
for f in start.jpg door.webp level.json; do cp E/waiting-pit/$f /home/claude/work/critter/levels/waiting-pit/$f; done
python3 scripts/ruler.py E/waiting-pit/start.jpg > ruler_E.txt; tail -6 ruler_E.txt
python3 scripts/door_measure.py E15=E/waiting-pit/level.json
(cd /home/claude/work/critter && node tests/sim.mjs waiting-pit | tail -1)
N=$(cd /home/claude/work/critter && node --input-type=module -e "import {LEVELS} from './engine/levels.js'; import fs from 'node:fs'; console.log(LEVELS.filter((n) => fs.existsSync('levels/'+n+'/level.json')).join(' '))")
echo "levels: $N"; rm -rf pack; (cd /home/claude/work && node critter/tools/pack.mjs out/art15/pack --allow-flat $N | tail -6)
(cd /home/claude/work && node critter/tests/check_packed.mjs out/art15/pack > out/art15/check_packed_E.log 2>&1); grep -ci "fail" check_packed_E.log; tail -4 check_packed_E.log; grep -i "waiting" check_packed_E.log
mv shots shots_D; mkdir -p shots; node scripts/shots.mjs pack shots > shots/run.log 2>&1; tail -3 shots/run.log
node scripts/door_strip.mjs pack shots/door > shots/door.log 2>&1; tail -2 shots/door.log; python3 scripts/strip.py shots/door
python3 scripts/sheets.py main compare page
} >> $L 2>&1
echo AFTERDONE >> $L
