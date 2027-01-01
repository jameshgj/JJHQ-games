# the solver, then the fuzz on the four seeds of the brief, one after the other. usage: bash long.sh <out folder> [sims]
cd /home/claude/work/critter; O=$1
cp tests/reports/last-light.json $O/old-report.json 2>/dev/null
node tests/solve.mjs last-light report --sims ${2:-10000} > $O/solve.txt 2>&1; mv tests/reports/last-light.json $O/solve-report.json 2>/dev/null
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level last-light --games 1000 --seed $s > $O/fuzz$s.txt 2>&1; done; echo DONE > $O/long.done
