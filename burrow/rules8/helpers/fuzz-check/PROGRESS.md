# t3: fuzz bookkeeping mend
Done: steps 1-3; step 4b (shape9_orig/mended_5900532.txt: both report it).
In hand: queue.sh detached (broken1..3 on long-way-round, then ten levels seeds 17 and 13; logs runs/).
FOUND: mended check reports "a spent ... removed no ground" in new games (long-way-round 1700059, level1 1700000); looks real (lemming carved nothing). Verify with owner/ instrumentation after runs.
Next: check logs, oracle verification, report.
Note: new failures looked into (1700059): tunnel given with ground 23 ahead, someone else removes it, L1 walks 1 s and tunnel is spent with 0 cells removed. Real; old check hid it by nearness. 13 such games on long-way-round seed 17.
Seed 17 all ten levels done (compare_s17.txt): counts identical, but mended finds new "removed no ground" games on 6 levels + 1 "stair pieces..." on level1 (1700319). Running oracle.sh (engine-side truth count in owner/), then seed 13.
Geometry version had 1 wrong charge in seed 17 (home-before-dark 1700540), found by owner/ oracle. Replaced by exact owner marker (setter on lem.t). Rerunning steps 3, 4, 5.
runs2/: broken, oracle (0 wrong charges), seed 17 done with owner-marker mend (compare_s17.txt, oracle_s17_summary.txt). Seed 13 running.

REPORT (all paths under /home/claude/work/out/rules8/t3/)

HEADLINE: The mend is done and the false alarm (game 1700358) is gone, but the expected step 5 result did NOT come out. The mended check finds NEW failing games that the old nearness charging hid. On seed 17 long-way-round goes 1 -> 13 failed games, not 1 -> 0. These are not misattributions (checked on the engine side for seed 17). They look like a real rules fault for you to decide on; I did not change the rules or weaken the check.

WHAT WAS WRONG: in play(), the 'dug' handler charged each box to every record in `cutting` whose lemming was in its job's state and near the box (took/owes set on neighbours).

WHAT CHANGED (critter/tests/fuzz_rules.mjs only; diff in fuzz_rules.diff; old copy in before/):
- new `turn` and `watchClock(lem)`: at 'spawn', lem.t becomes a getter/setter that notes who last wrote it. stepLem() starts every turn with b.t += dt, so at 'dug', `turn` is the lemming whose carve it is.
- in 'dug': the loop and `whose` are replaced by `const c = cutting.get(turn)`, with the same took/owes update; a comment says how the owner is found.
- 'stair pieces went with no job and no ground': only `!whose &&` removed. Same meaning (whose > 0 implied somebody was in a cut state).
- failure kinds and wording unchanged.

YOUR ENGINE FACTS: all true as read in rules.js (carve emits at once; 'digging'/'tunnelling' follow the main carve; tidy carves are keep=true). But they were not enough on their own. My first design claimed each box at the following event. One box in 1000-game seed 17 was charged wrongly (home-before-dark 1700540: a break-through tidy box had exactly the columns and rows of the next tunneller's empty bite). I replaced it with the clock marker. The first version is kept in runs/fuzz_rules_geometry_version.mjs; runs/ holds its results, runs2/ the final ones.

STEP 1: before_1700358.txt shows the failure (tunnel given at 334,360, lemming 8, 32.58 s). trace_1700358.txt (script trace_fuzz.mjs): at t=32.584 box i 342..349 j 339..359, ground 0, stair 3. L4 is at x 342.38 (its face 349.38, so it is L4's bite); L8 is at 337.17. The old code charged L4 and L8 both.
STEP 3: after_1700358.txt: no failure.

STEP 4a: breaks in scratch copies, long-way-round seed 17, 1000 games (runs2/broken*.log):
- broken1 (endsAtStair returns false): original 3 failed games, all "stair pieces went and no ground with them or after". Mended 17: the same 3 stair games, 1 new "stair pieces went with no ground for over a second" (1700358), and 13 "removed no ground" (the same 13 as unbroken, so not due to the break).
  Replays: 1700119 both files report it; 1700358 only the mended one reports (over a second).
- broken2 (giveTunnel takes a stair-only first bite): PROVES NOTHING. Mended 12, none absent from the unbroken run. Original 1, which is the 1700358 false alarm.
- broken3 (endsAtStair never gives the job back): original 1 (1700358), mended 14 = the 13 unbroken + 1700358 "removed no ground". So this kind still fires for the break.
  Replay 1700358: original reports both kinds; mended reports only "removed no ground".
  Replays are in runs2/replay_broken*.txt.
STEP 4b: shape9 game 5900532: original and mended both report "a spent Dig, Tunnel or Slant removed no ground", tunnel given at 313,354, lemming 6 (shape9_orig_5900532.txt, shape9_mended_5900532.txt).

STEP 5: all ten levels, 1000 games each, seeds 17 and 13. Won/lost/stuck, actions, jobs taken, releases and refusals are identical between original and mended on all 20 pairs (compare_s17.txt, compare_s13.txt, logs runs2/s17_*, s13_*).
Failed games, original -> mended:
  level              seed 17    seed 13
  dig-down           0 -> 3     0 -> 2
  stand-guard        0 -> 33    0 -> 29
  soft-landing       0 -> 0     0 -> 0
  turn-back          0 -> 0     0 -> 1
  level1             0 -> 10    0 -> 9
  up-and-over        0 -> 0     0 -> 0
  hold-the-line      0 -> 0     0 -> 0
  two-ways-down      0 -> 41    0 -> 50
  long-way-round     1 -> 13    0 -> 13
  home-before-dark   0 -> 15    0 -> 20
Kinds: mostly "removed no ground". Stair kinds: seed 17 level1 1 (1700319); seed 13 level1 1 "over a second" (1300299) + 1 "or after" (1300467), long-way-round 1 "over a second" (1300815), home-before-dark 2 "or after" (one is 1300720).

ARE THE NEW ONES REAL? Seed 17: an engine copy in owner/ marks whose turn it is and counts the ground each lemming itself removes (runs2/oracle_s17_*.log, oracle_s17_summary.txt).
- 0 boxes charged to the wrong lemming on any level.
- 114 jobs flagged "removed no ground", all with 0 ground cells removed; 0 flagged that had removed any.
- level1 1700319: lemming 9's slant took only stair cells.
Seed 13: no full engine-side run. Only replays 1300299, 1300815, 1300720 (0 wrong charges; 1300720 confirmed 0 ground).
Cause, looked into for ONE game only (long-way-round 1700059): tunnel given with the nearest ground 23 units ahead; by the time lemming 1 gets there it has gone; after 1 s the tunnel ends on `open && b.t > 1` in tunnel(), spent, having removed nothing. Only endsAtStair() gives a job back, and only when it meets stair pieces. Replays of examples: runs2/replay_new_*.txt. I did not examine the cause of the others.

ALSO NOTICED, NOT CHANGED: the 'say' handler sets `back` on every matching record that has taken nothing, not only the lemming whose job was given back. That is a similar by-association looseness and could hide a failure. I did not measure whether it does.

NOT RUN: full engine-side check for seed 13; the other test files (scenarios etc.); any run on the live game. No git, no network. The live game was not touched.

DONE
