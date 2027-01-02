cd /home/claude/work/out/level18
node skip.mjs tunnel0 25000 1 > skip_tunnel0.txt 2>&1
node skip.mjs build0 25000 1 > skip_build0.txt 2>&1
node skip.mjs guard1 25000 1 > skip_guard1.txt 2>&1
echo DONE > runD.done
