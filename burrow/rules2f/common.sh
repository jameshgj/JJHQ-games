O=/home/claude/work/out/rules2f; L=$O/logs; C=/home/claude/work/critter; B=$O/before_tree
quiet() { while pgrep -f 'node [^ ]*tests/scenarios\.mjs' >/dev/null; do sleep 120; done; }
run() { # name, command...; a step is claimed by its .started folder so that two scripts never run it both
  n=$1; shift
  [ -f $L/$n.ok ] && return
  mkdir $L/$n.started 2>/dev/null || return
  quiet; t0=$(date +%s); "$@" > $L/$n.log 2> $L/$n.err; e=$?
  echo "$e $(( $(date +%s) - t0 ))s" > $L/$n.ok; echo "$(date +%H:%M) $n exit $e" >> $L/chain.log
}
sweeps() { for l in "$@"; do
  run sweep_${l}_after  nice node $C/tests/sweep.mjs --level $l --all --spare --json $L/sweep_${l}_after.json
  run sweep_${l}_before nice node $B/tests/sweep.mjs --level $l --all --spare --json $L/sweep_${l}_before.json
done; }
fuzz() { run fuzz_${1}_${2}_after nice node $C/tests/fuzz_rules.mjs --games 1000 --level $1 --seed $2; }
solve() { set -- $1 $(node -e "const r=require('$O/before/reports/$1.json');console.log(r.search.sims, r.seed)")
  run solve_${1}_after nice node $C/tests/solve.mjs $1 report --sims $2 --seed $3; }
LEVELS="dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark"
REV="home-before-dark long-way-round two-ways-down hold-the-line up-and-over level1 turn-back soft-landing stand-guard dig-down"
