# the final proofs, one process at a time
cd /home/claude/work/critter
L="up-and-over hold-the-line two-ways-down long-way-round home-before-dark"
O=/home/claude/work/out/levels6
: > $O/final.log
for n in $L; do echo "sim $n $(node tests/sim.mjs $n)" >> $O/final.log; echo "toend $n $(node tests/sim.mjs $n --to-end)" >> $O/final.log; done
for n in $L; do nice -n 15 node tests/solve.mjs $n report --sims 1000 --seed 1 > $O/${n}_solve.txt 2>&1; echo "solve $n exit $?" >> $O/final.log; done
for n in $L; do nice -n 15 node tests/fuzz_rules.mjs --level $n --games 500 > $O/${n}_fuzz.txt 2>&1; echo "fuzz $n exit $?" >> $O/final.log; done
cd $O
bash run_probes.sh up-and-over 0 1;                 echo "probe up-and-over" >> final.log
bash run_probes.sh hold-the-line 0 1 2;             echo "probe hold-the-line" >> final.log
bash run_probes.sh long-way-round 0 1 2 3 4;        echo "probe long-way-round" >> final.log
bash run_probes.sh two-ways-down 0 1 2 3;           echo "probe two-ways-down" >> final.log
bash run_probes.sh home-before-dark 0 1 3 4 5;      echo "probe home-before-dark" >> final.log
echo ALLDONE >> final.log
