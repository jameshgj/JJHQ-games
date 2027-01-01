# every proof of the level as it lies in the working copy, in two lanes. usage: bash proofs.sh   (about an hour; writes tables/, check/final/)
H=/home/claude/studio/burrow/levels11-tools/14; T=$H/tables; W=/home/claude/work/critter; mkdir -p $T $H/check/final
rm -f $T/DONE_A $T/DONE_B
( cd $W; node tests/sweep.mjs --level the-scout --all --spare --json $T/sweep.json > $T/sweep.txt 2>&1
  cd $H; node sweepsum.mjs > $T/sweep_summary.txt 2>&1; node extra.mjs > $T/extra.log 2>&1; node late.mjs > $T/late.log 2>&1
  node hunt.mjs 20000 1 full glide > $T/hunt_a.txt 2>$T/hunt_a.err; cd $W; node tests/solve.mjs the-scout report --sims 20000 --seed 1 > $T/solve.txt 2>&1
  md5sum $W/levels/the-scout/mask.bin > $T/DONE_A ) &
( cd $W; for n in 13 59 17 71; do node tests/fuzz_rules.mjs --level the-scout --games 1000 --seed $n > $T/fuzz$n.txt 2>&1; echo "exit $?" >> $T/fuzz$n.txt; done
  cd $H/check; node claims.mjs > final/claims.txt 2>&1; node fine.mjs > final/fine.txt 2>&1; node taps.mjs > final/taps.txt 2>&1; node missing.mjs 200 > final/missing.txt 2>&1
  (cd final; node ../sweep1.mjs 0 1 > sweep1.log 2>&1; node ../sweep2.mjs 5 600 > sweep2.log 2>&1); node tap.mjs 300 > final/tap.txt 2>&1
  cd $H; node hunt.mjs 20000 2 build tunnel guard > $T/hunt_b.txt 2>$T/hunt_b.err
  md5sum $W/levels/the-scout/mask.bin > $T/DONE_B ) &
wait
