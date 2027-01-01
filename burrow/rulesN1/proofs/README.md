# Stair proofs on any version of the rules

Choose the rules: `bash proofs/run.sh <before|8b|after> <script> [args]` (sets `GAME=<tree>`; `RULES=<rules.js>` overrides the rules file). Results of the queue are in `../logs/<name>.log`. survey.mjs takes two trees as arguments and ignores RULES.

## Edits (paths only, nothing measured differently)
- b/lib.mjs, b/f/lib.mjs (check3/check4): ROOT = GAME, rules = RULES. b/tunstair2.mjs: one version (the chosen one) for its two hard-coded ones.
- b/h.mjs (opus): new = RULES/GAME, old = v/tree_r0 (rules before 8b). b/noguard.mjs: demo.js from GAME; env CAP overrides its wall-clock limit. b/skip9.mjs, b/survey.mjs, b/f/rest.mjs, b/f/fine.mjs: unchanged.
- a/stairjobs.mjs: rules and levels from RULES/GAME; its json output is named `_run`.
- c5/lib.mjs: r0, r3, rA from v/ (r0 = 467e5fa, r3 = 8fba87d, rA = r3 + the wave line); "rB" in every output = the chosen version; levels and replay.js from GAME.
- c5/mut.mjs, mut2run.mjs: break the chosen rules; new check = GAME/tests, old = v/fuzz_old.mjs (0aaf7b4); output under env OUT.
- c5/j.mjs: rewritten (the original needs a file mkjudge.mjs builds): same replay, judge = before_tree's fuzz check so the taps are his, "new" = chosen, "old" = r0.
- c5/px.sh: own folder, VERS (default rB). New pxsum.py adds up its output.
- v/ is made by `bash v/make.sh <clone> <folder>` (old rules from the history). "pred" below = line (b) plus the wave and ice hunks, patched by the helper to predict; not kept.

## Left out
fuzz.sh (caller runs the fuzz); trace.mjs (a frame trace, no number to read); mkjudge.mjs and mut2.mjs (generators); noguard10, the other opus probes, check3/4 other scripts (not asked).

## Runs (names get `_after`; times are rough, from short runs on a loaded machine)
Labels: "got" = run by me already; others are queued, not yet checked.

| name | command (after run.sh after) | read | expected on joined, and why | time |
|---|---|---|---|---|
| tunstair | b/tunstair2.mjs | counts | tunnelled 201 (got 8b 201, pred 201; r0 26/161/14 as recorded; before 40/161/0) | 3 s |
| skip9 | b/skip9.mjs | "passed with no Guard" after `new` | 0 of 102 (got 8b 0; 25 on 6a4e0e4 as recorded) | 15 s |
| survey_l1, l9, l10 | b/survey.mjs v/tree_r0 after_tree LEVEL | sum of `x -> tunnelled*` rows on the right; SLIVER on the right | 222 / 116 / 328, no SLIVER on the right (got 8b; left side gives 150/59/89, slivers 23/16/41 as recorded) | 15 s each |
| fine_l7t, l9t, l7h, l9h | b/f/fine.mjs LEVEL from to step | last line "bad N of M" | 0 of 760, 942, 310, 310 (got 8b l7t 0 of 760; rest queued) | 30 s all |
| px | c5/px.sh + pxsum | per level "total losing, ice cut" | L9, L10: 0 losing, ice cut 0 everywhere; L7 loses by dig/slant (jobs the level lacks), as before | 3 min |
| sl9 | c5/sl9.mjs | rB lines: ICE CUT | none for rB. r0 lines do cut | 2 min |
| gb | c5/gb.mjs | rB taken / givenBack / cutIce | L9 28/28, L10 60/60, L7 104/14, cutIce 0 (got before and pred; old fault "d", not meant to change) | 12 s |
| p5 | c5/p5.mjs 0 500 | ICE CUT NEW, SPENT, "not as oracle" | offers 6435, no ICE CUT NEW, old ice 92. CHANGES ON PURPOSE: its oracle is the old Tunnel, so many "tunnel not as oracle" (noWall, edge, hard, walks: 8b's Tunnel) and "TAKEN WITHOUT CUTTING ICE, NOW REFUSED" 6 (before 1), Tunnel only (pred). Dig and Slant must stay "as oracle"; before's 1 "slant SPENT NO GROUND" (c317, old) is gone on pred | 45 s |
| st_l10, l9, l7 | a/stairjobs.mjs LEVEL from to step 4 | TOTAL line | cut {} on all three (must). Lost: L7 4375, L9 0, L10 0. Tunnel "taken" counts may differ from before (8b takes Tunnels on stairs that lead to a wall, refuses others); a lost Tunnel tap would be a finding | about 1 h all |
| p3r ×5 levels | c5/p3r.mjs LEVEL | "old hole", "NEW HOLE" | holes 205/40/95/165/150 = 655 under r0, no NEW HOLE, places sum 4974 (got before); "loses more" 10 on L9 and L10 is by design | 7 s each |
| p3n ×3 | c5/p3n.mjs LEVEL | "not ten home" for r0 and rB | r0 144/148/148 of 375, rB 0 | 2-4 min each |
| p1 | c5/p1.mjs | home/lost, times | all 10/0, same times and ground hash r0 and rB (got before). Words and waver differ; a false in "r3~rA but words" compares old files only | 15 s |
| p4b, p4 | c5/p4b.mjs, p4.mjs | rB "bad" | bad 0 (got before p4b: 0; 994 / 1014 / 1451 / 413); waver is arrival 8, none with 7 | 40 s each |
| p2o | c5/p2o.mjs 0 2000 | equal / answer | 1105 of 1108, 3 "T / noWall" (got before and pred, same) | 12 s |
| p2 | c5/p2.mjs r0 rB 0 3100 | keys with AIR, SPENT0 | none. Answer differences for Tunnel are expected (floor rule and 8b) | 4 min |
| p3 | c5/p3.mjs 1000 1200 | "FOLLOWER FALLS", "STAIR OVER GROUND", "UNDER ITS OWN FEET", "FAR END MOVED" | none; checker: 2 newly refused under a low roof; 1200 worlds, 926 old holes -> 0 | 3 min |
| j_adv_c | c5/j.mjs level1 21100059 | "new" list | CHANGES ON PURPOSE: before shows "a spent Build laid no piece"; 8b gives the Build back, so [] (got both) | 3 s |
| p3s_l7, l9 | c5/p3s.mjs LEVEL a b .1 | r0 vs rB home/lost | same for both (brink places a natural walker cannot reach) | 2 s |
| c317 | c5/c317.mjs | rB answers | old made-up case "Slant spent for nothing"; no claim | 1 s |
| mut, mut2 | c5/mut.mjs, mut2run.mjs | failed games per broken copy | before: new 59 / old 49, floor 4/0, reach 5/0; pieces 24/22. On joined rules "no match" for aloneCuts, tenthSliver, cutAlone (8b rewrote that code): those rows then test nothing, ignore. oldFloor, noReach, noBite, iceWood still apply; counts will differ (new fuzz check) | 10 + 3 min |
| noguard | b/noguard.mjs long-way-round 900 1 now | keys starting PASSED | none; random, CAP 5 min | 5 min |
