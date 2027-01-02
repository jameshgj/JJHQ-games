#!/bin/bash
# every step after a render, in order: files, the ten home, the clone's three files, pack and page check, measures, page shots, sheets
# usage: rerun.sh <the render's name without .png, in /home/claude/work/out/art16/full/>   (the scripts beside this one are used; before/ holds the level's folder as it was)
R=/home/claude/work/out/art16; L=/home/claude/work/critter/levels/over-the-ice; G=/home/claude/studio/burrow/game/levels/over-the-ice
P=/home/claude/studio/burrow/playtests/2027-01-levels-11-20; K=$1; O=$R/full/${K}_looks; mkdir -p $O; cd "$(dirname "$(readlink -f "$0")")"
say() { echo; echo "== $*"; }
say files;        python3 files.py $R/full/$K.png $L || exit 1
say sim;          (cd /home/claude/work/critter && node tests/sim.mjs over-the-ice)
say clone;        cp $L/start.jpg $L/door.webp $L/level.json $G/ && git -C /home/claude/studio status --short
say pack;         rm -rf $R/pack; ./pack.sh $L $R/pack 2>&1 | grep -E "FAIL|over-the-ice|Over the Ice|checks|ok,|failed|Level 16"
say ruler;        python3 ruler.py $L/start.jpg $L --draw $O/ruler.png --json $O/ruler.json
say tones;        python3 tones.py $L/start.jpg --draw $O/tones.png --json $O/tones.json
say tiles;        python3 tiles.py $L/start.jpg $L $O/tiles.png
say door;         python3 door_measure.py $L
say shots;        node pageshots.mjs $R/pack $O/shots
say sheets;       python3 sheet1.py $L/start.jpg $L $P --align $R/full/${K}_align.json; python3 sheet_page.py $O/shots $P
ls -la $P | grep over-the-ice; echo ALLDONE
