cd /home/claude/work/critter
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level two-ways-down --games 1000 --seed $s > /home/claude/work/out/levels6/C/logs/fuzz_two-ways-down_$s.txt 2>&1; echo "fuzz two-ways-down $s exit $? $(date +%T)"; done
echo Q3DONE
