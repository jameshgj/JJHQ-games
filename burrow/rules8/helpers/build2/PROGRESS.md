PROGRESS (builder 2, rules 8 step 2)
- done: rules.js, checks, all measurements, diffs, report
- in hand: nothing
- next: nothing

REPORT (builder 2, rules 8 step 2)

CHANGE (engine/rules.js)
- Held pieces: cut() leaves the pieces where a job's own bite holds pieces and no ground (b.held); carve() got an 8th argument `held` and takes those still standing in the same carve as the next ground (woodCleared for each, one 'dug' box widened to cover them, set emptied). b.held = null in startDig, startTunnel, jobOver. endsAtStair() and bite() logic unchanged.
- Guard in begin(): at a stair end, if sillTo gives null or the dry run is not 'cut', the tunnel is given back there (ice line if 'hard', else the "never reached the wall" line). No fall-through to a start from the stair's end.
- Comments corrected in cut/carve/bite; one comment in tests/fuzz_rules.mjs (its check unchanged).

CASES
(i) Dig on a piece 3 above ground: held, all 56 cells go with the first ground at 0.567 s (first build: 0.033 s); 854 ground cells, end state identical.
(ii) Tunnel, pieces leaning across its way: go with first ground at 0.467 s; 840 ground, 27 stair; identical.
(iii) Slant through a piece into ground: at 0.7 s; 1182 ground, 87 stair; identical.
(iv) Ice or edge met while holding: the carve refuses before anything goes, job stops, pieces stay, given back.
(v) Held pieces cut by another: skipped, each cell reported once. Laid again before this job reaches ground: the new pieces go too, with the ground (as the design says: "every cell in held that is still a stair piece").
(vi) Dry run no longer finds ground: job ends at the pieces, they stay, given back.
Also: a job that has already taken ground, then holds pieces and ends before more ground, leaves them and stays spent.
held_compare.mjs: 9 single-cutter cases, end state identical to the first build in all 9; only the time the pieces go differs.

CHECKS: 864 -> 943, all pass. 79 added (L and M). On the first build 917 pass, 26 fail (checks_old.txt); none of the 864 existing checks changed or failed. The 26: 9 "no carve takes pieces without ground", 3 two-cutter "pieces all stand", 6 ice/edge/(vi), 4 (v) "held, then cut by the other", 4 lump-left M checks. The 53 passing on both:
 - 27: end state as before, woodCleared said, dug box covers (9 cases x 3): meant to be unchanged.
 - 6: two-cutter "both taken" and "first given back, other spent": the first build also gives the job back; what it got wrong is the pieces.
 - 2: edge "taken" preconditions. 6: M "taken, on its way" preconditions.
 - 8: M wall carved away, and wall turned to ice: given back, nothing laid. From a stair end with only air ahead the first build's fall-through also gave it back (and said 'hard' for ice). Only the lump case shows the fault there (first build: tunnel begun and spent).
 - 4: (v) "each cell goes and is reported once".

MEASURE
1. rules_fair: 943 passed, 0 failed (checks_new.txt).
2. Sims: all ten home 10; 78.809, 70.366, 50.292, 58.182, 87.947, 34.609, 44.753, 83.909, 79.829, 97.552 (sims.txt): as required.
3. Stair table: 970/970 full tunnel, followers 120/120; identical file to the first build's (stair_after.txt).
4. Six games (replay_<rules>_<level>_<seed>.txt). N = "stair pieces went and no ground with them or after", S = "stair pieces went with no ground for over a second", R = "a spent Dig, Tunnel or Slant removed no ground".
   game                       morning   first build   new
   level1 1700319             N         N             none
   level1 1300299             S         S             none
   level1 1300467             R, N      none          none
   long-way-round 1300815     S         S             none
   home-before-dark 1300720   R, N      N             none
   home-before-dark 1300369   N         N             none
   Trace (trace_games_1_5.txt): game 1, the 58 stair cells lemming 9 destroyed on the old rules (82 removals: some were laid again by a builder and cut again) are all standing at the end; its slant is given back at 34.567. Game 5, the 7 cells: all 7 standing at the end; lemming 9's dig stops on the rock at 16.933 and is given back.
5. Fuzz, new rules, failed games 0 in every batch, so nothing to replay (fuzz/*.log, fuzz_summary.txt):
   home-before-dark: 1000 games, won 229, lost 375, stuck at 400 s 396 (passed 238, finish() 32); failed games 0
   level1: 1000 games, won 158, lost 182, stuck at 400 s 660 (passed 166, finish() 39); failed games 0
   long-way-round: 1000 games, won 200, lost 557, stuck at 400 s 243 (passed 205, finish() 20); failed games 0
   two-ways-down: 1000 games, won 202, lost 45, stuck at 400 s 753 (passed 202, finish() 37); failed games 0
   dig-down: 200 games, won 101, lost 4, stuck at 400 s 95 (passed 102, finish() 2); failed games 0
   hold-the-line: 200 games, won 40, lost 139, stuck at 400 s 21 (passed 41, finish() 1); failed games 0
   home-before-dark: 200 games, won 47, lost 94, stuck at 400 s 59 (passed 48, finish() 5); failed games 0
   level1: 200 games, won 30, lost 32, stuck at 400 s 138 (passed 31, finish() 4); failed games 0
   long-way-round: 200 games, won 44, lost 124, stuck at 400 s 32 (passed 44, finish() 3); failed games 0
   soft-landing: 200 games, won 90, lost 110, stuck at 400 s 0 (passed 90, finish() 0); failed games 0
   stand-guard: 200 games, won 38, lost 136, stuck at 400 s 26 (passed 40, finish() 1); failed games 0
   turn-back: 200 games, won 67, lost 72, stuck at 400 s 61 (passed 70, finish() 4); failed games 0
   two-ways-down: 200 games, won 35, lost 5, stuck at 400 s 160 (passed 35, finish() 3); failed games 0
   up-and-over: 200 games, won 103, lost 2, stuck at 400 s 95 (passed 110, finish() 2); failed games 0
   (The first four are seed 13, 1000 games; the other ten seed 5, 200 games.)
6. rules_step2.diff, rules_fair_step2.diff, fuzz_rules_step2.diff, rules_all.diff.

DESIGN: I did not find it wrong. Silent points decided as above (relaid pieces go; a spent job's held pieces stay; sillTo null takes the tunnel line).

NOT RUN / NOT DONE: tests/sweep.mjs, other test files, fuzz seeds 23, 67, 311, 733, anything in a browser. view.js was only read: its 'dug' handler takes the widened box (a baked dig redraws a taller strip of the shaft picture); not looked at on a page. TAPS.md not touched and does not yet state the new rule.

DONE
