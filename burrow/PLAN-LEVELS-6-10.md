# Plan: the small rules pass, then levels 6 to 10 (written by the coordinator, 31 Dec 2026, 01:30 Pacific)

James said yes to these five levels from their mock-ups on 30 Dec ("Looks awesome, yes") and, at 19:36, "Yes stop asking
for build cost". The five-level preview went live at 01:10 on 31 Dec. This job makes the game ten levels. It goes to his
private page first; the live site gets it only on his word.

Spec: `burrow/game/TAPS.md` 2.5. Briefs, one per step: `burrow/PLAN-LEVELS-6-10-briefs.md` (machine:
`/home/claude/work/out/plan610/BRIEFS.md`). Work folder on the machine: `/home/claude/work/critter/`.

| Step | What | Builds it | Checks it | The check looks at | Token guess |
|---|---|---|---|---|---|
| 0 | Nine coats: finish the bake (100 of 248 frames done) | a script, in the background at low priority | coordinator | the sheets, when it ends | 0 |
| 1 | Rules pass 2.5: R1 for Build, R3 a stair across a pending job, R5 the end reason | Sonnet, high | coordinator with scripts, then Opus at step 6 | new rule checks fail before and pass after; ten sims; fuzz on fresh seeds; sweeps of the live levels unchanged | 250k |
| 2 | Levels 6 to 10 made fair by the every-start sweep (two helpers side by side: 6 to 8, 9 and 10) | Sonnet, high | Opus at step 6 | sweep tables: no silent dead end the picture does not warn of; the solution still gives ten home; the shape James approved is kept | 2 x 300k |
| 3 | Pictures: the five levels rendered, doors, burrow holes | Sonnet, medium | coordinator (taste) | each picture at phone size; ground and picture line up within 3 units | 250k |
| 4 | Page: ten levels in the list, the 2.5 page lines (S1 with G4, the badge sized to its text) | Sonnet, medium | Opus at step 6 | the diff against TAPS 2.5; real taps | 200k |
| 5 | Tests brought to 2.5 and ten levels (while step 3 runs) | Sonnet, medium | coordinator | no check weakened without a spec reason | 250k |
| 6 | Opus check of rules, levels and page together | Opus, medium | coordinator | its own scripts; tries to break each level from every start | 270k |
| 7 | Full test alone on the machine (bake paused): scenarios at 390x844 and 360x640, random taps on ten levels, clips | Sonnet, medium | coordinator | every flag from its trace; the clips | 300k |
| 8 | His private page; one question to James: put the ten levels on the live site? | coordinator | | | |

Rules of the job (his sheet): a miss is retried once at the same level with notes, then goes up a notch or a model, then
stops with one question to him; a job that passes about 300,000 tokens is re-planned; helpers side by side only when
their files do not overlap; final tests alone; nothing is said to him until the tested build is on his page.

Kept out of this job (noted for him, not built): the page's web font from Google; landscape; page weight; Turn Back's thin
ice; the thump job and Climb; levels 11 to 20.

## Log
- 01:30, step 0 resumed (`out/coats/bake.py`, nice 19). TAPS 2.5 written. Step 1 started.
- 02:05, STEP 1 DONE (Sonnet high, 276,139 tokens; `out/rules6/DONE`). R1 for Build: `roomToBuild()` and `build()` share
  `nextPiece()`; `giveBuild()` refuses with "No room to build here." and spends nothing; a walked-to Build that cannot lay
  is given back. R3: a drop through a stair or off its end no longer takes a pending job if `stillReaches()` says the
  lemming still gets to its place; a stair that carries it more than 9 units above its place gives the job back. R5:
  `checkEnd()` gives "... only 6 home." Its choices where the spec was silent: a lemming that drowns on its way to a job
  gets the job back; a pending tunneller refuses every job while a stair is dropping it. FINDING: the random-play case
  that started R3 (seed 40039) was not the stair: the new builder stood 1.3 units in front of the lemming and turned it,
  as a guard would; that stays (TAPS R3 corrected). 430 rule checks (38 fail on the rules before; six old checks
  rewritten because they asserted the old behaviour). The new Build refusal matches exactly the Builds the old rules took
  and laid nothing with: 0 mismatches in 24,954 cases. Ten sims unchanged. Sweeps of turn-back and stand-guard unchanged.
  Fuzz on fresh seeds (13 and 59 on every level, 211 and 977 on level1): 22,000 games, 0 failed, after one failure that was
  the check's own (a lemming turned by a new guard and given its job back in the same step).
  RE-CHECK by the coordinator: 430 of 430; ten sims 10 home; the 22 logs read (all 0 failed); yesterday's fault scripts on
  the new rules (`twigs` 0, `edge` case 10 is 0 of 2100, `boxfine`: the six places are now refusals). Passed.
  For the tester at step 5: `tests/scenarios.mjs` line 974 expects "only N left" in the end reason and will fail.
  For the page at step 4: the pending-job mark is not drawn while a stair is dropping the lemming.
- 02:12, STEPS 2 AND 4 started side by side (their files do not overlap): levels helper A (`up-and-over`, `hold-the-line`,
  `two-ways-down`; `out/levels6/A/`), levels helper B (`long-way-round`, `home-before-dark`; `out/levels6/B/`), page helper
  (`out/p25/`, packs to `out/preview_ten`). Briefs are in `PLAN-LEVELS-6-10-briefs.md`. Next: step 3 (pictures) when the
  shapes are final; step 5 (tests) when the page is done.
- 02:15, server restart; the three helpers were resumed automatically. The coat bake had stopped by itself at 109 of 248
  frames a few minutes after it was started: a background program the coordinator starts is stopped soon after its reply
  ends. It now belongs to a helper (the tester starts it first thing).
