cd /home/claude/work/out/rules8
(cd snap3/critter; time node tests/rules_fair.mjs) > check2/out/fair_snap3.txt 2>&1
for d in snap3 pristine; do (cd $d/critter; for l in dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark; do node tests/sim.mjs $l | tail -1; done) > check2/out/sims_$d.txt 2>&1; done
for k in pristine_rules getsin_yes getsin_no begin_no_look no8_undone bit_stair bit_stair_keep never_back; do (cd check2/brk/$k; node tests/rules_fair.mjs) > check2/out/fair_$k.txt 2>&1; done
(cd snap3/critter; for a in "long-way-round 1700358" "level1 1700319" "level1 1300299" "level1 1300467" "long-way-round 1300815" "home-before-dark 1300720" "home-before-dark 1300369"; do set -- $a; echo "== $a"; node tests/fuzz_rules.mjs --level $1 --replay $2 | tail -4; echo "exit $?"; done) > check2/out/replays.txt 2>&1
echo DONE >> check2/out/replays.txt
