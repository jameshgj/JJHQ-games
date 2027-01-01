#!/bin/bash
# Wait up to $1 seconds (or until a step named in $2 is done), then print only what ended since the last look.
W=/home/claude/work/out/rulesN1; L=$W/logs; end=$(( $(date +%s) + ${1:-0} ))
while [ $(date +%s) -lt $end ]; do [ -n "$2" ] && [ -e $L/$2.ok ] && break; sleep 5; done
n=$(cat $W/.seen 2>/dev/null || echo 0); tail -n +$((n+1)) $L/chain.log | sed 's/ exit / e/'; wc -l < $L/chain.log > $W/.seen
echo "$(date +%H:%M) running:$(while IFS='|' read -r n c; do [ -n "$n" ] && [ -d $L/$n.started ] && [ ! -e $L/$n.ok ] && echo -n " $n"; done < $W/queue.txt) | waiting: $(while IFS='|' read -r n c; do [ -n "$n" ] && [ ! -d $L/$n.started ] && echo x; done < $W/queue.txt | wc -l)"
