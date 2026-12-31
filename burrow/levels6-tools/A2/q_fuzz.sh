A=/home/claude/work/out/levels6/A2
cd /home/claude/work/critter
for l in ${LEVELS:-hold-the-line two-ways-down}; do for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level $l --games 1000 --seed $s >> $A/fuzz_$l.txt 2>&1; echo "exit $? seed $s" >> $A/fuzz_$l.txt; done; done
