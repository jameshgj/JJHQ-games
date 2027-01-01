cd /home/claude/work/out/rules8/build4/recheck2
for s in 5 21 22; do node P.mjs rooms 3000 $s > out/P_rooms_$s.txt 2>&1; done
for l in level1:1200 long-way-round:1200 home-before-dark:1200 dig-down:500 stand-guard:500 soft-landing:500 turn-back:500 up-and-over:500 hold-the-line:500 two-ways-down:500; do node P.mjs ${l%%:*} ${l##*:} 9 > out/P_${l%%:*}_9.txt 2>&1; done
echo DONE > out/P.done
for a in level1:500 long-way-round:500 home-before-dark:500 turn-back:500 two-ways-down:500 dig-down:450 soft-landing:450; do node R.mjs ${a%%:*} ${a##*:} 500 > out/R_${a%%:*}.txt 2>&1; done
echo DONE > out/R.done
for f in E2 E4 E5 E6 F3; do node $f.mjs > out/$f.txt 2>&1; done
echo DONE > out/E.done
node D.mjs rooms 4000 > out/D_rooms.txt 2>&1
for l in dig-down home-before-dark long-way-round turn-back two-ways-down; do node D.mjs $l 2000 > out/D_$l.txt 2>&1; done
echo DONE > out/D.done
for l in level1 long-way-round home-before-dark; do node C.mjs $l 300 81000 > out/C_$l.txt 2>&1; done
echo DONE > out/ALL.done
