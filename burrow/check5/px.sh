cd /home/claude/work/out/check5
pkill -STOP -f "seed (101|211)"
for v in r0 rB; do for x in 308 332 357; do node px.mjs $v hold-the-line $x .7; done; for x in 180 200 220 238 240; do node px.mjs $v long-way-round $x .4; done; for x in 176 190 196 212 222 232 238 240; do node px.mjs $v home-before-dark $x .4;done; done > logs/px.txt 2>&1
pkill -CONT -f "seed (101|211)"; touch logs/px.done
