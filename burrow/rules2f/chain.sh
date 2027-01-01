#!/bin/sh
# Everything heavy, one at a time. Each step is skipped if its .ok file is there, so this can be started again after a stop.
O=/home/claude/work/out/rules2f; L=$O/logs; C=/home/claude/work/critter; B=$O/before_tree; P=$O/probe
LEVELS="dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark"
quiet() { while pgrep -f 'node [^ ]*tests/scenarios\.mjs' >/dev/null; do sleep 120; done; }
run() { # name, command...
  n=$1; shift
  [ -f $L/$n.ok ] && return
  quiet; s=$(date +%s); "$@" > $L/$n.log 2> $L/$n.err; e=$?
  echo "$e $(( $(date +%s) - s ))s" > $L/$n.ok; echo "$(date +%H:%M) $n exit $e" >> $L/chain.log
}
l10() { cd $P && RULES=$P/r/$1.mjs nice node stairjobs.mjs home-before-dark 208 236 4 4; }
run l10_jobs_before l10 before
run l10_jobs_after l10 after_B
for l in $LEVELS; do
  run sweep_${l}_after  nice node $C/tests/sweep.mjs --level $l --all --spare --json $L/sweep_${l}_after.json
  run sweep_${l}_before nice node $B/tests/sweep.mjs --level $l --all --spare --json $L/sweep_${l}_before.json
done
for s in 23 67; do for l in $LEVELS; do run fuzz_${l}_${s}_after nice node $C/tests/fuzz_rules.mjs --games 1000 --level $l --seed $s; done; done
for l in $LEVELS; do
  set -- $(node -e "const r=require('$O/before/reports/$l.json');console.log(r.search.sims, r.seed)")
  run solve_${l}_after  nice node $C/tests/solve.mjs $l report --sims $1 --seed $2
  run solve_${l}_before nice node $B/tests/solve.mjs $l report --sims $1 --seed $2
done
for s in 23 67; do for l in $LEVELS; do run fuzz_${l}_${s}_before nice node $B/tests/fuzz_rules.mjs --games 1000 --level $l --seed $s; done; done
echo done > $L/chain.done
