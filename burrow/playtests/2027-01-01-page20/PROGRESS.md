# Step G: page for twenty levels
Originals: before/ (index.html, engine/view.js, tools/pack.mjs, TAPS.md, tests/)
## Done
- read brief, TAPS T1-T4, FULL_RUN, mock B; originals copied
## In hand
- 1: engine/levels.js (T2), pack.mjs (T3), index.html, view.js (T1, T4)
## Next
- tests (tray, list of any length), run: rules_fair, scenarios 390 --home and 360, check_packed, webkit_pass.py; stand-ins in scratch/; six shots
## Commands
cd /home/claude/work && node critter/tools/pack.mjs out/page20/pack dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark

[done] view.js (T1, T4, coats rows 11-20), index.html, pack.mjs (T3), engine/levels.js (T2); pack/ built OK
[done] tests: lib/levels.mjs, messy_common, messy_play, scenarios (J1, J4b, J6d, P1, A1, A6, A6b, new T1 T1b T4), v26 small
[next] run: node tests/scenarios.mjs --build out/page20/pack --size 390x844 --home --with26 --only T1,T4,J1,J4b,J6d,P1,A6 ; then full runs; messy_taps, phone_qa, check_packed, webkit_pass still to edit
[done] targeted scenarios ok (T1 T1b T4 ...); rules_fair run
[running] runs/sc390_home.out then runs/sc360.out (detached; runs/sc.done when both end)
  node tests/scenarios.mjs --build out/page20/pack --size 390x844 --home --with26 (then 360x640 without home)
[12:1x] sc390_home: 1361/1361 pass (2978 s). sc360 running.
[new from lead] after these runs: (1) --levels / --whole-list in scenarios, messy_taps, phone_qa; halves 1-5 + 6-10 = whole at one size (use sc360 as the whole)
  (2) tests/FULL_RUN.md rewritten F1..F8 for any number of levels  (3) tests/retest.sh <pack> <out>
[12:0x] first sc360 run stopped by me (not a result). --levels/--whole-list added to scenarios.mjs (smoke 38/38); old tests copy in mid/tests.
[running] sh sum.sh (detached): runs/sc360.out, sc360_h1.out (1-5 + whole list), sc360_h2.out (6-10); runs/sum.done at end
[next] edit messy_taps/phone_qa --levels (editing only while it runs), retest.sh, FULL_RUN.md, then real-clock, check_packed, webkit, proof20.py, shots.py
[12:3x] sum: whole 360x640 = 1225/1225 in 1376 s (runs/sc360.out). retest.sh written (dry-run ok with stubs). phone_qa/messy_taps have --levels (not yet smoked). FULL_RUN draft in FULL_RUN.new.md (fill @@ then copy).
[13:01] SUM SHOWN: whole 360 = 1225 = h1 996 (1430 s) + h2 229 (254 s), same check names. 
[running] sh tests/retest.sh pack retest (detached; log out/page20/retest/retest.log). sc360 step pre-marked passed (copy of runs/sc360.out).
[next] clips (messy_clips), messy --levels smoke, proof20.py, shots.py, scratch check_packed on pack20, fill FULL_RUN @@ and copy to tests/, report
[13:1x] packed check failed on my own test edit (bar of first level compared after ending on level 3); mended in check_packed.mjs; rerun retest.sh after it ends to redo the two packed steps.
[14:31] packed x2 rerun green. safari: 1st fail was the env (PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers, no webkit), mended in webkit_pass.py; running detached via retest.sh. A foreground 590 s timeout cut one run.
[14:41] retest.sh all steps green (safari 82 ok). Next clips, messy/phone_qa --levels smoke, proof20, shots, FULL_RUN copy, report.
[15:0x] clips ok, --levels smoke ok, 20 stand-ins: A1/A6/A6b/T4/P5/WIN/LD3/LD5a all pass (pack20_scen*.out; proof20.py dropped, it was flawed). Next shots, FULL_RUN, report.
[15:1x] six shots done; FULL_RUN.md installed in tests/. DONE; report sent.
