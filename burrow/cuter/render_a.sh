cd /home/claude/work/out/cuter
R=0.45,0.012,0.012; T=0.008,0.15,0.20; M=0.62,0.30,0.004; P=0.16,0.018,0.22; G=0.03,0.19,0.035; B=0.015,0.055,0.36
./wool_one.sh a_front_1.png asnow front 0 $R 576 32
./wool_one.sh a_walk_1.png asnow walk 0 $R 576 32
./wool_one.sh a_front_2.png winter front 0 $T 576 32
./wool_one.sh a_walk_2.png winter walk 0.5 $T 576 32
./wool_one.sh a_front_3.png rusty front 0 $M 576 32
./wool_one.sh a_walk_3.png rusty walk 0.125 $M 576 32
./wool_one.sh a_front_4.png golden front 0 $P 576 32
./wool_one.sh a_walk_4.png golden walk 0.625 $P 576 32
./wool_one.sh a_walk_5.png palebib walk 0.375 $G 384 32
./wool_one.sh a_walk_6.png brown walk 0.875 $B 384 32
echo END >> r/wtimes.txt
