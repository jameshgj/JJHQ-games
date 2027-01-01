cd /home/claude/work/out/rules8/check3r; mkdir -p out
R=/home/claude/work/out/rules8
(cd $R/snap6/critter; node tests/rules_fair.mjs) > out/fair_snap6.txt 2>&1
for k in pristine_rules getsin_yes getsin_no thru_true thru_false face_first begin_noask; do (cd brk/$k; node tests/rules_fair.mjs) > out/fair_$k.txt 2>&1; done
for d in snap6 pristine; do (cd $R/$d/critter; for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do node tests/sim.mjs $l | tail -1; done) > out/sims_$d.txt 2>&1; done
(cd $R/snap6/critter; for a in "long-way-round 1700358" "level1 1700319" "level1 1300299" "level1 1300467" "long-way-round 1300815" "home-before-dark 1300720" "home-before-dark 1300369"; do set -- $a; echo "== $a"; node tests/fuzz_rules.mjs --level $1 --replay $2 > /tmp/claude-0/r.txt 2>&1; echo "exit $?"; tail -3 /tmp/claude-0/r.txt | cut -c1-300; done) > out/replays.txt 2>&1
echo DONE > out/G.done
