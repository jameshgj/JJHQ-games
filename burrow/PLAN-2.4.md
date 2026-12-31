# Critter Escape: plan for the 2.4 fix build (James's sheet, "AT THE START")

Written by the top model in the coordinating chat on 30 Dec 2026 at 15:45 (Pacific), from James's play of the 2.2 build
(`BRIEF.md`, paragraph `0-feedback2`; the spec is `game/TAPS.md` 2.4). Waiting for his yes before anything new starts.
One helper at a time, in this order. Effort is the helper's effort setting.

| # | Step | Builds | Checks | What the checker looks at | Rough tokens |
|---|------|--------|--------|---------------------------|--------------|
| 1 | Rules R2 to R6 (already running; code in, proofs left) | Sonnet, high | Opus, medium | the change to `engine/rules.js` against TAPS R2 to R6; runs `tests/rules_fair.mjs` and the ten sims itself; James's Turn Back slant from every start; every fuzz check that was changed | 150k + 80k |
| 2 | Sweep tool and Turn Back reshaped (begun: `tests/sweep.mjs`, `out/levels4/sweep_turnback_before.txt`) | Sonnet, high | Opus, medium | runs the sweep itself on Turn Back, Guard and Slant, every place and direction; goals (a) to (e) of the brief; the flat picture | 200k + 80k |
| 3 | Turn Back's picture, and the burrow hole (begun: `out/burrow/`) | Sonnet, medium | the top model, by a short brief with the pictures | at phone size: does the hole read as where the band comes out, same light and snow; are Turn Back's ice, water and cave plain to see | 200k + 40k |
| 4 | Page, part 1: endings, words, names (begun: `out/p24/`, work in progress saved as `index.wip.html`, `view.wip.js`) | Sonnet, medium | Opus, medium | the change against S1 to S5, A1, A6, J1, W1, W2; wins each level by taps; loses on purpose to see the hopeless card | 200k + 80k |
| 5 | Page, part 2: guard tap and mark, climbing out, chips | Sonnet, high | Opus, medium; then the top model for the look of the mark | G1 with a walker on the guard; marks faint and bright; the T7 hooks; then one contact sheet at phone size | 200k + 80k + 30k |
| 6 | Tests brought to 2.4; full run at two phone sizes with random-tap games | Sonnet, medium | Opus, medium | every flagged game from its own trace; that no check was weakened; the sweep tables of all five levels | 300k + 80k |
| 7 | Go or no-go for his page and for the live site | (none) | the top model, by a short brief | the evidence table, the contact sheets, the sweep tables | 40k |
| 8 | Notes and memory lines after each step | Haiku | (none) | (none) | about 15k each |

Rough total: Sonnet 1.25 million, Opus 0.4 million, top model 0.1 million, Haiku 0.1 million: about 1.9 million tokens,
plus the main chat's own turns. No single job is planned above 300,000; step 6 is the one to watch and is split in two
(checks written, then the run) if it nears that.

Stepping up, from his sheet: first miss, the same helper retries once with notes; second miss, one notch more effort, or
Opus takes the build over if the effort is already high; third miss, stop and ask James one plain question. After a pass,
back to the cheaper setting.

State at 15:45: step 1 running (R2 to R6 are in `engine/rules.js`, 300 checks pass, solver and fuzz runs left). Steps 2,
3 and 4 were started at 15:36 before his sheet arrived and stopped at 15:44 to wait for his yes; each can be resumed by a
message to the same helper, or picked up from its folder. The tester is finishing one scenario pass on the 2.3 build.

## Log

- 15:34, James: "Yes" to this plan and its estimate.
- 15:40, tester's report on the 2.3 build (one scenario pass with the "All games" buttons showing, 390 by 844): 384 of 386, both
  failures faults in the tests; rule A7 holds. Two findings went into TAPS 2.4 (P4, A7): at 360 by 640 the two-line pause bar
  hid five lemmings for as long as the pause lasted, and a tap meant for a lemming landed on "All games" and left the game.
  So the pause bar is one line again ("Resume", "Slow time: On", "All games") and "All games" there always asks first.
  Tokens used by the tester so far today, by the app's count: about 346,000.
- 15:40, step 1: the rules helper was told to start its long runs detached, write its report and stop (no waiting by polling).
  Next: an Opus review of the rules change, then step 2.
