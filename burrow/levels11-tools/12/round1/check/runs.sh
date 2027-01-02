cd /home/claude/work/out/levels11/12/check
while pgrep -f 'node (two|sloppy).mjs' >/dev/null; do sleep 2; done
node two.mjs 300 > two300.log 2>&1
node loss.mjs > loss.log 2>&1
cd /home/claude/work/critter
for s in 101 2027; do node tests/fuzz_rules.mjs --level blue-ice --games 1000 --seed $s > /home/claude/work/out/levels11/12/check/fuzz$s.log 2>&1; done
echo ALL DONE > /home/claude/work/out/levels11/12/check/runs.done