- 02:38, STEP 4 DONE (Sonnet medium, 227,399 tokens; `out/p25/`, pack `out/preview_ten`). Ten levels in the list and in
  `tools/pack.mjs` (a missing picture stops the pack; `start_flat.jpg` may stand in); S1 with G4 (`cardWords`, `sync`);
  the badge measured from its text (`drawMark`: 40.9 px with the usual fallback, was 36 with 0.1 px to spare, and 2.7 px
  too narrow with a wide font); the pending mark is now drawn while a lemming drops (`drawLemming`). Outside the brief
  and kept: `fitTitle` wraps a level name that does not fit the top bar on to two smaller lines ("Two Ways Down", "The Long
  Way Round", "Home Before Dark" were cut at 360; one of them at 390). Proofs at both sizes: its `check25.mjs` 83 of 83;
  `check_packed` on the five old levels 37 of 37; a ten-level copy 61 of 61 (all ten demos get ten home); the 2.4 page
  checks again: 81 of 81 and 136 of 138 (the two are the intended changes). I looked at its sheet: Level 10 in the arrows,
  the name on two lines at 360, the guards-only card with one message, the badge with a wide font, the lost end card: right.
  Its notes: `home-before-dark` has no burrow yet (helper B's); the pack is 6.3 MB with flat pictures, about 9 MB with
  rendered ones (page weight is out of this job, noted for James); `check_packed.mjs` knows five levels only (tester).
  TAPS: the 2.5 change note corrected (it contradicted S1), A6 now names ten levels and says a long name wraps.
- 02:42, STEP 5 started (Sonnet medium; `out/messy/PROGRESS25.md`): the suite to 2.5 and ten levels, a shake-down pass at
  390x844 on `out/preview_ten`, then `out/messy/TESTS_READY_25`. It owns the coat bake.
- 02:58, STEP 2, HELPER A DONE (Sonnet high, 219,085 tokens; `out/levels6/A/`): Levels 6, 7, 8 reshaped; each solution
  brings ten home; fuzz on seeds 13 and 59, 1000 games each: 0 failed.
  LEVEL 6 `up-and-over`: burrow added, gap 64 -> 52, roof lowered over the door (x 334 on) so a spare Build on the far side
  cannot strand the band; one Build works from x 160 to 251; sweep: no lost rows before or after; 34.6 s, longest fall 36.
  LEVEL 7 `hold-the-line`: before, a Build at the spawn drowned three and a late Guard let three walk to their death.
  Now: burrow; water 64 -> 52; an ice lip on the far bank; the roof lowered over the door; and THE DROP IS NO LONGER
  DEADLY: an ice shelf 22 units down the shaft catches whoever falls in, and the spare Build gets them out (the shaft is
  still drawn below). Sweep: lost rows 68 -> 0; all 39 stuck rows without a spare Guard have a way back with the other job.
  DECIDED by the coordinator: keep it. The mock-up James approved said "long drop: deadly", but one late tap then lost the
  level (three dead leaves seven, under the pass mark); at Level 7 a mistake should cost a job, not the level. Deadly
  drops come back in the later levels. Its opening words (not shown anywhere, W2) now say "a deep hole".
  LEVEL 8 `two-ways-down`: burrow; a stone lining down the deep cave's left wall, so no Tunnel opens into it (25 lost rows
  -> 0). Still lost: 24 rows, all the first Dig straight above the deep cave (x 389 to 445): kept, that choice is the level
  and the cave is plain in the picture. Solution Dig, Dig, Tunnel, Dig, 83.9 s, longest fall 144.
  For the Opus check: Level 6, an extra Build on the far side can leave 7 home (a third Build rescues); Level 7, the last
  Build just past the far lip (about x 373) leaves nobody home with no rescue; Level 7 can be won by two Builds and no
  Guard; one Build alone in a 0.13 s window gets exactly 8 home. I looked at the three before-and-after mask pictures:
  each shape James approved is kept.
- ORDER CHANGED (his sheet: check the early job before building on it): the Opus check of rules, levels and page (step 6)
  now comes BEFORE the pictures (step 3), so that no picture is rendered for a shape that is about to change.
- 04:20, STEP 5 DONE (Sonnet medium, 289,786 tokens; `out/messy/TESTS_READY_25`). The suite is at TAPS 2.5 and ten levels:
  about 40 check lines added or reworded (31 in `scenarios.mjs`, 8 in `messy_taps.mjs`, 1 in `check_packed.mjs`), many run
  once per level; `check_packed` reads the level list from the build; `phone_qa` knows ten levels. Shake-down on
  `out/preview_ten` at 390x844 with All games: scenarios 709 checks, 702 passed; six failures were the checks' own or a
  loaded machine (mended, reruns pass); the seventh is real and already mended by the designer: Home Before Dark had no
  burrow. `check_packed` 62 ok; real-tap wins: ten home on all ten levels; random taps 2 a level: one flag, the check's.
  Its notes, judged: the arrows wrap from Level 10 to Level 1 (as before: accepted); a tap 2.6 px above the guard's mark
  released the guard (fine: a generous target); with Build in hand, a tap on a lemming with no room gives the Build to a
  neighbour within 12 px (L1); on fast 3G the ten-level page took 46 s to be playable against 36 s for five (LD1 passes):
  PAGE WEIGHT is now handled in step 3 (each picture at most 400 KB, the older five re-encoded if the copies look right).
  Set by the test, not reached by play: the "Next level" chain, a given-back Build, the drop while a job is pending.
  The coat bake, owned by this helper, reached 216 of 248 frames.
- 04:23, briefs written for step 6 (Opus check; now also told to test each designer's claims) and step 3 (pictures, with
  the weight budget). Waiting for helper B (Levels 9 and 10). ADDED to the plan, step 4b: the nine coats wired into the
  page once the bake and its sheets are done, so that they go through the same full test (James asked for all nine on
  30 Dec).
- 05:20, STEP 2, HELPER B REPORTED (Sonnet high, 239,195 tokens; `out/levels6/B/`): Levels 9 and 10 reshaped, both solutions
  bring ten home (75.9 s and 97.6 s), fuzz clean on seeds 13 and 59. What it mended and I keep: Level 9, a Tunnel past the
  small pool no longer cuts the step at the far bank (the step is ice now), an ice shelf under the pool's near lip, a wider
  door room, a burrow; Level 10, ice flush across the far bank and the lower right chamber so a Dig there is refused, the
  dig floors staggered (snow left then ice left) so two Digs can no longer line up into a deadly double drop, a burrow.
  WHAT I DO NOT KEEP: on both levels it replaced the deadly shaft with a shallow hollow and an ice ramp back out, because a
  misplaced Guard sent three to their death. With that the Guard does nothing (the solver wins without it on both) and the
  level's idea, which James approved from mock-ups that say "deadly drop", is gone. DECIDED by the coordinator:
  (1) Levels 9 and 10 get their deadly shafts back. A wrong Guard that costs lives is the game James asked for ("difficult
  like lemmings"); what he called unfair was a job that fails without reason, and that is what the standard should have
  said. Fair, for a deadly drop, means: the danger is plain in the picture; nobody can die before the player can act;
  the right move has a wide window (guarding the first, second or third lemming coming back still passes the level, with
  ten, nine or eight home); a wrong first Guard can be answered with the second. My brief's point (2) was wrong for
  these two levels and is corrected in the briefs.
  (2) Level 7 stays as helper A made it (an ice shelf catches whoever falls; a spare Build gets them out): it is the first
  level of this kind and teaches the idea without costing the level. James is told at delivery and can have it deadly.
  (3) A NEW RULE, from helper B's note that a Dig, Tunnel or Slant given to a lemming on a bridge cuts it and drowns the
  band: stair pieces alone are nothing to dig (TAPS R1, 2.5). A mis-tap can no longer destroy a bridge. The rules builder
  of step 1 was resumed for it at 05:32 (`out/rules7/`), with the sweep rows before and after as its measure.
- 05:30, STEP 0 DONE: the coat bake finished (248 of 248 frames), `pack.py` made the nine sheets (228 to 253 KB each); I
  looked at six poses in each coat (`out/coats/coats_check.jpg`): nine clearly different coats, no broken frame.
  STEP 4b started at 05:40: the page builder of step 4, resumed, wires the coats in (TAPS C1: one coat per lemming for
  life, all nine in every band, the same on every play; the eight extra sheets load behind the game).
- NEXT: when the stair rule is in, helper B is resumed to restore the shafts on Levels 9 and 10 and sweep on the final
  rules; then the pack, the Opus check, the pictures, the tests for C1, the full test.
- 06:00, server restart (the fourth since 30 Dec): the rules builder (stair rule) and the page builder (coats) were cut and
  resumed by message at 06:20; nothing on disk lost. The stair rule's mend was already in (`bite`, `endsAtStair`, `carve`
  keeps stair pieces; 479 rule checks pass); its sweeps, fuzz and report are still to come. Helper B had finished before
  the restart and is lost, so the shafts go back by a fresh designer from a brief (Step 2b), which states what fair means
  for a deadly drop (points a to e); the Opus brief points to it for Levels 9 and 10.
- 06:45, STEP 4b DONE (the page builder, resumed: about 46,000 tokens more; `out/p25/coats/`). `assets/lem_2.webp` to
  `lem_9.webp` (1.63 MB together at WebP quality 80; no difference seen against 88 at twice phone size); in `view.js` a
  fixed table `COATS` (ten levels by ten lemmings: every band has all nine coats, one twice, no two neighbours alike, every
  level different), `coatOf`, `loadCoats` (after the first level is playable), `G.drawn.coats`. Its proofs at both sizes:
  117 of 117 (all nine coats on screen in each of the ten levels; a lemming keeps its coat through every pose; the same
  coats in "Show me", a second showing and a played game); with the eight sheets blocked the game plays in coat 1 with no
  blank lemming; time to playable the same with and without the coats (about 0.95 s locally, 8.4 s at 8 Mbit/s);
  `check_packed` 62 of 62. I looked at `coats.jpg` (Levels 1 and 6 in play, Level 10's demo, Level 1 zoomed): a mixed band,
  each coat clear at phone size. NOTE: decoded, nine sheets take about 94 MB of memory against 10 MB for one; nothing here
  can test a real phone, so James is asked to say if the game stutters or reloads on an older phone.
- 07:20, THE STAIR RULE IS IN (the rules builder, resumed; about 91,000 tokens more; `out/rules7/DONE`). `bite()` counts
  ground only; `endsAtStair()` ends a dig that comes to stair pieces with no ground; `giveTunnel`, `begin`, `giveDig`,
  `whyNoBite` refuse or give back a stair-only bite. A Dig, Tunnel or Slant in the middle of a bridge over water or air is
  refused and kept and the band crosses; at a stair's foot over ground it is taken as before. Its choices: ground must come
  within about a second's work of the first stair piece for a job to be taken (so a Tunnel or Slant close to the bank end
  of a bridge still cuts those last pieces); if ice or the edge lies behind the pieces the line names that. Eight old
  checks rewritten (they asserted cutting a stair); 480 rule checks (39 fail on the rules before). Its new fuzz check
  found two real faults, both mended with a check (pieces laid across a fresh tunnel spent it for nothing; a slant at the
  level's edge cut pieces and never reached ground). Fuzz, every level, fresh seeds 17 and 71: 20,000 games, 0 failed.
  WHAT IT BUYS: sweep rows that lose the level: Long Way Round 19 -> 2, Home Before Dark 29 -> 2 (helper B's shapes).
  RE-CHECK by the coordinator: 480 of 480; ten sims ten home; 20 fuzz logs read; yesterday's scripts (`twigs` 0, `edge` case
  10 is 0 of 2100, the builder-in-ground probe on seven levels: 0 in ground, 0 through a wall). Passed.
- 07:27, pack `out/preview_ten` (index sha256 starts 81651878; 30 files; 6.3 MB page): `check_packed` 62 of 62.
- 07:30, STEP 2b started (fresh Sonnet high; `out/levels6/B2/`): the deadly shafts go back on Levels 9 and 10, measured
  against points a to e. STEP 6, ROUND 1 started beside it (Opus medium; `out/check3/`): the rules, Levels 6 to 8 and the
  page; it is resumed for Levels 9 and 10 when they are final. The pictures (step 3) wait for the check.
- 08:03, JAMES: "Looks good anything you can do to make it cuter ?" (the live preview). Four mock-ups started at 08:10
  (Sonnet medium, `out/cuter/`): winter woollies, little ones, rounder, happy moments. Nothing is built from them until he
  picks. He was asked one question: does he want sound.
- 08:06 to 08:09, JAMES, four more messages (word for word in `BRIEF.md`, paragraph `0-asks31`): sound is a must ("it cannot
  be silent we talked about that"); remove "Show me"; start zoomed in on the critter and zoom out, so that it is clear one
  can zoom; a better leaving animation; remove the slowing when a job button is tapped. All in TAPS 2.5 by 08:25 (A1, A2,
  S1, S4, S5, W2; J6, P4, T5; Z1; E1). STEP 4c started 08:30: the page builder, resumed, builds the four (packs to
  `out/preview_ten_c`; films and frame sheets of the opening and the leaving for my eye). SOUND BOARD started 08:30 (fresh
  Sonnet medium, `out/sound/`): three styles of lemming sound, three tunes, all made in WebAudio, as one page for his
  phone, on a module the game can adopt. Five helpers are running: levels 9 and 10, the Opus check, the cuter mock-ups, the
  page, the sound board. The tests will need: no "Show me" (the demo by `window.__showMe()`), no slow switch, Z1, E1, C1,
  the stair rule: all given to the tester of step 7.
- 08:36, SOUND BOARD DONE (Sonnet medium, 149,202 tokens; `out/sound/`; copies in `burrow/sound/`): one page of 36 KB, all
  sound made in WebAudio on a module `sound.js` (27 KB) that the game can adopt. Three styles (1 squeaks, 2 little voices,
  3 musical: notes from the tune's scale, ten going home climb a scale), 30 events in each, each job with its own shape
  (Guard two level notes, Dig steps down, Tunnel three pushes, Slant one slide down, Glide floats up, Build three steps
  up); three tunes, each with a calm and a busy layer and a closing phrase (A Snow lullaby, C major, 3/4 at 84, music
  box and celesta; B Kalimba walk, G major, 4/4 at 100; C Whistle folk, D Dorian, 6/8); wind; "Play a level" (25 s).
  Measured (offline renders): single effects peak at -6 dBFS or lower, a deliberate pile-up at -3.3; at most 6.5 per cent
  of any effect's energy above 4 kHz and under 1 per cent below 200 Hz; effects sit above the tunes. In headless Chrome:
  no audio before a tap, every button sounds in every style, no errors, no network. In the real viewer: ready, no errors,
  "Play a level" runs. NOBODY HAS HEARD IT: James is the ear. Its pick for small children: style 3 with tune B.
  On his private pages as a new artifact (slug eca06d7a-2b61-4fe4-b93d-ca370842d4d8, version 1798734988-4a44); he was
  asked which style and which tune. For the game, decided by the coordinator: the game keeps to the phone's silent
  switch as apps do (the board overrides it so that he can hear it) and has its own sound button.
- 08:50, MOCK-UPS "CUTER" DONE (Sonnet medium, 201,399 tokens; `out/cuter/`; on the studio branch as `burrow/mocks/50` to
  `53`). A WINTER WOOLLIES: knitted bobble hats and scarves as real geometry, rendered with the fur (`lemkin_wool.py`,
  `wool.py`), six colours, large and as a band in the game; weak spot: in the walk pose the ear pokes through the brim.
  To build: about 279 frames again (6 to 7 hours of machine time), other poses to check. B LITTLE ONES: composite; three
  pups at 78 per cent and one at 90; to build: a draw scale per lemming in the page, no renders, no rules. C ROUNDER:
  today, rounder (1.3) and roundest (1.6); the generator's own setting closes the eyes past today's value, so a copy
  (`lemkin_cute.py`) keeps the eyes open and shortens the limbs; to build: 279 frames again (about 3 hours). D HAPPY
  MOMENTS: composite; a door strip (arrives, hops, waves, goes in), the end card with ten waving, a guard with the others
  facing it (the weakest: walkers do not stop to look). I looked at all four: each reads at phone size and they are four
  really different ideas. Sent to James at 08:55 with one question: which of them.
- 08:55, STEP 6, ROUND 1 DONE (Opus medium, 219,805 tokens; `out/check3/`). A RULES 2.5: PASS (2,685 Builds compared with
  a forced builder: none refused that could have laid a piece, none taken that laid nothing; 4,702 digs: none spent
  without digging ground; 136 pending jobs followed). One small fault, older than 2.5, A1: a Tunnel given near the top
  of a stair that ends against a wall is refused in 161 of 201 tries ("No wall ahead to tunnel."), taken and spent on a
  sliver in 14, right in 26 (`tunstair2.mjs`); it matters only where a level has Build and Tunnel (First Snow, 9, 10).
  B LEVEL 6: PASS, fair (no lost rows; one more Build rescues every stuck first Build; nobody can die). LEVEL 7: MISS,
  three faults: 7.1 with no tap the first lemming drowns 3.8 s after Play and the level is lost at 7.1 s; 7.2 the way out
  of the ice shelf is a dead end for 41 of 129 second Builds; 7.3 a Build just past the far lip strands everybody (the
  stair passes above the door); and the Guard is not needed at all. LEVEL 8: PASS with one trap, 8.1: two Digs can line
  up into a deadly drop (about 4 of 40 quick taps). C PAGE: PASS at both sizes (Levels 7 and 10 won by real taps; the lost
  card's words; the guards-only card; "No room to build here."; ten names whole; all nine coats in every band).
  Taste: Level 6 is easier than the levels before it (random play wins 53 of 100 there, 16 on Turn Back, 0 on First Snow).
- DECIDED by the coordinator, 09:00: my earlier decision on Level 7 was wrong and is withdrawn. The ice shelf goes; Level 7
  gets its deadly shaft back, as in the mock-up James approved and as on Levels 9 and 10, with the most generous windows
  of the three (nobody lost in the first 6.5 s with no taps; a Guard on the first, second or third lemming coming back
  still passes; a wrong first Guard or Build can be answered with the second). The roof over the door is lowered (7.3).
  Level 8 loses its trap (8.1). STEP 2c started 09:00 (fresh Sonnet high, `out/levels6/A2/`; helper A was lost to the
  06:00 restart). A1 is mended after the designers finish, so that the rules do not change under their sweeps. Then
  round 2 of the check: Levels 7, 8, 9, 10 and A1.
- 08:57 and 08:59, JAMES: "Much better now you're actually collaborating with me. What are the ideas? ... 10 X this overall
  whole thing think creatively inexpensively ..." (ten ideas written in `burrow/IDEAS-10x.md` and given to him; he is asked
  which to mock up first) and "I also noticed the rules page takes a long time to load. Latency of the overall dashboard
  loading as well. See if you can work on these type of improvements functionally. Utilize cache where it makes sense."
  The games site has no page called rules or dashboard (searched `main`: the home page is 710 KB with 13 game pages
  fetched ahead by the service worker; `leaderboards/` is 73 KB), and his home-automation project has a dashboard, so the
  message may have been meant for that chat. What is certain here: this game's page is 4.5 MB because it carries every
  level's picture. STEP 4d added (brief written): pictures fetched per level and cached; target Level 1 playable in under
  6 s on fast 3G, from 36 s. It goes to the page builder after 4c. He was told how I read his message.
- 09:00, JAMES, a third message: "on the Shield tab, you could definitely visualize some of these things like closed doors
  ... if the patio door's open ... that should be visualized ...". That is his home dashboard, so this and the 08:59
  message (rules page, dashboard latency) were typed into the wrong chat; he was told to paste both into the home chat
  (this chat cannot reach it). Step 4d stays all the same: the game's own page is 4.5 MB and would double with ten levels.
- 09:24, JAMES: a new sheet, "HOW TO RUN BIG JOBS (applies to this chat)": heavy or independent jobs run in separate
  chats, each on its own machine and its own branch, with a handoff note; only the lead joins and publishes; TOOLS.md and
  one setup script; everything on GitHub the same day; a copy on his MacBook. In the command centre word for word
  (version 16). From now on in this job: the five pictures, the full test run and any re-render of the critters go to
  worker chats; small jobs stay here. A snapshot of the game source as it stands (helpers mid-edit) is in `burrow/game/`.

## The rest of the job, re-planned on James's sheet "HOW TO RUN BIG JOBS" (coordinator, 31 Dec, 09:40)

| Job | Where it runs | Model | Can run beside | Waits for | Owns these files | Checked by |
|---|---|---|---|---|---|---|
| Levels 9 and 10: deadly shafts back | helper here (running) | Sonnet high | everything but the rules | | `levels/long-way-round`, `levels/home-before-dark` | Opus, round 2 |
| Levels 7 and 8 mended | helper here (running) | Sonnet high | everything but the rules | | `levels/hold-the-line`, `levels/two-ways-down` | Opus, round 2 |
| Page: his four asks (4c), loading (4d), sound wired in, the cuter page parts he picks | helper here, one builder, one after another | Sonnet medium | levels, rules | sound: his pick (else style 3, tune B); cuter: his pick | `index.html`, `engine/view.js`, `tools/pack.mjs`, `assets/` | the tester; the coordinator by eye |
| Rule A1 (a Tunnel at the top of a stair) | helper here | Sonnet high | page | both level jobs done | `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` | Opus, round 2 |
| Opus check, round 2: Levels 7 to 10 and A1 | helper here (resumed) | Opus medium | page | levels and A1 | nothing | coordinator |
| TOOLS.md and the setup script | helper here (running) | Sonnet medium | all | | `toolkit/TOOLS.md`, `toolkit/setup.sh` | a worker chat that runs it on a new machine |
| Setup check | WORKER CHAT "Critter Escape: setup check" | Opus lead | all | setup script pushed | its handoff note only | coordinator |
| Pictures, Levels 6 to 8 | WORKER CHAT "Critter Escape: pictures 6 to 8" | Opus lead, Sonnet renders | the other picture chat, page, tests | round 2 passed (shapes final); setup check READY | `levels/<name>/start.jpg`, `start_flat.jpg`, `door.webp` for its three levels | a checker in its chat; coordinator by eye |
| Pictures, Levels 9 and 10, and the older five re-encoded | WORKER CHAT "Critter Escape: pictures 9 and 10" | same | same | same | the same files for its two levels; `out/reencoded/` | same |
| Tests brought to the final 2.5 | helper here, or a worker chat if the page is late | Sonnet medium | pictures | page 4c and 4d done | `tests/` | coordinator |
| Full test run, split in four | FOUR WORKER CHATS: "full test A" (scenarios 390x844 with All games, real-time checks), "B" (scenarios 360x640), "C" (random taps 390x844), "D" (random taps 360x640, clips, real-tap wins) | Opus lead, Sonnet tester | each other | the final pack merged on `studio` | their handoff notes and result files only | coordinator judges every flag |
| Critters rendered again (woollies, rounder), if he picks them | THREE WORKER CHATS, by coats | Opus lead, Sonnet | each other | his pick | `assets/lem*.webp` | coordinator by eye, then James on his page |
| His private page, then one question: the live site | coordinator | | | the full test | | |

Worker chats follow `WORKERS.md` at the root of the branch. Before any worker starts, the game source on `studio`
(`burrow/game/`) is brought up to date from the machine's working copy, and the helpers here stop editing the files the
worker owns.

## 31 Dec, 09:29 to 09:55: "Get it all done" (James), and the first separate chats

- James, 09:29, after his sheet: "Get it all done". Read as: everything asked for and shown goes in, without further asking:
  all four "cuter" ways (A woollies, B little ones, C rounder, D happy moments), sound (he gave no pick: the lead's default,
  style 3 Musical with tune B Kalimba walk), loading, the opening, the leaving. Not read as the ten "10x" ideas: those were
  written for a message meant for another chat and stay an offer.
- Spec: TAPS.md is version 2.6 (the 2.5 text is saved as `out/TAPS.2.5.md`): loading by level (LD3 to LD6), sound (SN1 to
  SN7; the game plays as "playback", so it is heard with the phone on silent; a sound button on the start card and the
  pause bar), cuter (C2 woollies and the rounder shape with sheets of 8 by 5 cells: 31 joy, 32 wave_1, 33 front_blink; C3
  three coats are little ones at 0.8; Z2 the opening starts on a close-up from `hero_N.webp`; E2 a jump for joy with sparks,
  a wider glow and a bump of the counter; H1 the ones who got home wave on the end card).
- Page step 4c (the page builder, 101,948 tokens): PASS. No "Show me", no slow time, the opening look, going home; its
  check 273 of 273 at both sizes. The coordinator looked at opening.jpg and leaving.jpg: the opening is not close enough
  to see the critter (hence Z2) and the leaving reads small at phone size (hence E2). Resumed for step 4d (loading).
- Levels 9 and 10 (helper B2, 335,918 tokens): Level 9 DONE and accepted: deadly shaft back, a low snow roof so that a
  second Build cannot bridge the shaft and skip the Guard, `spawn.every` 0.9, points a, b, d, e met; c met for a Guard
  given left of the burrow (first: ten home, second: nine, third: eight), not for one given right of the burrow, which
  turns the newcomers to the shaft: accepted as point d's wrong first Guard (the second Guard then saves nine or ten).
  Fuzz: seeds 13, 59, 71 clean; seed 17 one failed game, the check's own fault (stair cells charged to a second
  lemming): to mend with A1. A possible rules fault kept in `B2/rulesfault_shape/` (a Tunnel from a stair into snow
  left above an earlier tunnel, spent for nothing): for the rules builder with A1. Level 10 not started: it went to a
  separate chat.
- Tools (helper, 237,166 tokens): `toolkit/TOOLS.md` and `toolkit/setup.sh` written; 64 to 89 s on this machine with
  fresh Node, Chrome, Python packages and all assets. The coordinator mended the stale packed-page test (it pressed
  "Show me"), made a failing game test a note and not a machine fault, added the copies of the render and design scripts,
  and ran it from a fresh clone into an empty folder: READY, `check_packed` 62 of 62 on ten levels, 229 s at load 8.
- Pushed the same morning: the live critter generator (`toolkit/blend/lemkin.py`), the coat bake and its full-quality
  sheets (`burrow/coats/`), the picture scripts (`burrow/art/`), the sound scripts, the level designers' scripts
  (`burrow/levels6-tools/`), the cuter mock-up scripts, the tests' notes (`burrow/tests-notes/`).
- Separate chats started (one-time scheduled tasks; each got automatic approval and, since it cannot be set from here,
  this chat's own model; James was asked at 09:52 whether he wants them on Opus): "Critter Escape: Level 10" (brief Step
  2d, branch `work/critter-escape-level-10`), "Critter Escape: picture, Level 6" (brief Step 3w, branch
  `work/critter-escape-picture-6`; also the first run of the setup with Blender on a new machine). Next: "Critter
  Escape: tests up to date" (brief Step 5b).
- Helper here: "Cuter critters: combined model, proof, bake kit" (Sonnet high, `out/cuter2/`): one generator with woollies
  and the rounder shape, both looks (CUTE 1.3 and 1.6) for the coordinator to pick by eye, every pose, nine wools,
  close-ups, and a kit the separate chats will run for the nine coats.
- A server restart at about 09:43 cut three helpers: two came back by themselves, the Levels 7 and 8 designer was
  resumed by message. The rules builder and the Opus checker of this morning are lost; fresh ones will take A1 and round 2.
- The MacBook: `~/claude-tools/jjhq-games` is a clone of the `studio` branch (made by the Peregrine chat at 09:52, at this
  branch's head then). Refresh after pushes: `git -C ~/claude-tools/jjhq-games pull --ff-only`. Nothing is left running there.

## 31 Dec, 09:56 to 10:05: "Fewer approval clicks" (James's second sheet of the day)

- His sheet is in COMMAND-CENTRE.md (version 17), word for word. Done at once: `burrow/QUEUE.md` (first line OPEN; a row a
  job: id, job, brief, waits for, branch, handoff note, state); the queue rules added to WORKERS.md; the standing hourly task
  "Critter Escape: queue" (runs at two minutes past each hour; automatic approval; this chat's model, since it cannot be
  set from here without his word; no notifications). No more one-time chats.
- His test, run once straight away at 10:02: the chat took row R8 (rules: the Tunnel on a stair, the fuzz check's
  bookkeeping, a possible fault a designer met; brief Step 1b) and pushed "taken (31 Dec 10:03 Pacific)" to `studio`.
- The three one-time chats started just before his sheet are running and each has pushed its branch and first note:
  Level 10 (setup READY), the picture of Level 6 (setup with Blender on a new machine: READY in 84 s, nothing to mend),
  the tests (setup READY in 65 s, `check_packed` 62 of 62). So the setup script is proved on new machines.
- Batches that should start together, to put to James for one approval: KA, KB, KC (the nine coats, when the kit is on
  `studio`); P78 and P910 (the pictures, when the ground is final); FA to FD (the full test, when the build is packed).
  Until he says yes the queue hands out one job an hour.
- The Peregrine chat set up its own queue and hourly task the same morning (`peregrine/QUEUE.md`).
- 10:10, STEP 2c DONE (Levels 7 and 8, designer A2, 298,122 tokens; `out/levels6/A2/REPORT.md`). Level 8: trap 8.1 closed
  (the ice under the first cave now starts at x 150: no column a Dig can open through both floors; line8b and line8c 0);
  solution unchanged, 10 home in 83.909 s; fuzz clean on four seeds. Level 7: the deadly shaft is back (lip at x 56), the
  first drowning 6.7 s after the first one comes out; a Guard on the first, second, third coming back gives ten, nine,
  eight home when given left of the burrow; right of it the second Guard answers; a first Build before x 282 ends short of
  the water and the second Build answers; 10 home needs the Guard, 8 or 9 can be had with the second builder as a stand-in
  guard; solution 10 home in 44.753 s; fuzz clean. The coordinator accepts both, and Level 9, subject to the independent
  check: STEP 6b, round 2 (a fresh Opus, medium; `out/check4/`), started at 10:14 for Levels 7, 8 and 9. Level 10 comes
  from its own chat and gets its check when it is back.
- The queue's picture rows follow that: LV789 gates the pictures of 7, 8 and 9 (P78, P9), LV10 gates Level 10's (P10).
- 10:17, James, asked whether the three groups may start together and whether the queue's chats should run on Opus:
  "Yes, I just want you to get this done and stop asking me questions unless it's absolutely necessary." So: (1) the
  coats (KA, KB, KC), the pictures (P78 and P9 together; P10 when Level 10 is in) and the full test (FA to FD) each start
  together, by running the queue task once per job, as soon as their lead row is done; (2) the task "Critter Escape:
  queue" is switched to Opus for its future runs; (3) no more questions to him unless a thing truly cannot go on without
  his word (a release to the live site, something only he can see or approve). Choices are made by the lead and reported
  at delivery.
- 10:23, THE LOOK IS PICKED (coordinator, from `out/cuter2/pick.jpg`): "rounder", CUTE 1.3, with woollies. It keeps the
  body under the scarf and the face of the mock-up he said yes to; "roundest" lets the scarf swallow the body and the eyes
  go glassy close up. The modeller was told to do the rest for 1.3 only and to finish the kit first (`cuter2/KIT_READY`).
  Fact from its notes: today's critter is 30.5 units tall and a tunnel is bored 21 high, so critters already stand taller
  than their tunnels; with the hat about 36. To be judged in a tunnel strip.
- 10:25, briefs written ahead: Step 4e (sound wiring), Step 4f (the cuter page parts), Step K3 (the coats in three chats).
- 10:22, the Opus check (round 2) has its first finding, to wait for in full: Level 9, a first Build at x 234.0 to 234.9
  leaves a 1-unit gap before the far ice step and the whole band drowns though the bridge looks whole (cure it suggests:
  an ice toe at x 270 to 276).
- 10:31, PAGE STEP 4d DONE (loading; the page builder; `out/p25/d/`, pack `out/preview_ten_d` of 10:29). No picture is
  inside `index.html` any more (218 KB, about 70 KB gzipped); a level's pictures are fetched when it is opened, the next
  level's behind the game; one loader (`fetchFile`, `bring`) for every picture. Time to playable on fast 3G, median of
  three, before -> after: Level 1 fresh 29.7 -> 6.3 s (the aim of under 6 is missed by the weight of Dig Down's 751 KB
  picture: to be met by the 400 KB pictures), Level 6 fresh 27.3 -> 3.9 s, a second visit 0.80 -> 0.37 s; the start card
  shows at about 1 s. A failed picture is tried once more, then the card says so with "Try again". Its checks: 21 of 21
  on failure, next level, address, service worker and from disk; the 4c checks 273 of 273 with the loading wait; the
  packed check 62 ok. For tests: wait for `G.loading.level === 'here'` before playing. For a release: the site's worker
  serves pictures cache-first, so its cache name must change whenever a level's picture changes. Not tried: the real
  private page (the coordinator checks it in the viewer), a real phone.
- 11:05, STEP 6b DONE (the Opus check, round 2, 234,058 tokens; report `out/check4/REPORT.md`). Level 7: PASS, fair.
  Level 8: PASS, fair, trap 8.1 closed; one small mend advised (8.2: over the ice a Dig is sometimes refused and sometimes
  spent on a sliver of snow). Level 9: MISS with three narrow traps the designer's 5-unit sweep could not see: 9.1 a bridge
  that stops one unit short of the far step and drowns the band though it looks whole; 9.2 a stair against the tunnel
  wall; 9.3 a stair flush at the wall above the door. The checker tried a cure for each on its own copy (an ice toe; the
  wall's ice raised; a lower roof in the door room) and all work there. STEP 2e (a fresh Sonnet designer, high;
  `out/levels6/C/`) installs the four cures and proves them; the checker then runs its fault scripts on the installed
  levels. Also from the checker, a rules matter, not a miss: a Build in the last 2 units before water leaves a gap at the
  stair's foot and the band drowns; the cure is in the rules (the first piece starts under the builder's feet): queued as
  job R9 after R8.
- 11:08, THE KIT IS READY (the modeller; tested from a copy in /tmp as a stranger would). On `studio` as
  `burrow/critters/kit/`, proofs in `burrow/critters/proof/` (the pick, every pose in the chosen look, the nine wools,
  the tunnel strip). The coordinator looked at all four: every one of the 34 poses reads; the hat was lowered and fits
  closer, so a critter with its hat stands about 33 units against 30.5 today (a tunnel is bored 21 high, so critters
  already stood taller than their tunnels); the nine wools (red, pink, white, mustard, purple, green, teal, charcoal, blue)
  are told apart at phone size on soil and on snow: accepted as they are. One coat takes about half an hour on two free
  cores (34 cells and four close-ups). Row KIT is done; the three coat chats (KA, KB, KC) are started together, as James
  approved at 10:17, by running the queue task three times.
- 11:20, PAGE STEP 4e DONE (sound; the page builder, 338,451 tokens; `out/p25/e/`, pack `out/preview_ten_e` of 11:19).
  The board's module is in the page unchanged in what it plays (style Musical, tune Kalimba walk), with `hush`, `quiet`
  and a fade added; every moment SN2 names has its sound (table in the builder's report: `answer`, `given`, `hearStep`,
  `hearState`, `ON.*`); the sound button is on the start card and the pause bar; with `?qa=1` no audio context is made and
  `G.sounds`, `G.music`, `G.soundOn` tell the tests. Proofs: 63 of 63 at both sizes; real audio in headless Chrome 10 of
  10 (a tap on Play leaves the context running with a signal; pause, the button and a hidden page silence it); the 4c
  checks 273 of 273; the packed check 62; loading 21 of 21; `index.html` 254 KB (81 KB gzipped). A picture that never
  answers now gives its card after 41.5 s. From `first30.txt` (Level 1's first 30 seconds: 76 sounds, 33 of them `land`
  and 31 `dig`, up to seven landings in one second and four dig strokes a second) the coordinator thinned two things in
  SN3 before anyone has heard it: `land` at most three a second, a worker's strokes at most two a second for each
  lemming. Nobody has heard any of it: to be said at delivery.
- 11:25, THE COATS ARE RENDERING: rows KA, KB, KC taken at 11:21, 11:22 and 11:24 by three chats started together
  (running the queue task three times, a minute apart so that each takes the next row), all on Opus. Row P7 (Level 7's
  picture: the check passed that level) taken by a fourth at about 11:26. New row R9 (rules: a stair begun at the brink,
  brief Step 1c) waits for R8.
- 11:40, THE MODELLER IS DONE (Sonnet high, 283,980 tokens; `out/cuter2/`): the generator with woollies and the rounder
  shape (old frames still come out pixel for pixel with both switched off); three new poses (`joy`, `wave_1`,
  `front_blink`); pose faults mended (scarf over the open mouth in the falls, the seed's stem across the face, hands in
  the face on the climb, scarf tails in the floor, a bare patch by the ears, bare eyelids); the kit; the nine wools;
  close-ups (`hero.jpg`: the coordinator looked: fur, knit and eyes hold up at full size; the critter fills about 45 per
  cent of its frame, so Z2 now draws the cell about 360 CSS pixels wide for a critter about 160 wide); stand-in sheets for
  the page builder in `out/cuter2/standin/`. Left imperfect, by its own account: a smooth band on the lower inner eyelids
  at full close-up size; one hand by the nose on the climb; raised arms come through the scarf. Not checked by it: a
  fresh pip install on a clean machine (the three coat chats are that check), the other eight coats in every pose (the
  coat chats' contact sheets are that check).
- 12:10, PAGE STEP 4f DONE (the cuter page parts; the page builder, 193,702 tokens; `out/p25/f/`, pack
  `out/preview_ten_f` of 12:06, built on stand-in sheets). In: sheets of either height coat by coat (`cellOf`,
  `FALLBACK`); little ones (golden, summer and brown, drawn at 0.8); the close-up opening (`drawCloseUp`, `introCam`,
  `softenView`, `loadHero`: the critter about 160 CSS pixels wide over a softened level, a blink, a wave, then the pull
  back); the jump for joy with its three strokes, the light on the ground and the counter's bump (`drawLeaving`,
  `drawStrokes`, `drawGlow`); the row of those who got home on the end card (`drawEndRow`). Sounds thinned first: Level
  1's first 30 seconds went from 76 sounds to 49 (`dig` 31 to 16, `land` 33 to 21). Its proofs: 53 of 53 new at both
  sizes, the 4c checks 273 of 273, the packed check 62 ok on the final pack; sound 63 of 63, loading 21 of 21 and real
  audio 10 of 10 on an earlier pack of the same code. Level 1 on fast 3G: 6.55 s before, 6.79 s after (the bigger coat
  sheet). The coordinator looked at `opening2.jpg`, `leaving2.jpg`, `endrow.jpg` and `little.jpg` (copies in
  `burrow/playtests/2026-12-31-cuter/`): the opening now truly shows the critter, eyes closed in a blink and then
  waving; the jump, strokes and light read at phone size; ten fit in the end card's row at 360 wide; the little ones
  are plainly smaller. Weak by the builder's own account, and accepted: the wave at the door (the paw is tiny), going in
  is hidden when the next one walks up behind, the hop into the burrow is small. Installing the real renders is a copy
  into `assets/` and one pack.
- 12:25, STEP 2e DONE (the cures on Levels 8 and 9; a Sonnet designer, 258,416 tokens; `out/levels6/C/`). All four are
  in the blueprints and both built masks equal the checker's cured copies cell for cell. Proofs on the installed levels:
  sims ten home in 83.909 s and 79.829 s as before; 9.1 all 760 first Builds from x 163 to 238.9 give ten; 9.2 a Tunnel is
  taken after every second Build that had room; 9.3 0 bad of 309 in each direction; 8.2 0 Digs spent over the ice, 358
  refused and kept; 8.1 still closed; sweeps: no tap newly lost or stuck (Level 8: 107 stuck rows became refusals);
  Level 9's points a to e unchanged (first death 3.67 s; a Guard on the first, second, third back gives 10, 9, 8); fuzz
  on four seeds: only the known check fault. Left as it is: 28 Guard rows on Level 9 that the sweep marks "spare 0"
  (before and after alike) are answered by releasing the misplaced Guard, which the sweep never tries (sampled, not all
  28). Looks: the 9.3 cure is a square-cornered block of snow in the door room; the coordinator looked at the mask
  picture and accepts it (the render rounds what it draws). So the ground of Levels 7, 8 and 9 is final: row LV89 done,
  and the chat for the pictures of 8 and 9 (with the older five re-encoded) is started.
- 12:52, ROW R8 DROPPED: the chat that took the rules job at 10:03 (the queue's test run, on the top model) has pushed
  nothing since its first note at 10:05, against the standing rule to push after every step: taken for lost. Its three
  things and R9's one (a stair begun at the brink) are now one job, R8b (brief Step 1d: four separate commits, one set of
  proofs, one Opus check), which saves a whole chat and an hour on the way to the final pack. The 13:02 run of the queue
  takes it. If the first chat's branch shows work after all, R8b builds on what is sound.
- 12:30 to 12:50: the pictures of Levels 8 and 9 (with the older five re-encoded) went to a chat at 12:28. The first coats
  chat has all three coats rendered and packed (19 s a cell, about 100 s a close-up on two free cores); the coordinator
  looked at the asnow contact sheet at full quality: all 34 cells and the four close-ups are right. The other chats are
  in their independent checks.
- 13:25, COATS C JOINED (row KC done; chat on Opus, 11:24 to 13:16): winter, brown and summer, 34 cells and four close-ups
  each, 27 to 30 s a cell on two cores; passed by two Opus checkers who did not build them (every cell by eye on soil and
  snow, the feet within 1 pixel of today's in 26 of 31 cells, fur no noisier than today's, close-ups clean at full size).
  The coordinator looked at all three coats on one sheet: right. In `critter/assets/` and `burrow/critters/sheets/`.
  From its note, decided by the coordinator: (1) the front paws reach 6 to 8 pixels of 320 lower in the five digging and
  building cells, in all nine coats (the rounder shape's shoulders sit lower): left as it is, paws in the soil suit a
  digger; (2) in the close-ups the fur shimmers between `front` and `front_blink` and between `wave` and `wave_1`,
  because every hair is drawn anew: the page will keep the first picture and lay only the eyes, or the arm, of the
  second over it with a soft edge (its numbers: eyes x 208 to 430, y 406 to 518; arm x 120 to 270, y 430 to 626 in the
  640 by 800 frame); (3) the close-ups end in a strip of bare heel under the feet (rows 684 to 695): the page hides it
  with the snow's edge. (2) and (3) go to the page builder as step 4g.
- 13:25, THE PICTURES' LOOK IS SETTLED from the Level 6 chat's work (not yet READY: its last check is running; its files
  are on its branch). It found that the tool as it stood lit a tall cave's back wall so that it read as a bank of snow in
  the cave, and a hollow cut in ice as dark water; it added two options, `--shade 32` and `--lining 2`, tried four
  renders with two outside looks, and kept the fourth. The coordinator looked at its comparison sheet: A (the tool as it
  was) is wrong, C is right. Its change is now in `tools/render_level.py` and the pictures brief (Step 3w) names C as the
  look for every new level. The chats for Levels 7, 8 and 9 started before this and cannot be told: their pictures will
  be judged against Level 6's and rendered again with the two options if they differ.
- 13:30, PAGE STEP 4g DONE (Sonnet, 222,868 tokens in all for the builder's last two steps): in the close-up the blink and
  the second wave picture are now the first picture with only the eyes, or the arm, of the second laid in (soft over 18
  px), so the fur holds still; the close-up is drawn down to row 684 only, with the ground shadow under the toes. Proofs:
  its cuter proofs 59 of 59 at both sizes (six new), the page's own 273 of 273, `check_packed` 62. The coordinator looked
  at `burrow/playtests/2026-12-31-cuter/opening3-real-coat.jpg` (Level 7, the winter coat, the first real render in the
  opening): right. Not rerun by the builder: the sound, live-audio and load-failure proofs (they go into the full test).
- 13:32, COATS A AND B INSTALLED AHEAD OF THEIR CHATS' OWN LAST CHECK (rows KA, KB stay `taken` until their notes say
  READY). All six are rendered and packed on their branches; here: `sheet_check.py` "no cell is empty or cut off" for all
  six, and the coordinator looked at every close-up and every cell of coats 2 to 6 on two reduced sheets
  (`burrow/critters/proof/heroes_2_6.jpg`) and at the new job-button pictures: right. Installed in `burrow/game/assets/`
  (coat 1 as `lem.webp`) and kept in `burrow/critters/sheets/`. If a chat's checker still changes a sheet, it is copied
  in again. With all nine in: packed to `out/preview_ten_h` (index.html 265 KB, the pack 9.7 MB), `check_packed` 62 of
  62 in 45 s, and the real viewer: ready, no errors, start card, the close-up opening with a real coat, critters in
  woollies walking out.
- 13:37, TWO MORE CHECKS STARTED HERE WHILE THE WORKER CHATS RUN (both Sonnet helpers, both change nothing in the game):
  (1) Step 5w, the Safari-engine pass: every browser test so far ran in Chrome, and James plays on an iPhone. Playwright's
  WebKit 26.6 (the Linux port of the Safari engine) downloads and starts on this machine; it is now in `toolkit/TOOLS.md`
  and `setup.sh --webkit`. The helper writes `tests/webkit_pass.py` (the packed page over http with an iPhone profile:
  every level's own solution, the opening, the end card, real audio after a real touch, frames a second, side-by-side
  pictures against Chrome). It is not iOS Safari: nothing about memory, the speaker or the silent switch. (2) Step 5s,
  the sound mix measured: single sounds were measured when the board was made; the mix in play never was, and no chat can
  listen. The helper renders the first 40 s of Levels 1, 5 and 7 offline through the module's whole chain, measures
  loudness, peaks, pumping, hiss and clicks, and draws spectrograms for the coordinator to judge by eye.
- 13:49, THE PICTURE OF LEVEL 6 JOINED (row P6 done; its chat ran 09:54 to 13:43 on the lead's model). C, the look the
  other levels are judged against, is in `levels/up-and-over/` (`start.jpg` 388 KB, `door.webp`, three new fields in
  `level.json`; the ground files untouched, byte for byte): misalignment 1.80 units at worst (limit 3), the level's own
  solution ten home in 34.609 s as before, `check_packed` 62, three helpers that made none of it looked or checked. Its
  chat also made D (no sun at all in the gap) and left the choice to the lead. The coordinator looked at
  `burrow/playtests/2026-12-31-pictures/up-and-over-compare-C-D.jpg` and at the page shots: C STAYS. Why: D's gap is the
  darkest blue in the picture, a dark block in an ice tray, which is how deadly water looks on Levels 7, 9 and 10, and
  this gap is not deadly (critters stand in it and cannot climb out); C's white floor is the truth of it, and in play 80
  of 100 read both as an open gap. C's one flaw, a small shadow at the left end of the gap's floor, is left. D's files
  and its small change to the tool are kept in `burrow/playtests/2026-12-31-pictures/up-and-over-picture-D/` and
  `handoff/critter-escape-picture-6-picture-D.diff`, not applied.
- 13:49, COATS B JOINED (row KB done; chat on Opus, 11:22 to 13:44): rusty, golden and palebib passed by its Opus
  checker; the six sheets are byte for byte those installed at 13:32. From its note, decided: the hands lowest in the dig
  cells stay (as for the other coats); the scarf's tail sinking into the belly fur once a stride (all nine coats, seen
  only in the near view) stays; and, its third point, coats 2 and 6 never opened a level while 4 and 7 opened two: two
  cells of the coat table in `engine/view.js` are swapped (Level 8's first and last, Level 9's first and sixth), so over
  the ten levels every coat is seen once in the close-up opening. The table's rule holds (all nine in a row, one twice,
  not side by side) and no little one changes place.
- 13:49, THE SOUND MIX MEASURED (Step 5s, Sonnet, 184,822 tokens; `out/soundmix/report.md`, `mix_sheet.jpg`): 40 s of
  Levels 1, 5 and 7 as the page plays them, rendered through the module's whole chain. Loudness -21.0, -21.2, -20.5 LUFS,
  true peak -6.2 dBFS at most, no sample at the ceiling, no clicks, no hiss (0.4 % over 4 kHz at most), no pumping (the
  compressor only adds its fixed gain), the pause fades as SN5 says. ONE REAL FAULT: the board measured every effect at
  the first instant of a new audio context, where short sounds come out quieter than they do a second later, and trimmed
  them up to match; in play the button's click is therefore 8 dB louder than the board meant, build 3.7, speed 2.8, dig
  2.6, slant 2.5, tunnel 2.0. The helper is now setting the style 3 trims again from warm measurements (numbers only, in
  `engine/sound.js`). Left as they are, by the coordinator's decision: `out` and `job_dig` share the tune's notes and are
  partly covered by it at some moments (the style is meant to sit in the tune); the overall level (quiet for a phone,
  about 3 dB spare; the phone's own volume buttons answer that). The coordinator looked at the three spectrograms: the
  tune, the faint wind and the strokes are as described; three short rests of the tune show as dips.
- 13:58, THE SOUND TRIMS SET AGAIN FROM WARM MEASUREMENTS (Step 5s-2, the same helper, 208,944 tokens in all). The only
  change in the game: the style 3 row of `TRIM` in `engine/sound.js` (line 238; the file as it was is in
  `out/soundmix/before/`). All 29 effects, played a second into the context and averaged over five runs, are now within
  0.1 dB of the board's own figures (the button from -17.4 back to -25.0, build -17.9 to -22.0, dig -22.1 to -25.0, land
  -20.1 to -21.8, home -17.5 to -19.0; win10, which had been low, -15.4 to -13.7). The warm figure does not depend on the
  moment (1 s, 5 s, 20 s agree within 0.03 dB). Level 1's 40 s mix: -21.4 LUFS (was -21.0), true peak -7.3 dBFS (was
  -6.4), the Resume click's peak -12.9 (was -5.0, the highest peak of any render). Fresh pack: `check_packed` 62, the
  sound proofs 63 of 63. The scripts are in `burrow/sound/mix/` (`trim.mjs` repeats the fit). Not changed: the listening
  board made on 30 Dec keeps the old trims (it is no longer the reference; the game is). Still true: nobody has HEARD any
  of this; the measurements say it is level, clean and in balance, not that it is pleasant.
- 14:02, THE SAFARI-ENGINE PASS (Step 5w, Sonnet, 192,825 tokens): `tests/webkit_pass.py` runs the packed page over http
  in WebKit 26.6 with an iPhone profile: 82 ok, 0 failed on `out/preview_ten_h`, no page or console error. Every level's
  own solution plays to its end card, the opening, the end card's row, the jump for joy, loading by level, quick level
  switching, a real touch on Play starting real audio, the sound button. Side by side with Chrome at five moments
  (`burrow/playtests/2026-12-31-webkit/webkit_vs_chrome.jpg`, `crops.jpg`): the same game state, nothing cut off or
  wrapped differently, boxes within 1.3 px; the one difference an eye catches is slightly stepped edges in the softened
  background behind the close-up (the port's resampling; left alone). The coordinator looked at the crops: the two are
  the same picture to the eye. What it found that mattered: the page called `Object.hasOwn` once with no fall-back
  (iPhones before iOS 15.4 lack it): replaced by the old form in `engine/view.js`. What it does NOT tell: the port has no
  graphics chip and drew 6 to 9 frames a second where Chrome drew 44 (the page's own script takes 2.3 ms a frame), so
  nothing about speed on the phone; nothing about memory, the speaker, the silent switch (`navigator.audioSession` is
  absent in the port, so that line never ran), touch feel, or Safari's bars. The test takes about ten minutes. It goes
  into the full test as its own list.
- 14:02, with the day's small changes in (trims, the coat table's two cells, `Object.hasOwn`): packed to
  `out/preview_ten_i`, `check_packed` 62 of 62, `rules_fair` 480 of 480.
- 14:08, THE TESTS JOINED (row T1 done; its chat ran 09:58 to 13:57 on the lead's model): `tests/` is at TAPS 2.6 and
  `tests/FULL_RUN.md` gives the four lists of the full test. On the 2.5 page it was cut from: 825 scenario checks, 824
  pass (642 before, 100 of them failing); random play 30 games, 0 flags; every level won by real touches twice;
  `check_packed` 62. The 49 scenarios written for 2.6 have never met a page with 2.6. Two Opus readers checked sixteen
  of the new checks against TAPS; their MUST mends are in. Joined file by file (the working copies were the branch's
  base for every file it changed; one report file the branch held in an older form was kept as on `studio`).
  WHAT IT FOUND IN THE GAME: one fault of the rules, there since 28 Dec: the longer wave at the door (0.85 s) is meant
  for the lemming that makes the pass mark and goes to the one before it (`engine/rules.js` line 731 counts itself in
  against `need - 1`). Settled: it belongs to the one that makes the pass mark; the rules are mended after job R8b is
  joined, in the same pass that proves the ten levels on the final rules (one chat on `rules.js` at a time).
  TAPS IS NOW 2.7: a last section settles what the tests' authors listed as not said (the wave; P3's 8 seconds; taps on
  buttons during the opening; the arrows going round; LD4's 20 seconds and its card; LD5 when the next level's pictures
  failed; which taps sound `button`; `G.sounds` while sound is off; the sheets' layout; the little one's close-up; the
  end row's order; what is "not judged"). 2.6 is kept as `out/TAPS.2.6.md`.
  Its chat also saw that the Level 10 chat's commits carry a link to their chat in the commit message. This repository
  is public and the rule is no private links: Level 10 is joined by copying files, never by taking its commits, and
  `WORKERS.md` now says how to commit without the link.
- 14:08, Step 5c started (Sonnet, high): the checks for 2.6 run against the page that has 2.6; the helper mends the
  tests' own faults and lists the page's.
- 14:16, COATS A JOINED (row KA done; chat on Opus, 11:21 to 13:58): asnow, smallcap and longcape passed by two Opus
  checkers, one of them in the real page; the seven sheets are byte for byte those installed at 13:32. ALL NINE COATS
  ARE NOW IN AND CHECKED. From its note, decided by the coordinator:
  (1) the hop at the end of the opening: the taller critter's hat still stood over the burrow's rim in the last frame;
  `PEEK_DOWN` 33 -> 41 in `engine/view.js` (its proof: `burrow/critters/check/page_a_hop.jpg`);
  (2) a jerk in every opening, where the wave was cut off in mid-swing: `CLOSE_S` 1.4 -> 1.34, which is the wave's start
  and four whole beats, so it ends upright (TAPS says "about 1.4 seconds");
  (3) the scarf's front tail in three walk cells: its chat made a cure (a one-line change to the kit and new walk cells
  for coats 1 to 3, in `burrow/critters/check/cure/`). The coordinator looked at `cure/walk_before_after.jpg` at twice
  the near view's size: the difference is hard to find. NOT taken: all nine coats stay exactly as the kit makes them
  (taking it would mean a second lossy save of every other cell of three coats, and a new bake of the other six for
  something a player will not see). The cure stays there for later;
  (4) the plain red door of Levels 7 to 10 cutting the bobble for a moment ends when those levels get their painted
  doors; (5) the badge over 2 units of bobble, and the shadow across the hole during the hop: left.
  Its chat wrote its branch again to take a link to its chat out of its commit messages; one commit on `studio` itself
  (c3f68b5, the queue line it took) still carries one. Taking it out would mean writing the shared branch's history
  again, which the coordinator does not do on its own: noted for James at delivery, as a thing he may leave.
- 16:02, THE 2.6 CHECKS HAVE MET THE 2.6 PAGE (Step 5c, Sonnet, 307,719 tokens; the server restarted under it twice, at
  14:42 and 15:08, and it was resumed by itself each time; `out/t26/report.md`). The 49 scenarios for 2.6: 379 checks,
  351 pass before any mend; the whole suite at 390x844 with home: 1210 checks, 1182 pass; `check_packed` 62 from disk
  and served; every level won by real touches (one scripted tap on Level 9 missed once, the level then won twice alone);
  random play, 30 games: 4 flags, all the tests' own, 0 after mends. Eleven mends to the tests (each a check that read
  more than TAPS says, or read at the wrong instant: its table is in the report).
  WHAT IT FOUND IN THE PAGE, and what was done:
  (1) `G.loading.next` was empty before the next level was asked for and on Level 10: now `'none'` (mended by the
  coordinator, three lines of `engine/view.js`); (2) the "Loading..." button did not flash when tapped, being a disabled
  button: now it takes the tap, flashes and does nothing else (one line, and one of CSS); (3) the flat stand-in's canvas
  was never given back, one more left at full size at every change of level (LD2, which is there for the iPhone's
  canvas limit): now set to 0 by 0 when the picture takes its place or another level is set up.
  NOT faults, TAPS changed instead (2.7's last section): `land` sounds only for a survived fall of more than 30 units
  and `glide` when a gliding fall has gone 30 (the builder's choice, and the right one: a band following a digger down
  would otherwise patter without end); a little one's close-up is the same size as any other's, and it shrinks to its
  own size in the pull back.
  STILL RED, known: the wave at the door (the rules, to be mended with job R8b's join); Level 1 playable in 6.9 s on
  the slow line against the aim of 6 (1.24 MB before Play, of which Level 1's picture is 751 KB: the pictures chat is
  re-encoding the older five to about 400 KB, which should bring it to about 5.2 s). The helper is now bringing the
  tests in line with the two TAPS changes and running the red checks again on a fresh pack.
- 16:05, THE OLDER FIVE LEVELS' PICTURES MADE LIGHTER, taken ahead of the rest of job P89 (its chat has finished them;
  its two new pictures are still in hand): `start.jpg` of Levels 1 to 5 and First Snow's `built.jpg`, saved again at
  quality 75 to 84: 751, 756, 528, 611, 618 and 620 KB down to 400, 394, 377, 384, 364 and 366 KB (3.9 MB to 2.3 MB).
  The coordinator looked at its sheet (`burrow/playtests/2026-12-31-pictures/reencoded.jpg`: snow gradients, ice and
  water edges, soil, and the worst place of each, old beside new): no difference to be seen. In the game now; the
  originals are kept in `out/levels_before_pictures/` on the lead's machine and in git history. This is what the
  6-second aim was waiting for (Level 1's picture was 751 KB of the 1.24 MB fetched before Play). For the live site
  later: its service worker keeps pictures, so its cache name must change with this release.
  Seen in the two picture chats' notes: the chat for Level 7 and the chat for Levels 8 and 9 have each, on their own,
  taught the render tool to draw water in ice that is not black and a deadly drop that darkens toward its foot. Their
  looks will be laid side by side when both are in, one chosen as the standard (also for Level 10), and the other's
  levels rendered again with it if they differ to the eye.
- 16:25, THE TESTS AND THE PAGE AGREE (Step 5c's follow-up; 328,908 tokens in all for that helper, which is over the
  300,000 mark: the follow-up was kept to three test edits and three short runs rather than start a fresh helper that
  would have had to learn the suite again). On a fresh pack with the three page mends: the checks that had been red,
  233 checks, 232 pass; the 49 scenarios for 2.6, 389 checks, 387 pass; `check_packed` 62 from disk and served. Nothing
  broken by the mends. The two reds: the wave at the door (E2; the rules, still to come) and the 6-second aim, measured
  on a pack that still held Level 1's heavy picture. With the lighter pictures in (pack `out/preview_ten_j`, 8.3 MB),
  the coordinator ran that check alone: Level 1 playable 4.96 s after a first visit on the slow line (aim 6) and 0.35 s
  on a second: PASS. The mended tests are in `burrow/game/tests/`. Not run again after the last test edit: random play
  and the real-touch wins (they are lists C and D of the full test). A third server restart, at about 16:20, cut the
  coordinator's turn; nothing was lost.
- 16:34, LEVEL 10 JOINED (rows L10 and LV10 done; its chat ran 09:53 to 16:30 on the lead's model, two rounds, each
  checked by an Opus helper that did not build it; its files were copied, never its commits, which carry a chat link).
  The shape now: a long open shaft on the left (a fall of 260, under open sky, lined with ice), burrow at x 160, a
  smaller pool walled in ice with a jagged ice block on its far bank, three chambers and the door in the soil below.
  Jobs: Guard 2, Dig 4, Tunnel 2, and ONE Build (the mock-up James approved says two: with two, the level could be
  passed with no Guard, and a wasted spare Build stranded or drowned the band). Its solution brings ten home in 103.2 s.
  Its proofs: no taps, first death at 3.67 s; a Guard on the first, second or third one coming back saves ten, nine,
  eight; a Build anywhere from the burrow to the water's edge crosses; a wrong first Guard can be answered with the
  second; no Dig or Tunnel row loses anybody; fuzz 4000 games, 0 failed. Here: `sim` ten home in 103.204 s,
  `rules_fair` 480, a fresh pack `out/preview_ten_k`, `check_packed` 62. The coordinator looked at its masks picture
  and the page at phone size: accepted, with the one Build.
  WHAT IT FOUND IN THE RULES (for the rules pass that follows job R8b; none of it is the level's to cure):
  (1) MUST BE MENDED BEFORE THIS BUILD SHIPS. A stair piece marks the ice it overlaps as wood, and a Dig then takes
  that ice as diggable: a Dig tapped on a lemming on the stair's foot is taken, cuts the stair, and the band walks into
  the water (668 such taps lost somebody on Level 10). TAPS R1 already says it must be refused ("if ice or stone would
  stop the whole bite, it is refused"). Levels 7 and 9 have stairs from ice over water too.
  (2) Two lemmings tunnelling a few units apart can leave a wall one cell thick with both Tunnels spent, where ice lies
  at the far foot (6 of 1,504 second taps on its first shape; Level 10's new shape keeps away from it; Level 9 has two
  Tunnels). To be tried in the same pass; if it does not yield quickly, it waits for the next version and is written
  in TAPS as open.
  (3) Small: a Dig at a wall's foot where a sliver of snow lies on ice is taken and spent (12 of 31,392 double taps).
  Left.
  Also from its note: Levels 7 and 9 very likely can be passed with no Guard by using the spare Build as a wall (for
  Level 7 the coordinator accepted that on 31 Dec: a second way through is not a fault). Left.
  NEXT: row P10 (Level 10's picture) is ready and the queue task is run once for it; its brief now tells it to take
  Level 7's chat's way of drawing water in ice and a deadly drop (the patch applies to the tool on `studio`: tried).
- 17:05, THREE OF THE RULES CHAT'S CHANGES TAKEN AHEAD, AND THE LAST RULES PASS STARTED BESIDE IT. Job R8b (on Opus since
  13:02) has three changes built, each its own commit with its own checks, and is still building two more (the Tunnel
  at the wall a stair leads to; a job that ends having taken nothing is given back), with its proofs and its Opus check
  to come after. Waiting for all of that would hold the whole build, so the coordinator took the three files as they
  stood at its third commit (8fba87d; the working copies were that branch's base, so nothing was merged by hand):
  (1) the fuzz check charges a cut to the lemming whose cut it was; (2) a stair, or a thin floor, is a floor to a
  tunneller; (3) a stair begun at the brink joins the ground its builder stands on. Here: `rules_fair` 554 passed (480
  before), the ten levels' own solutions ten home each at unchanged times. The files as they were are in
  `out/rules_before_r8b/`.
  Step 2f (Sonnet, high) works on top of them: A, the wave at the door goes to the lemming that makes the pass mark;
  B, ice under a stair stays ice (the fault Level 10's checker found: a Dig on a stair's foot cut the bridge); then
  the proofs on all ten levels (sims, every sweep before and after, fuzz, the solver's reports, E1, E2 and R1 to R3 in
  the browser). It does not touch `tunnel()`. After it an Opus helper checks all five changes with probes of its own.
  The two-tunnels fault (Level 10's note, point 4) is NOT in this build: it will be written in TAPS as open.
  When the rules chat says READY, its last two changes are taken only if the build has not gone to the full test by
  then (a merge and one more round of proofs); otherwise they wait for the next version.
  Also running: Step 5d (Sonnet), the scenarios at 360x640, ahead of the full test; and the picture chats for Levels
  7, 8 and 9, and 10 (started 16:35).
- 17:22, THE SMALL PHONE SIZE IS CLEAN (Step 5d, Sonnet, 162,442 tokens; `out/t360/report.md`, copied to
  `burrow/playtests/2026-12-31-small-size/`): the whole scenario suite at 360x640 without "All games": 1004 checks,
  1002 pass; the two reds are the wave at the door (E1, E2), which the rules pass is mending. No test needed a mend
  and no page fault was found. The 14 contact sheets at that size: nothing cut off, unreadable or one button on
  another; the pause bar with its sound button stays on one line. The coordinator looked at the pause bar's sheet:
  right. One small thing seen and left: on First Snow the chips of a dig stopped on stone are drawn ice-blue (the page
  takes stone's colour only where the level marks earth, and that level marks none; TAPS names no colour).
- 17:25, THE RULES PASS IS AHEAD OF ITS PROOFS, AND ITS CHECK HAS STARTED BESIDE THEM. Step 2f had both changes made
  by 17:09 (the wave: one word, `need - 1` to `need`, 3 new checks; ice under a stair: the three places that asked
  "is it wood?" now ask "is it wood laid on open air?", 22 checks that failed before; `rules_fair` 589 passed; the ten
  solutions ten home; the stair cells compared) and is now running its searches on the stairs of Levels 7, 9 and 10,
  then every sweep before and after. So as not to wait, Step 6c (Opus, medium) started at 17:25 on the rules as they
  stand: an independent check of all five changes of today (the rules chat's three, and these two) with probes of its
  own and fuzz on fresh seeds. If the builder still has to change something, the checker is told to look again at that.
- 18:29, THE INDEPENDENT CHECK OF TODAY'S FIVE RULES CHANGES: NO MISS (Step 6c, Opus, 299,275 tokens; the server restarted
  under it once; `burrow/check5/REPORT.md` with every reproduction as a command). The ten levels' own solutions, at four
  frame timings: events, ground and end times as under the old rules; only which lemming waves differs.
  1 the fuzz check's bookkeeping: PASS (it catches more than the old one when the rules are broken on purpose).
  2 a stair or thin floor is a floor to a tunneller: PASS with advice (1105 of 1108 made-up cases match a thick floor,
    the other three rightly refused; a Slant untouched in 8447; wasted jobs on Levels 8 and 10 fell from 143 to 110 in
    4000 random games; new side effect: a Tunnel on a thin floor that another lemming is digging through is spent with
    nothing cut; and a Tunnel refused on a stair says "There is nothing there to dig." where TAPS wants R3's words).
  3 a stair begun at the brink joins the ground: PASS with advice (a Build at every frame of the last 5 units before
    the water: games with somebody lost went from 144, 148 and 148 on Levels 7, 9 and 10 to 0; holes at a stair's foot
    655 to 0 at 4974 places; one game in 20,000: a neighbour's tunnel cuts the ground from under a builder before its
    first piece, and the Build is spent with nothing laid).
  4 the wave at the door: PASS (4000 random arrivals, ties and early finishes among them: always the eighth, nobody
    when only seven come home, every level ends).
  5 ice under a stair stays ice: PASS with advice (no ice cut in 6435 offers, nor at any half unit of 21 real stairs;
    one extra Dig, Tunnel or Slant to every walker near the stair every 0.4 s: nobody lost on Levels 9 and 10, where 1
    and 20 taps lost somebody before; the advice: such a Dig is often taken, walks a few units aside and is handed
    back, "It never reached the spot", where R1 wants it refused at the tap: nothing is spent, nobody is lost).
  Fuzz on fresh seeds (101, 211; 20,000 games): 243 failed, 241 of them "a spent Dig, Tunnel or Slant removed no
  ground" with another lemming cutting close by; 213 of the 243 fail on the old rules too. That is what the mended
  bookkeeping was meant to show, and the rules chat's fifth change (still in its own proofs) is its cure.
  DECIDED: none of the advice is a trap that loses a level to a fair player; all of it is a job spent or handed back
  when two workers meet. It goes with the rules chat's last two changes: into this build if that chat says READY
  before the pack (one merge, one more round of proofs), else into the next version, written in TAPS as open.
  The builder of A and B has been told that both cores are free and to run its remaining proofs two at a time, the
  sweeps of the five levels that give Build first.
- 18:52, THE PICTURE OF LEVEL 7 JOINED (row P7 done; chat on Opus, 11:25 to 18:27, five full renders, each of the last
  three curing something a checker or a fresh viewer had named). In `levels/hold-the-line/`: `start.jpg` 396 KB,
  `door.webp`, three fields in `level.json`; the ground untouched; misalignment 2.12 units at worst (limit 3);
  `sim` ten home in 44.753 s as before; `check_packed` 62; won by real taps in its own page test. It is the standard
  look plus two things the standard drew badly on this level: the deadly shaft fades to black toward its foot
  (`--deep`), and water walled in ice is a blue-green that reads as water (`--murk 0.7`; the same water the chat for
  Levels 8 and 9 arrived at: the picture chats read each other's notes). The coordinator looked at
  `levels-6-to-9-side-by-side.jpg` and the page shots: one world; D taken (its plain-standard twin S stays on the
  branch). The shafts of 7, 8 and 9 differ a little in how dark they get; their chat's last render draws them as
  Level 7's.
  FROM ITS NOTE, A FAULT IN THE PAGE, MENDED: the steps were drawn before the door, so an open door's picture hid
  any step laid in front of it (on Level 7 the bridge's last step, in every win). One line of `engine/view.js` moved:
  the steps are drawn after the door. Its small points left: the open door's warm light spills a little over the ice
  wall; the low roof trims the top of the door's stone arch.
  THE RENDER TOOL: three chats have now added to it (`--shade`, `--lining` joined; Level 7's `--deep`, `--murk`,
  `--tile-from`; the 8 and 9 chat's `--fine`, `--door-wall`; Level 10's `--pit`). Their patches are kept in
  `handoff/`; making ONE tool of them is a job for after this build (before levels 11 to 20 need it).
- 19:17, THE RULES ARE FINAL FOR THIS BUILD. Step 2f's twenty sweeps (every level, before and after its two changes,
  on top of the rules chat's first three): no new lost or stuck row anywhere; nine levels without one changed row;
  Level 9: six Slant rows changed, five of them from stuck to refused ("Ice and stone cannot be dug."). Its table is
  `burrow/rules2f/report.md`. Its fuzz and the solver's reports are still running, then E1, E2 and R1 to R3 in the
  browser. The rules chat (on Opus since 13:02) was still in its own proofs at the time set for the decision, 19:15:
  its last two changes (the Tunnel at the wall a stair leads to; a job that ends having taken nothing is given back)
  and the checker's three small cures go to the next version. TAPS has them, plain, in a new list "Open after 2.7",
  after a new section "Rules that changed on 31 Dec (2.7)"; the full-run sheet's "Known before you start" is rewritten
  for the four test chats (the wave mended; what is known and open; a flat picture is not a fault).
  The pack waits only for 2f's last steps; the pictures of Levels 8, 9 and 10 are in their last checks and are joined
  as they come, before the pack if they are there, after it if not.
- 19:54, THE LAST THREE PICTURES JOINED: ALL TEN LEVELS NOW HAVE THEIR PATH-TRACED PICTURES (rows P89 and P10 done).
  Levels 8 and 9 (chat on Opus, 12:28 to 19:42, three full renders each, two Opus checkers): `start.jpg` 388 and 393 KB,
  door tiles, three fields in each `level.json`; misalignment 1.58 and 2.50 units at worst (limit 3; over it only at
  crumbs of the ground map one or two cells thin, which no picture can show and which change no play in 1,134 games).
  Level 10 (chat on Opus, 16:35 to 19:37, five full renders): `start.jpg` 388 KB, door tiles; 2.12 units at worst.
  All three use Level 6's standard and Level 7's two additions (the deadly drop fades to black; water in ice reads as
  water); 8 and 9 add `--fine` and `--door-wall` (caves in earth keep their sun; Level 9's low roof no longer cuts the
  door's top), Level 10 adds `--pit` (no false bank of sunlit snow on the back wall of a pit open to the sky). Each
  level folder differs from the working one only in `start.jpg`, `door.webp` and the three fields; `sim`: ten home at
  83.909, 79.829 and 103.204 s, as before. The coordinator looked at `pictures-8-9-compare.jpg` and
  `home-before-dark.jpg` (Levels 6, 7 and 10 side by side): one world; the plain-standard twins the chats kept beside
  them are not wanted. Left as they are, from the chats' own lists: the flat black foot of Level 9's drop; a plain white
  square of snow to tunnel through on Level 9 (true to the ground); small sunlit chips; two straws in Level 8's drop.
  THE RENDER TOOL: the 8-and-9 chat's patch, which holds Level 7's whole, is now in `tools/render_level.py` (`--deep`,
  `--water`, `--tile-from`, `--murk`, `--fine`, `--door-wall`; with none of them given it draws as before). Level 10's
  `--pit` patch was made on Level 7's alone and does not go on top without a small merge by hand: it is kept in
  `handoff/critter-escape-picture-10-render.diff` for after this build.
- 19:54, THE RULES CHAT IS READY TOO (row R8b done; on Opus, 13:02 to 19:34): all four of its changes built, proved
  and checked by its own Opus helper, with three small ones more. Its first three are in this build since 17:05. The
  decision of 19:16 stands (it came 18 minutes after it, and a merge would mean one more round of sweeps and a second
  check before the pack): its last four are the first job of the next version, already proved on its branch
  `work/critter-escape-rules-8b`; its note is in `handoff/`.
- 20:10, PACK: THE TEN-LEVEL BUILD IS FINISHED AND GOES TO THE FULL TEST (row PACK done; rows FA to FD start now).
  Helper 2f (Sonnet, 250,531 tokens) reported at 19:58: A (the wave goes to the lemming that makes the pass mark) and B
  (ice or stone under a stair stays ice or stone) are in `engine/rules.js`; `rules_fair` 589 of 589; ten sims ten
  home at unchanged times; twenty sweeps with no new lost or stuck row (only Level 9 moved: six Slant rows, five from
  stuck to refused); taps by the stair that lost somebody on Levels 9 and 10: 163 and 212 before, 0 after, and no ice
  cut in any; fuzz 228 of 20,000 (226 the known "a spent job removed no ground" with two workers; five stair-piece
  games that fail the same way on the rules as found); all ten solver reports from the final rules. Its browser step
  was taken over by the coordinator so that two browser runs did not spoil each other.
  The pack `out/preview_final` (44 files, 8.9 MB; `index.html` sha256 0720bc7a38a778c4…): `rules_fair` 589;
  `check_packed` 62 of 62; scenarios E1, E2, R1, R2, R3 at 390x844 with home and 2.6: 45 checks, 45 pass (the wave at
  the door is green in the browser); the Safari-engine pass `webkit_pass.py`: 82 ok, 0 failed, the same game state as
  Chrome at all five moments (sheet and log in `burrow/playtests/2026-12-31-webkit/final-build*`); the real viewer:
  ready, no errors, and after a tap on Play the close-up of a critter in its woollies, waving. The coordinator looked
  at the viewer shot and the WebKit sheet (Level 7 in play on its new picture; the end card with ten coats).
  NOT in this build, by the decision of 19:16: the rules chat's last four changes (proved on its branch).
  The full-test sheet (`tests/FULL_RUN.md`) now says all ten pictures are in and what has been run since it was written.
- 20:17, THE FULL TEST IS RUNNING IN FOUR CHATS (rows FA to FD taken at 20:11, 20:12, 20:13 and 20:15; the queue task was
  run four times, 75 seconds apart, under James's approval of 10:17 for this group; each chat on Opus with Sonnet
  helpers, on its own machine). Each packs `studio` itself: its note must name the same page (`index.html` sha256
  0720bc7a…). Expected back in about two hours. The coordinator also looked at the page shots of Levels 8, 9 and 10
  that the picture chats made (`*-in-the-page.jpg`): right. Next: judge every flag, mend what is the page's, then the
  private page.
- 22:15, THE FULL TEST SO FAR, AND ONE SMALL MEND BEFORE THE BUILD GOES TO JAMES.
  LIST A, READY 21:49 (joined, row FA done): 1210 of 1210 scenario checks at 390x844 with home, 39 of 39 on the real
  clock (Level 1 playable 5.10 s after a first visit on the slow line, 0.36 s after a second), packed 62 and 62; no
  console or page error. Its four reds in the first run were one fault in a TEST's set-up (`stuckPassed()` waited for
  eight COUNTED home, and since the wave went to the eighth the ninth is in the doorway by then): mended, no check
  changed. Its Opus check could not show the claim false: it packed again (44 files identical), counted again, broke
  copies of the page on purpose (five breaks turned red as they should; two did not: holes in the tests, listed in
  TAPS "Open after 2.7") and played the real page by real touches (all ten levels stand on their path-traced pictures
  2 s after opening; Dig Down won, ten home in 1:18). The coordinator looked at its sheet of all ten start cards.
  LIST B, READY 21:50 (joined, row FB done): 1004 of 1004 at 360x640 after the same mend; 16 clip sheets, 110 frames
  looked at twice, no flat picture, nothing cut off; two faults of the clips script mended.
  LIST C: 200 games of random play at 390x844 with home, all 200 clean (note of 21:25); its independent check had not
  come by 22:14. LIST D: random play at 360x640, 100 games, 93 clean, 7 flagged, all C3 (a little one still drawn in
  the first coat while its own sheet loads, which the loading rule allows: the TEST's fault, judged by the
  coordinator against TAPS line 199); its real-tap wins never arrived: no push since 20:34.
  SETTLED: LD4's card keeps the page's words "The picture did not load. Check your connection." (TAPS takes them);
  TAPS E1's sentence "the picture of going in ends at that same step" was wrong and is corrected (it runs on a quarter
  of a second). Both in `TAPS.md`, with the tests' holes, in the open list.
  ONE MEND TO THE PAGE, by the coordinator (two places in `engine/view.js`, before-copy `out/view.before_4i.js`):
  list B's checker saw that when the stuck card lifts the level's foot clear of the tray (so that a guard can be
  reached), the picture's last row showed as a band of stripes under the level (`stuck_card_360.jpg`): every play of
  Stand Guard that leaves its guards standing ends there, so James would have met it within minutes. Now that row
  sinks into the tray's own dark within 18 units (`FOOT_FADE`; `draw()`). And the speed hint goes at once when the
  speed button is tapped (it used to stay up to 4 s beside a button that already said 2×). Before-and-after shots at
  both sizes: `out/final2/stuck_before_after.jpg` (the coordinator looked: stripes gone, nothing else moved). NOT
  mended, on the open list: the picture drops 28 to 53 px in one frame when that card goes.
  THE MENDED PACK `out/preview_final2` (`index.html` sha256 97cccae05a9e6b61…; the other 43 files identical to the
  pack the four chats tested): `rules_fair` 589, `check_packed` 62, clip sheets 14 whole. ITS RETEST runs now on
  the lead's machine through a Sonnet helper (no judging, numbers only): the whole scenario suite at both sizes side
  by side, the real-clock set alone, the packed check over http, the ten wins by real touches at both sizes (list D's
  missing part), 30 games of random play, the Safari-engine pass: about an hour and a half. Then the private page.
- 1 Jan, 02:34, THE FULL TEST IS IN, ALL FOUR LISTS READY, NO FAULT OF THE PAGE THAT MATTERS; AND A RESTART.
  LIST C, READY 31 Dec 23:32 (joined, row FC done): 200 games of random play at 390x844 with home, 15,867 actions,
  200 clean. Its Opus check played 37 games again and broke pages on purpose: random play caught five of eight small
  faults; what it cannot see the scenario suite does (lists A and B), except a level shipped on its flat picture, which
  only eyes guard (the coordinator looked at all ten, twice). Five things for the next version, none a fault by TAPS:
  the packer should stop when a picture is missing; with nobody tapping Levels 9 and 10 are out of reach 6.4 s after
  the clock starts; the line "Eight are home" never shows when both guards stand; the hint line fades under a lemming
  (TAPS does not say so); a double tap with a job in hand can spend two (right by L1; a child may not think so).
  LIST D, READY 1 Jan 00:35 (joined, row FD done): all ten levels won by real touches at 390x844 and 360x640 (21 ok
  each), random play at 360x640 100 clean. Both its flags were the TESTS' faults and both tests are mended and taken:
  `messy_taps.mjs` (a little one still drawn in the first coat taught the test that the first coat is little) and
  `phone_qa.mjs` (on Level 10 the Tunnel went to a neighbour under the finger, as L1 says, and the test never tapped
  again). For the next version: the tail of the y in Level 9's name loses 0.7 px; the stuck card says "No way on from
  here." also while a job that would help is in the tray; Level 10's first Tunnel is easy to waste.
  The coordinator looked at list D's sheet of the ten wins (every level "Home 10 of 10" on its own picture).
  THE MENDED PAGE (`out/preview_final2`, 97cccae0…): before the session's server restarted at 23:19 its retest had
  passed the whole scenario suite at both sizes (1210 of 1210 in 2717 s; 1004 of 1004 in 2111 s), the real-clock set
  (39 of 39) and the packed check over http (62 ok). The restart cut the ten wins by real touches in mid-run; nobody
  was there to wake the coordinator until the four-hourly check at 02:31. The helper was resumed at 02:33 for what is
  left, with list D's mended tests: the wins at both sizes, 30 games of random play, the Safari-engine pass. Then the
  private page.
- 1 Jan, 03:25, THE TEN-LEVEL BUILD IS ON JAMES'S PRIVATE PAGE (artifact version 1798802707-9e95, 44 files, the page's
  `index.html` sha256 97cccae05a9e6b61…, read back from the artifact's file list). The retest of the mended page
  ended green at 03:22: the whole suite 1210 of 1210 and 1004 of 1004, the real clock 39 of 39, packed over http 62,
  the ten wins by real touches 21 ok and 0 FAIL at 390x844 and again at 360x640 (with list D's mended test), random
  play 30 games with no failure, the Safari-engine pass 82 ok and 0 failed (helper on Sonnet, 105,813 tokens; a
  first run of the wins on the old test was stopped when the mended test arrived and is not counted). The coordinator
  counted the lines again, looked at the pack in the real viewer (ready, no error, the close-up after a tap on Play)
  and at the before-and-after shots of the mend. `burrow/game/` on this branch is the page's source, file for file.
  Proofs kept in `burrow/playtests/2027-01-01-final2/`. Rows FA to FD done; N1b taken at 03:02; nothing is waiting, so
  the first line of `QUEUE.md` now says CLOSED and the hourly task turns itself off at its next run.
  TO JAMES, ONCE: the build, what was and was not tested, the choices made, and his questions (the live site; the
  picks from mock-ups 54 to 56; the weasel). NOT tested by anybody: a real iPhone; the sound by ear.
