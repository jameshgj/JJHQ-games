. /home/claude/work/out/rules2f/common.sh
while kill -0 15753 2>/dev/null; do sleep 30; done
[ -f $L/fuzz_dig-down_23_after.ok ] || echo "orphan ended" > $L/fuzz_dig-down_23_after.ok
for s in 23 67; do for l in $LEVELS; do fuzz $l $s; done; done
for l in $LEVELS; do solve $l; done
echo done > $L/front.done
