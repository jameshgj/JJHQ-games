cd /home/claude/work/out/level18
for k in ab c1 c2 d e; do node ae18.mjs $k > ae18_$k.txt 2>&1; done
FPS=60 node ae18.mjs ab c1 c2 > ae18_60.txt 2>&1
echo DONE > runE.done
