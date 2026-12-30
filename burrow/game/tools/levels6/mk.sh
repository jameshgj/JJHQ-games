# mk.sh <name>... : build levels and play their demos
cd /home/claude/work/critter
for n in "$@"; do python3 /home/claude/work/out/levels6/gen2.py $n; python3 tools/blueprint.py levels/$n >/dev/null || exit 1; cp levels/$n/start.jpg levels/$n/start_flat.jpg
echo "== $n"; node tests/sim.mjs $n; done
