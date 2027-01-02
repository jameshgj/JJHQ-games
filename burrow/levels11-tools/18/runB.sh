cd /home/claude/work/critter
node tests/sweep.mjs --level both-sides --all --spare --json /home/claude/work/out/level18/sweep.json > /home/claude/work/out/level18/sweep.txt 2>/home/claude/work/out/level18/sweep.err
for s in 17 71; do node tests/fuzz_rules.mjs --level both-sides --games 1000 --seed $s > /home/claude/work/out/level18/fuzz_$s.txt 2>&1; done
echo DONE > /home/claude/work/out/level18/runB.done