- 15:50, step 1 built: the rules helper reported (R2 to R6 in `engine/rules.js`; 300 rule checks pass, 91 of them new; nine
  sims 10 home; long fuzz and solver runs left going, `out/rules3/RUNS_DONE` when finished). Its token count for the whole
  job since 14:03, by the app: about 301,000 (the plan guessed 150,000 for what was left; the whole batch was bigger).
- 15:55, HOW THE REST IS RUN, to keep the main chat's own turns few (each one re-reads this long chat): one FOREMAN helper
  (Opus, medium) runs steps 1-check to 6 in order from `burrow/PLAN-2.4-briefs.md` (on the machine:
  `/home/claude/work/out/plan24/BRIEFS.md`), one helper at a time, Sonnet building and a fresh Opus checker after each
  step, with James's three-miss rule. It writes `out/plan24/LOG.md` and `PROGRESS.md`, and reports to the main chat only at
  two gates: A, after step 5, with the pictures to judge (burrow hole, Turn Back, guard mark); B, after step 6, with the
  test evidence. If the foreman cannot start helpers it says so at once and the main chat runs the steps itself.
- 15:56, the foreman could not start helpers (helpers have no tool for it), so the main chat runs the steps. Learned: every
  helper start costs about 85,000 tokens before it does anything (the app's count for a helper that did two tool calls), so
  the Opus checks are merged into three: rules with levels, the page, the tests. A second server restart at 15:43 lost every
  stopped helper; the briefs on disk made fresh ones possible.
- 16:24, step 2: Turn Back reshaped and proven (`out/levels4/TURNBACK_READY`). 16:32: the rules' long runs finished, all clean
  (fuzz 1000 games a level on two seeds, nine levels; solver on nine levels): `out/rules3/runs.summary`.
- 16:48, James: "Why so slow", "Wait why not in parallel". From 16:50 the independent jobs run side by side: step 3 (pictures),
  steps 4 and 5 (page, one helper), step 6 part 1 (the tests rewritten to 2.4), beside the end of step 2 (the sweep of the
  other levels). The full test run still waits for the build and runs alone.
- 17:35, step 2 reported (about 272,000 tokens by the app). Turn Back after the reshape, by the sweep: a Slant from any
  left-walker at x 85 to 285 gets all ten home; right-going slopes stop in an ice pit, nobody dies; every stuck case has a
  winning spare; longest fall 132 (175 kills); 2 Guards, 2 Slants; fuzz clean. The sweep of the other levels found, on levels
  6 to 10, a misplaced Guard killing three by a fall on Hold the Line, Long Way Round and Home Before Dark, and drownings from
  misplaced Slants, Tunnels and Digs: those levels must be made fair before they ship (list in the helper's report, kept in
  `out/levels4/`). STAND GUARD: its band appeared at the top of an open chimney and fell 131 units ("out of midair"); the
  manager moved its start to the chamber floor (220, 431) with the burrow hole there: sim 10 home; sweep: Guard anywhere
  from x 221 to 390 all home, Tunnel from any left-walker all home, right-walking Tunnels refused and kept. `tools/blueprint.py`
  now carries `burrow` through; every level's kicker is "Level N" in both its files.
- 17:40, an Opus checker started on the rules (R2 to R6) and the levels together (`out/check1/`).
- 17:50, tests rewritten to 2.4 from the spec (step 6, part 1; about 303,000 tokens): 478 scripted checks, 137 new or
  reworded; ready to run on the new build (`out/messy/TESTS_READY_24`). 17:50 also: the burrow picture is done (`out/burrow/DONE`).
- 18:00, OPUS CHECK of the rules and levels (about 270,000 tokens; plan guessed 80,000): R4, R5, R6 pass; Turn Back passes;
  Stand Guard's new start passes. FIRST MISS on the rules: (1) R2: on First Snow a Build from 9 of 191 starts still walls the
  band in (a stair run up into a low roof); (2) R1/R3: where twigs and ice meet, a dig can be spent for nothing; (3) a Dig or
  Slant at the level's edge or over a drop is spent for nothing. The fuzz had no check for either kind. Faults and scripts:
  `burrow/game/checks/2026-12-30-opus-check-rules-and-levels.md` (machine: `out/check1/`). TAPS R1 widened and R2 extended.
  By James's rule, first miss: a Sonnet builder (high) retries with the checker's notes (`out/rules4/`), then the same checker
  looks again. The page build does not depend on these mends; the build is packed again after them.
- 18:20, a Sonnet builder (high) started on the three rule faults (`out/rules4/`; notes in its PROGRESS.md). Cut by the
  18:46 server restart and resumed by message. By 19:14: faults 1 to 3 mended, 359 rule checks pass, ten sims 10 home, fuzz
  checks added that fire on the old rules; the fuzz then found two more of the same kind (a Slant along a ramp on Turn Back,
  and a timing seam where an ice floor meets a snow face on Long Way Round), both mended in `bite()`; full fuzz rerun under way.
- 18:18, the page for 2.4 (steps 4 and 5, about 354,000 tokens) is built: `out/p24/BUILD_READY`. I looked at its sheet:
  start card, one-line pause bar, guard marks, burrow, chips, hopeless card, "Finish here" all right; one flaw (the speed
  hint showed over the hopeless card) mended by me in one line of `engine/view.js`.
- 19:02, build packed again (`out/preview_next7`, index sha256 starts 69f81fcd); `check_packed` all ok.
- 19:05 to 19:33, OPUS CHECK of the page (193,798 tokens): no breach of a 2.4 rule; all six items pass at 390x844 and
  360x640, by its own scripts and by real taps (five levels won with ten home; James's Slant on Turn Back at x 178 now breaks
  through; a lost level runs to its true end; "Finish here"; guard released under a walker with a job in hand). Its report:
  `out/check2/REPORT.md`. Four matters of taste, none changed for this build (next pass): a job's words vanish on a second
  tap of the same button; the stuck card and the guards-only line say the same thing; a lost level's end card repeats the
  first reason ("only 7 left") after more are lost; "x2" sits tight in its badge with the fallback font. Also to add to
  TAPS W1: the line shown when a dig walked to its spot and could not start. The page loads Inter from Google Fonts (older
  than 2.4): to decide later.
- 19:40, TOKENS: finished helpers since James's yes come to about 1,950,000 (rules 301k, levels 272k, tests 303k, art 171k,
  page 354k, Opus rules check 270k, Opus page check 194k, failed foreman 85k), with the rule mender still running. The agreed
  1.9 million is reached. By his sheet: pause and re-plan. RE-PLAN: (a) the mender finishes (stopping it would waste its
  work); (b) I rerun the first checker's own scripts (`out/check1/`) on the mended rules myself instead of a second Opus
  helper; (c) pack, `check_packed`, viewer check by me; (d) ONE fresh Sonnet tester for the full run alone on the machine
  (about 300,000), whose results I judge myself. Asked James for his yes to about 0.6 million more before (d) starts.
