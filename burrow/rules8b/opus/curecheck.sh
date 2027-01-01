cd /home/claude/work/out/rules8/opus/cure && node tests/rules_fair.mjs 2>&1 | tail -6
for l in stand-guard level1 two-ways-down long-way-round home-before-dark; do node tests/sim.mjs $l | tail -1 | sed "s/^/$l /"; done
cd ../s; NEW=/home/claude/work/out/rules8/opus/cure node icefloor.mjs two-ways-down long-way-round home-before-dark | grep places
