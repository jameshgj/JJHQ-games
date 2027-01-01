#!/bin/bash
# fuzz, 1000 games a level, seeds 101 and 211; skips what is done
cd /home/claude/work/out/check5
for s in 101 211; do for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do
 f=logs/fj_${s}_$l.txt; [ -f $f.ok ] && continue
 nice node snap/tests/fuzz_j.mjs --games 1000 --level $l --seed $s > $f 2>&1; echo "exit $?" > $f.ok
done; done; touch logs/fuzz.done