- 19:36, James: "Yes stop asking for build cost". The full test goes ahead once the rule mends are in, and from now on no
  build waits for a yes on its token cost (command centre, version 15). Costs are still kept down and logged here.
- 19:45, RULE MENDS DONE (Sonnet high, 341,673 tokens after its resume; `out/rules4/DONE`). Faults 1 to 3 mended, plus two
  more of the same kind that the new fuzz check found (a Slant along a ramp; a Slant where an ice floor meets a snow face).
  New refusals: "That is the edge of the level.", "There is nothing there to dig." 59 new rule checks (359 pass; 31 of them
  fail on the old rules); the two new fuzz checks fire on the old rules (259 and 20 games in 1000). Fuzz on the final rules,
  ten levels, seeds 1 and 31, 1000 games each: no failed game. `sweep.mjs` has its three changes; `blueprint.py` has `pin`
  (Stand Guard rebuilds to an identical mask); Home Before Dark's blueprint no longer says "lessons".
- 19:47 to 19:50, RE-CHECK BY THE MANAGER with the first checker's own scripts (`out/check1/`) on the live rules: `twigs` 0
  cases (was 6); `boxfine` 6 of 197 (was 15: the 9 that counted are gone; the 6 left, x 231 to 236, lay no step); `shaftstair`
  walkers turn only at the real wall (353 to 354, 278); `edge` First Snow at the level's edge: Dig and Slant refused and
  kept, case 10 is 0 of 2100; `tun0` the tunnel now cuts 27; `twiglive` 1500 random games on three levels: 0 digs spent for
  nothing. `rules_fair` 359 of 359; ten sims 10 home. Passed: no second Opus helper used.
  NOTE for the next pass: a Build that can lay no step is still taken and spent (First Snow x 231 to 236): R1 should cover
  Build ("No room to build here.").
