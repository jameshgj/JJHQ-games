#!/bin/bash
# One worker of the run queue. Two of these run at once (the machine has two cores).
# The queue is $W/queue.txt, one step a line: name|command. A step is claimed by making logs/<name>.started, so no step
# runs twice; its end is written to logs/<name>.ok ("exit seconds"). Lines may be added while the workers run.
# The workers stop when $W/stop exists and nothing is left to claim.
W=/home/claude/work/out/rulesN1; L=$W/logs
while true; do
  got=
  while IFS='|' read -r n cmd; do
    [ -z "$n" ] && continue
    [ -e "$L/$n.ok" ] && continue
    mkdir "$L/$n.started" 2>/dev/null || continue
    got=1; t0=$(date +%s)
    ( cd $W && nice -n 5 bash -c "$cmd" ) > "$L/$n.log" 2> "$L/$n.err"; e=$?
    echo "$e $(( $(date +%s) - t0 ))s" > "$L/$n.ok"; echo "$(date +%H:%M) $n exit $e $(( $(date +%s) - t0 ))s" >> "$L/chain.log"
    break
  done < $W/queue.txt
  [ -z "$got" ] && { [ -e $W/stop ] && exit 0; sleep 10; }
done
