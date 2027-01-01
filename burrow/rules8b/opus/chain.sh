#!/bin/bash
# One fuzz run at a time over the broken copies; waits while opus/HOLD exists. Results in opus/o/fz/
P=/home/claude/work/out/rules8/opus; mkdir -p $P/o/fz
while read -r b l s g; do [ -z "$b" ] && continue
  f=$P/o/fz/$b.$l.$s.txt; [ -s "$f" ] && continue
  while [ -e $P/HOLD ]; do sleep 1; done
  t0=$(date +%s); (cd $P/broke/$b && nice -n 19 node tests/fuzz_rules.mjs --level $l --games $g --seed $s > $f.part 2>&1); mv $f.part $f
  echo "$b $l $s: $(grep -o 'failed games [0-9]*' $f) of $g, $(( $(date +%s) - t0 )) s | $(grep -o 'FAIL .* in [0-9]* games' $f | sed 's/FAIL //' | tr '\n' ';')" >> $P/o/fz/log.txt
done < $P/s/queue.txt
echo done > $P/o/fz/chain.done