- 19:50, FINAL PACK `out/preview_next7`: 17 files, 8.6 MB, index sha256 starts ef05e1bcc37218a7; `check_packed` 37 of 37; in the
  real viewer: ready, no errors, start card right, no "All games".
- 19:52, FULL TEST started alone on the machine (fresh Sonnet tester, medium; notes in `out/messy/PROGRESS24.md`, results in
  `out/messy/final24/`, clips in `out/messy/clips24/`, verdict in `out/messy/FINAL_24_DONE`): full scenarios at 390x844 with
  All games and at 360x640 without; the button-and-width rules at the other two corners; random real taps 30 a level at 390
  with All games and 15 a level at 360 without; real-time checks again alone; clip sheets; `check_packed`.
  Tokens so far (finished helpers): about 2,290,000.
- 21:45, FULL TEST DONE (Sonnet tester, 200,858 tokens; `out/messy/FINAL_24_DONE`) on the build of 19:50 (index sha256
  ef05e1bcc37218a7): scenarios 517 of 517 at 390x844 with All games, 356 of 356 at 360x640 without, 268 of 268 at each of
  the other two corners; random real taps 150 games at 390 (0 flagged after four test mends) and 75 at 360; real-time
  checks alone 36 of 36; `check_packed` 37; all five levels won 10 of 10 by real taps at both sizes; "Show me" 10 of 10 on
  all five. ONE REAL FAULT: on First Snow a Guard can be given to a lemming still left of the picture (x -11 at 390, x -5
  at 360); it stands out of sight and holds the whole band there; two taps at the very edge or Start again clears it
  (seed 30054 at 360; `out/messy/clips24/edge_guard_*.png`). Test changes judged and accepted by me: R1's new lines; the
  fingertip in a guard's mark is not a lemming ring; a job taken inside a burst counts as taken; words a watched demo
  showed count as said (now in TAPS W1); "too many lost" comes when the puff has ended (now in TAPS S5). I looked at the
  clip sheets (guard mark, cards and pause bar, Turn Back slant, burrow close-ups): all right.
