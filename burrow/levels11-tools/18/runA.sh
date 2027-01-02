cd /home/claude/work/out/level18
PASS=1,2,4 node pace3.mjs > pace3.txt 2>&1
for f in 20 50 60 120; do echo "FPS $f"; PASS=1 FPS=$f node pace3.mjs | tail -2; done >> pace3.txt 2>&1
for f in 20 30 60; do FPS=$f node fall3.mjs; done > fall3.txt 2>&1; FPS=120 STEP=2 node fall3.mjs >> fall3.txt 2>&1
node back.mjs > back.txt 2>&1
node first.mjs > first.txt 2>&1
node shelf2.mjs > shelf2.txt 2>&1; node edge.mjs >> shelf2.txt 2>&1; node pit2.mjs > pit2.txt 2>&1
cd /home/claude/work/critter
for s in 13 59; do node tests/fuzz_rules.mjs --level both-sides --games 1000 --seed $s > /home/claude/work/out/level18/fuzz_$s.txt 2>&1; done
echo DONE > /home/claude/work/out/level18/runA.done
