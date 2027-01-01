cd /home/claude/work/out/rules8/check2
node A.mjs > out/A.txt 2>&1
node B2.mjs level1 700 2000 > out/B2_level1.txt 2>&1
node B2.mjs long-way-round 700 3000 > out/B2_long-way-round.txt 2>&1
node B2.mjs home-before-dark 700 4000 > out/B2_home-before-dark.txt 2>&1
echo DONE > out/AB.done
