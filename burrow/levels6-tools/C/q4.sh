cd /home/claude/work/critter
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level long-way-round --games 1000 --seed $s > /home/claude/work/out/levels6/C/logs/fuzz_long-way-round_$s.txt 2>&1; echo "fuzz long-way-round $s exit $? $(date +%T)"; done
echo Q4DONE
