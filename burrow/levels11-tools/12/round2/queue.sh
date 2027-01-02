#!/bin/sh
# the whole proof, one heavy run at a time
O=/home/claude/work/out/levels11/12/round2
G=/home/claude/work/critter
cd $G; node tests/sweep.mjs --level blue-ice --all --spare --json $O/sweep.json > $O/sweep.txt 2>&1; echo sweep done rc $? >> $O/queue.log
cd $O; node clumsy.mjs 1000 > clumsy.txt 2>&1; echo clumsy done >> queue.log
node one.mjs > one.txt 2>&1; echo one done rc $? >> queue.log
node loss.mjs > loss.txt 2>&1; echo loss done rc $? >> queue.log
cd $G; node tests/solve.mjs blue-ice report --sims 20000 > $O/solve.txt 2>&1; echo solve done rc $? >> $O/queue.log
for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level blue-ice --games 1000 --seed $s > $O/fuzz$s.txt 2>&1; echo fuzz $s done rc $? >> $O/queue.log; done
echo ALL >> $O/queue.log
