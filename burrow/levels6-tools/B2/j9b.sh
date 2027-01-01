B=/home/claude/work/out/levels6/B2
cd $B/run
node tests/sweep.mjs --level long-way-round --all --spare --json $B/long-way-round_after.json > $B/long-way-round_after.txt 2>&1
node tests/solve.mjs long-way-round report --sims 8000 > $B/long-way-round_solve.txt 2>&1
echo done > $B/j9b.done
