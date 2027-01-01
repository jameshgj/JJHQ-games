#!/bin/bash
# What the run queue has done, is doing and still has to do.
W=/home/claude/work/out/rulesN1; L=$W/logs
echo "$(date +%H:%M) done:"; cat $L/chain.log 2>/dev/null | tail -${1:-40}
echo "running:"; while IFS='|' read -r n cmd; do [ -n "$n" ] && [ -d $L/$n.started ] && [ ! -e $L/$n.ok ] && echo "  $n"; done < $W/queue.txt
echo "waiting: $(while IFS='|' read -r n cmd; do [ -n "$n" ] && [ ! -d $L/$n.started ] && [ ! -e $L/$n.ok ] && echo -n "$n "; done < $W/queue.txt)"
