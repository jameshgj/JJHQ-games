A=/home/claude/work/out/levels6/A2
cd /home/claude/work/critter && node tests/solve.mjs hold-the-line report --sims 2000 > $A/hold-the-line_solve.txt 2>&1
cp tests/reports/hold-the-line.json $A/logs/solve_hold-the-line.json
cd $A/my && L7=/home/claude/work/critter/levels/hold-the-line node ten.mjs > $A/logs/ten.txt 2>&1
