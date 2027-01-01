cd /home/claude/work/out/levels6/C; L=$PWD/logs; K=/home/claude/work/critter
for l in two-ways-down long-way-round; do node $K/tests/sweep.mjs --level $l --all --spare --json $L/sw_after_$l.json > $L/sw_after_$l.txt 2>&1; echo "sweep after $l exit $? $(date +%T)"; done
cd /home/claude/work/out/check4
node second8.mjs 232 > $L/second8.txt 2>&1; echo "second8 exit $? $(date +%T)"
node line8b.mjs 145 200 0 > $L/line8b_d0.txt 2>&1; echo "line8b d0 exit $? $(date +%T)"
node line8b.mjs 154 178 3 > $L/line8b_d3.txt 2>&1; echo "line8b d3 exit $? $(date +%T)"
node line8c.mjs > $L/line8c.txt 2>&1; echo "line8c exit $? $(date +%T)"
echo Q1DONE
