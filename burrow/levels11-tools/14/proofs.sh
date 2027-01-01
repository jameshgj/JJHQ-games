# every proof of the level as it lies in the working copy, in two lanes. usage: bash proofs.sh   (about 45 minutes; writes tables/ and check/final/)
H=/home/claude/studio/burrow/levels11-tools/14; T=$H/tables; W=/home/claude/work/critter; K=$H/check; mkdir -p $T $K/final
rm -f $T/DONE_A $T/DONE_B; printf 'sweep1-*.json\nsweep2-*.json\n' > $K/final/.gitignore
( cd $W; node tests/sweep.mjs --level the-scout --all --spare --json $T/sweep.json > $T/sweep.txt 2>&1
  cd $H; node sweepsum.mjs > /dev/null 2>&1; node extra.mjs > $T/extra.log 2>&1; node late.mjs > $T/late.log 2>&1
  cd $W; node tests/solve.mjs the-scout report --sims 20000 --seed 1 > $T/solve.txt 2>&1; cp tests/reports/the-scout.json $T/solve-report.json
  cd $H; node hunt.mjs 5000 1 full glide > $T/hunt_a.txt 2>$T/hunt_a.err
  md5sum $W/levels/the-scout/mask.bin > $T/DONE_A ) &
( cd $W; for n in 13 59 17 71; do node tests/fuzz_rules.mjs --level the-scout --games 1000 --seed $n > $T/fuzz$n.txt 2>&1; echo "exit $?" >> $T/fuzz$n.txt; done
  cd $H; (node ab.mjs; node builds.mjs; node tunnels.mjs; node guards.mjs; node burrowend.mjs now) > $T/places.txt 2>&1
  cd $K; (node burrow_build.mjs) > final/burrow_build.txt 2>&1; node claims.mjs > final/claims.txt 2>&1; node fine.mjs > final/fine.txt 2>&1; node taps.mjs > final/taps.txt 2>&1; node missing.mjs 200 > final/missing.txt 2>&1
  (cd final; node ../sweep1.mjs 0 1 > sweep1.log 2>&1; node ../sweep2.mjs 5 600 > sweep2.log 2>&1; node ../sum2.mjs > sum2.txt 2>&1); node tap.mjs 300 > final/tap.txt 2>&1
  (cd $H; for dt in 0.0166667 0.05; do echo "== builds at $dt"; node builds.mjs $dt | grep -v '^  x .*refused'; done; cd check; for dt in 0.0166667 0.05; do echo "== claims at $dt"; DT=$dt DX=9 node claims.mjs | cut -c1-170 | head -11; done; node demo_replay.mjs | head -3) > $T/frames.txt 2>&1
  cd $H; node hunt.mjs 5000 2 build tunnel guard > $T/hunt_b.txt 2>$T/hunt_b.err
  md5sum $W/levels/the-scout/mask.bin > $T/DONE_B ) &
wait
