B=/home/claude/work/out/levels6/B2
cd $B/run
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level long-way-round --games 1000 --seed $s > $B/long-way-round_fuzz$s.txt 2>&1; done
echo done > $B/j9a.done
