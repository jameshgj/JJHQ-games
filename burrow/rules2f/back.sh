. /home/claude/work/out/rules2f/common.sh
for s in 67 23; do for l in $REV; do fuzz $l $s; done; done
for l in $REV; do solve $l; done
echo done > $L/back.done
