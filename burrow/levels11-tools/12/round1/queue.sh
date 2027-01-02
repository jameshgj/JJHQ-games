#!/bin/sh
# the whole proof, one heavy run at a time
O=/home/claude/work/out/levels11/12
cd /home/claude/work/critter
node tests/sweep.mjs --level blue-ice --all --spare --json $O/sweep.json > $O/sweep.txt 2>&1; echo sweep done >> $O/queue.log
cd $O; node rows.mjs > rows.txt 2>&1; echo rows done >> queue.log
cd /home/claude/work/critter; node tests/solve.mjs blue-ice report --sims 20000 > $O/solve.txt 2>&1; echo solve done >> $O/queue.log
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level blue-ice --games 1000 --seed $s > $O/fuzz$s.txt 2>&1; echo fuzz $s done rc $? >> $O/queue.log; done
cd $O; node double.mjs > double.txt 2>&1; echo double done >> queue.log
node nodead.mjs > nodead.txt 2>&1; echo nodead done >> queue.log
echo ALL >> queue.log
