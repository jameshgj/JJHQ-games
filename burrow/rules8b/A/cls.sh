#!/bin/bash
# cls.sh <out folder> <games> "<level:seed> ...": copies the live game into A/harness and classifies every failing game there
A=/home/claude/work/out/rules8/A; O=$1; mkdir -p $O; rm -f $O/done
cp -r /home/claude/work/critter/engine /home/claude/work/critter/tests /home/claude/work/critter/levels $A/harness/
for p in $3; do l=${p%:*}; s=${p#*:}; node $A/classify.mjs $A/harness $l $2 $s | grep '^J' > $O/cls_$l.$s.txt; done
echo done > $O/done