- 21:47, G6 by the manager (a five-line mend, cheaper than a helper's start): a Guard is refused, and kept, within 24 units
  of the level's sides, so never before a lemming is in the picture (`GUARD_EDGE` in `give()`); TAPS G6; six new rule
  checks, five of which fail on the rules before (365 pass); ten sims 10 home with unchanged times. Files before:
  `out/g6/`.
- 21:52, fuzz on the G6 rules: stand-guard clean; level1 seed 1 has ONE FAILED GAME of 1000: "stays inside solid ground",
  seed 100543 at 14.71 s, a walker at (31.7, 290). G6 only adds a refusal, so it changed which random games are played and
  uncovered a fault already in the rules. Third fault of this family today, so by James's sheet it goes up a model: an
  Opus builder (medium) has it (`out/rules5/`), with wide fuzz to follow (level1 on five seeds, the rest on two or three).
- 21:54, DELIVERED to James's private page: the build that passed the full test, rebuilt byte for byte from the rules
  before G6 (`out/preview_tested24`, same sha256 and folder digest as tested). Artifact version 1798696473-c2c4, 17 files
  (new: assets/burrow.json, assets/burrow.webp; changed: index.html, Turn Back's start.jpg and door.webp). He is told of
  the one known fault. NEXT: Opus mend, pack, the tester's regression run on that pack (edge scripts, seed 30054, full
  scenarios at 390 with All games, random taps at both sizes), then the page again and the live site.
  Tokens, finished helpers since his yes: about 2,490,000 (tester 201k added).
- 22:31, server restart cut the Opus builder; resumed by message at 22:33 from its notes (nothing on disk lost).
- 23:05, OPUS MEND DONE (`out/rules5/DONE`; 193,596 tokens after its resume, about 38 minutes of work before it).
  FAULT A, real and older than today's work (shown on three versions of the rules): `build()` moved a builder to its next
  place after looking for ground in one column only; beside a shaft it was put into a sliver of ground and stayed there
  (First Snow, seed 100543). Mend at the root: `wayBlocked()` in `build()` looks at every column between the builder and
  its new place (a bump low enough to step over does not stop it); `hasRoom()` in `stride()` checks all 17 rows before a
  walker steps up on to a stair (a close relative its probe found). Probes: about 115,000 builds on ten levels, 4 ended in
  ground and 26 went through a wall before, 0 and 0 after; 4 stairs in 21,000 are one piece shorter, none lost.
  FAULT B, the fuzz's own check: "released guard walks the wrong way" (Hold the Line, seed 700744) credited a turn to a
  builder that jumped sideways in the same step; check mended and shown to be as strong (it catches the same numbers when
  the release rule is broken three ways). 9 new rule checks (374 pass; 5 fail on the rules before); ten sims unchanged;
  27 fuzz runs of 1000 games (level1 on five seeds, the other live levels on three, the designed five on two): 0 failed.
  TAPS R2 has the two new sentences. For the next pass, with the note of 19:47: a Build blocked at its very first piece is
  still spent (R1 should cover Build).
- 23:08, PACK `out/preview_next7`: index sha256 starts e062af300349492b; the other 16 files are byte-identical to the build on
  James's page; `rules_fair` 374, five live sims 10 home, `check_packed` 37 of 37.
- 23:10, REGRESSION TEST started alone on the machine (fresh Sonnet tester, medium; `out/messy/PROGRESS24B.md`, results in
  `out/messy/final24b/`, verdict `out/messy/FINAL_24B_DONE`): the edge fault's own scripts and seed 30054; full scenarios at
  390x844 with All games; random taps on the same seeds as before at both sizes plus new seeds; real-time checks alone;
  `check_packed`; the five levels won by real taps at both sizes. Then: his page again, and the live site.
  Tokens, finished helpers since his yes: about 2,690,000.
- 01:05 on 31 Dec, REGRESSION TEST DONE (Sonnet tester, 175,627 tokens; `out/messy/FINAL_24B_DONE`) on the pack of 23:08
  (e062af30): the edge fault is gone at both sizes (Guard refused below x 24 with "That is the edge of the level.", count
  kept, taken at x 26.7; seed 30054 clean; picture looked at by me); scenarios 517 of 517 at 390x844 with All games; random
  taps on the old seeds 150 and 75 games, 0 flagged; new seeds 50 + 50 games, 3 flags: two the test's (A7: "Keep playing"
  rightly returns to a hopeless card that was already up; A3: a stale flag after Start again inside a burst), one REAL and
  small, also on the earlier build: seed 40039, First Snow at 360x640: a Build given beside a lemming on its way to tunnel
  lays a stair across its path, the tunnel is given back with its line, nothing is lost (next rules pass). Real-time
  checks 36 of 36; `check_packed` 37; all five levels won 10 of 10 by real taps at both sizes; "Show me" 10 of 10.
  Not run on this pack: scenarios at 360x640 (356 of 356 on the pack before; the page code is the same), G6 at the right side
  through the page (the rule checks cover it).
- 01:05, James's private page updated: artifact version 1798707913-41f0 (index.html only; the other 16 files unchanged).
- 01:10, LIVE. `main` ae324d6 -> 6981118 by `git push` from the command line: `critter-escape/` (the 17 files of the tested
  pack), one tile on the home page, cache `jjhq-games-v2026-12-31-462`. Before the push, against the live address served
  locally: 21 tiles (20 before), tile right at 360, 390, 768, 1180 and 1440 with no overflow, start card shows Play, Show
  me, All games; "All games" on the pause bar asks first ("Leave this game?") and Leave goes to the home page; from the
  start card it goes at once; the only new console error is the game's blocked request for its web font. After the push:
  the live game page and nine sampled files are byte-identical to the tested pack; the home page has the tile; `sw.js`
  has the new cache name. `out/release/extra.mjs` brought up to 2.4 (it expected the pause bar's button to leave at once).
- Tokens for the whole 2.4 job, finished helpers since his yes: about 3,060,000 (estimate at the start: 1,900,000). Where it
  went over: the first rules build and its Opus check (571k), the tests (303k + 201k + 176k), the page (354k + 194k check),
  two rounds of rule mends (342k + about 300k). Lesson for the next plan table: a rules change costs three times its build
  (build, independent check, random play), and a helper's start alone is 85k.
- The game source, test verdicts, clip sheets and check reports are on the studio branch (`burrow/game/`,
  `burrow/playtests/2026-12-30-final24/`, `burrow/game/checks/`).
