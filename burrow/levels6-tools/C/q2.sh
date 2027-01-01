cd /home/claude/work/out/levels6/C; L=$PWD/logs; K=/home/claude/work/critter
for l in two-ways-down long-way-round; do node $K/tests/sweep.mjs $PWD/before_root --level $l --all --spare --json $L/sw_before_$l.json > $L/sw_before_$l.txt 2>&1; echo "sweep before $l exit $? $(date +%T)"; done
cd /home/claude/work/out/check4
node fine.mjs long-way-round 163 238.9 0.1 0 > $L/fine.txt 2>&1; echo "fine exit $? $(date +%T)"
node wall9b.mjs > $L/wall9b.txt 2>&1; echo "wall9b exit $? $(date +%T)"
node door9.mjs > $L/door9.txt 2>&1; echo "door9 exit $? $(date +%T)"
node door9b.mjs > $L/door9b.txt 2>&1; echo "door9b exit $? $(date +%T)"
cd /home/claude/work/out/levels6/B2
node ae.mjs /home/claude/work/out/levels6/C/before/long-way-round 54 > $L/ae_before.txt 2>&1; echo "ae before exit $? $(date +%T)"
node ae.mjs $K/levels/long-way-round 54 > $L/ae_after.txt 2>&1; echo "ae after exit $? $(date +%T)"
echo Q2DONE
