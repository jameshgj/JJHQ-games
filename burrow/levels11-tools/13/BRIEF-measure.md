# Brief: the long runs and the measurements of Level 13 (Sonnet helper)
Critter Escape is a phone game: ten lemmings walk, the player taps a job (here: Guard x1, Build x3) and then a lemming. Level 13,
`step-by-step`, is finished as a shape; you measure it. Look at `/home/claude/work/critter/levels/step-by-step/sketch.png` once.
Work in `/home/claude/studio/burrow/levels11-tools/13/` (scripts there: read `lib.mjs`, `fine.mjs`, `haz.mjs`, `guards.mjs` first; they are
short). Write NEW files there only; never change the level, the demo, the rules, the tests, or a script that is there (copy it if you need
another version). No network, no git, no other agents. One heavy run at a time (another helper uses the second core): `setsid nohup ... &`
to a log file, looked at no more often than every 5 minutes; use the waiting time for the short items. Never claim a run you did not make.
1. FUZZ, from `/home/claude/work/critter`: `node tests/fuzz_rules.mjs --level step-by-step --games 1000 --seed 13`, then 59, 17, 71, to
   `fuzz_<seed>.txt`. Report failed games (0 is wanted); if one fails, its seed, its kind, and a replay.
2. SOLVER: `node tests/solve.mjs step-by-step report --sims 8000 --seed 1` (and seed 2) to `solve_1.txt`, `solve_2.txt`; copy
   `tests/reports/step-by-step.json` beside them after each, then remove it from `tests/reports/`. Report: how many games it tried, how many
   passed, every job set that passed; whether any pass used fewer than two Builds or no Guard. For a pass with no Guard: say exactly how.
   Is there any pass in which NO Build was begun on a stair? (If the report does not say, replay its wins with a script and look at the
   height of each Build: on a stair the feet are above the floor, y < 520.)
3. FRAME RATES: the windows of `fine.mjs 370 219 302 3 90 195` at 20, 30 and 60 frames a second (`play(..., {dt})`), and with the Guard at
   252, 275, 330 and 425 instead of 370 at 30 (a first Build right of the Guard cannot be given: skip those). Games, and every one that is
   not ten home.
4. ONE STAIR: no single Build on the ground, left- or right-going, at any x in steps of 0.5, brings anybody home, at 20, 30 and 60.
5. THE ONE GUARD GIVEN ELSEWHERE: to every walker at every half second up to 40 s (on the floor, on a stair, before or after the Builds of
   the demo), the demo's Builds going on. Home and lost by kind, where and when, in a table of at most 20 lines.
6. THE PLAYER'S TIME: with the Guard at 370 and the first Build at 240, never give the second: from the end of the first stair to 120 s, how
   long is a walker on that stair where a second Build would win (x 115 to 195, going left, feet 3 or more above the floor)? Share of the
   time, longest wait without one, shortest and usual stay of one walker in it. The same for the first Build (x 218 to 302, going left, on
   the floor) from the Guard's first turn on.
7. The longest fall anybody survives in the demo and in `haz.mjs`'s games (the rules emit 'landed' with `drop`).
Write `MEASURED.md` (at most 70 lines: a heading and the numbers for each item, with the command). Final message: under 200 words, the
numbers of items 1 to 7 and anything that is not as wanted. Budget: about 80,000 tokens; items in this order.
