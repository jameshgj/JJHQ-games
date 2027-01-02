#!/bin/sh
# the proof again with FOUR Tunnels (the second check's finding); one heavy run at a time, into round2/tray4/
O=/home/claude/work/out/levels11/12/round2
T=$O/tray4
G=/home/claude/work/critter
cd $G; node tests/sweep.mjs --level blue-ice --all --spare --json $T/sweep.json > $T/sweep.txt 2>&1; echo "$(date +%H:%M:%S) sweep done rc $?" >> $T/queue.log
cd $O; node one.mjs > $T/one.txt 2>&1; echo "$(date +%H:%M:%S) one done rc $?" >> $T/queue.log
cd $G; for s in 13 59 17 71; do node tests/fuzz_rules.mjs --level blue-ice --games 1000 --seed $s > $T/fuzz$s.txt 2>&1; echo "$(date +%H:%M:%S) fuzz $s done rc $?" >> $T/queue.log; done
cd $O; node loss.mjs > $T/loss.txt 2>&1; echo "$(date +%H:%M:%S) loss done rc $?" >> $T/queue.log
cd $O; node tap.mjs 1000 0.5,1,2,4 > $T/tap.txt 2>&1; echo "$(date +%H:%M:%S) tap done rc $?" >> $T/queue.log
cd $O; node clumsy.mjs 1000 > $T/clumsy.txt 2>&1; echo "$(date +%H:%M:%S) clumsy done rc $?" >> $T/queue.log
cd $T; cp $O/lib.mjs $O/rows.mjs $O/package.json . 2>/dev/null; node rows.mjs > rows.txt 2>&1; echo "$(date +%H:%M:%S) rows done rc $?" >> $T/queue.log
cd $G; node tests/solve.mjs blue-ice report --sims 20000 > $T/solve.txt 2>&1; echo "$(date +%H:%M:%S) solve done rc $?" >> $T/queue.log
echo "$(date +%H:%M:%S) ALL" >> $T/queue.log
