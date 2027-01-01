A=/home/claude/work/out/levels6/A2
cd /home/claude/work/critter && node tests/solve.mjs two-ways-down report --sims 2000 > $A/two-ways-down_solve.txt 2>&1
LEVELS=two-ways-down sh $A/q_fuzz.sh
