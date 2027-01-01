# Briefs for the small rules pass and levels 6 to 10 (written by the manager, 31 Dec 2026). Plan table:
# /home/claude/studio/burrow/PLAN-LEVELS-6-10.md. Each helper gets its own step, word for word, plus the common rules.

## Common rules (every helper)
Work only on this machine; no network, no git push, no other agents. No interim messages: one report at the end. Keep a
PROGRESS.md in your step's folder (done, in hand, next), updated after each step, and write DONE at the end. Save a copy of
each file before you change it into your folder's `before/`. Long runs: `setsid nohup ... &`, to log files, at most two
at a time, looked at no more often than every 5 minutes. A background job (`out/coats/bake.py`, nice 19) is rendering;
leave it alone. Near 250,000 tokens: stop starting new things, write what is done and not done, report. Never claim a
check you did not run.

## Step 1 (Sonnet, high): rules pass 2.5. Folder `/home/claude/work/out/rules6/`
Files you may edit: `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` (all in `/home/claude/work/critter/`).
Not: `index.html`, `engine/view.js`, `levels/`, `tools/`, `TAPS.md`.
The spec is `TAPS.md` 2.5; read R1 to R6 and G6 only. Three changes, each marked "(2.5)":
1. R1 for Build. A Build that could lay no piece from where the lemming stands is refused and NOT spent, with a new refusal
   line "No room to build here." (no room under the roof, ground in the way of its first piece, or the side of the level).
   A Build that first walks to its spot ("It is on its way to build.") and finds it cannot lay a piece there is given back,
   the way a dig that never reached its spot is. Known cases: First Snow, a Build to a right-walker at x 231 to 236 on the
   top gallery lays nothing (`/home/claude/work/out/check1/boxfine.mjs` prints them as "steps 0"); beside thin walls
   since the mend of 30 Dec (`wayBlocked()`; notes in `/home/claude/work/out/rules5/PROGRESS.md`).
2. R3, a stair across the way. A lemming on its way to tunnel, dig or build keeps its job when a stair is laid across its
   way and it can still get to its place: a stair is a floor. Its job is given back only if it can truly no longer get
   there. The case found: First Snow, random-tap seed 40039 at 360x640: a Build given to lemming 7 (x 270.0, going right)
   cancels the pending tunnel of lemming 2 beside it (x 271.3, going left) with "It never reached the wall, so the tunnel
   is given back."; lemming 2 then turns, walks up the new stair to x 276, turns again and goes on left without its job.
   The tester's trace and script: `/home/claude/work/out/messy/final24b/r40039.out`, `probe2_taps.mjs` (that is a browser
   test; rebuild the situation in Node from its numbers). Say what the right behaviour is at each moment and make the
   rules do it; if the builder itself is what turns the walker (a builder blocks like a guard), say so and keep that.
3. R5, the end reason. When a lost level ends, `endReason` gives the count as it ended: "Too many lost. 8 needed, only 6
   home." `hopelessReason` (the card during play) stays as it is ("only 7 left").
For each: checks in `tests/rules_fair.mjs` that fail on the rules as they are and pass after (374 pass now and must
still). Add to `tests/fuzz_rules.mjs`: a Build that was spent laid at least one piece; a pending job is never given back
while its lemming could still walk to its place (if you can state it soundly; if not, say why).
Then: the ten sims must give ten home (`for l in dig-down stand-guard soft-landing turn-back level1 up-and-over
hold-the-line two-ways-down long-way-round home-before-dark; do node tests/sim.mjs $l | tail -1; done`; times now 78.809,
70.366, 50.292, 58.182, 87.947, 34.609, 36.309, 83.909, 77.846, 97.438: say which change and why);
`node tests/sweep.mjs` for turn-back and stand-guard as in `/home/claude/work/out/rules4/sweep_*.txt` (same outcomes);
fuzz, 1000 games each, on seeds NOT used before: every level on seeds 13 and 59, level1 also on 211 and 977. Every failure
is replayed and treated the same way (real fault: mend at the root with a check; the check's own fault: prove it).
Report: what each change does (function names), the checks added, every number above, what you chose where the spec was
silent, what you did not run.

## Step 2 (Sonnet, high): levels made fair by the every-start sweep. Two helpers side by side.
Helper A: `up-and-over` (Level 6), `hold-the-line` (Level 7), `two-ways-down` (Level 8); folder `/home/claude/work/out/levels6/A/`.
Helper B: `long-way-round` (Level 9), `home-before-dark` (Level 10); folder `/home/claude/work/out/levels6/B/`.
You may edit ONLY your own levels' folders under `/home/claude/work/critter/levels/<name>/` (`blueprint.json`, `demo.js`,
and what `tools/blueprint.py` builds from them: `level.json`, `mask.bin`, `mask.png`). Not the rules, the page, the tests or
the tools (if a tool needs a change, stop and tell me what and why). The rules are final for this job.
Background. James owns the game and plays it with his children on a phone. He approved these five levels from mock-ups
(`/home/claude/studio/burrow/mocks/48_levels_6_to_8.jpg`, `49_levels_9_and_10.jpg`: look at yours first), so the idea and
the overall shape of each level stay; what changes is whatever makes a level unfair. His words on fairness: he does not
like levels where not all the animals can be rescued; on an earlier level a job he gave at a sensible place "stopped
digging before he gets to the end" and that level had to be rebuilt so the job works from every sensible start. How Turn
Back was made fair, as a worked example: `/home/claude/work/out/levels4/` (its PROGRESS notes and sweep tables) and
`levels/turn-back/blueprint.json` beside `/home/claude/work/out/levels4/turn-back.before_render/`.
The judge is `tests/sweep.mjs` (read its header): `node tests/sweep.mjs --level <name> --all --spare --json <file>`. It
moves each of the solution's job taps to every place and direction a walker reaches. A level is FAIR when every row is one
of: all home; pass; refused (the job is kept, with the rule's words); stuck with a way back (a spare of that job that
wins from somewhere, or the solution's own tap still wins); or lost ONLY where the danger is plain in the picture AND the
tap was clearly not the sensible one (a dig straight above open water, a guard set right at a cliff's lip). Not fair, and
to be designed out: (1) a tap a few units either side of the sensible place that loses lemmings or the level; (2) a
Guard that turns the band back into a deadly fall or water (found before on Hold the Line, Long Way Round, Home Before
Dark: three killed by a fall); (3) a Slant, Tunnel or Dig a little off its place that opens into water (drownings were
found on these levels); (4) stuck with no way back from a sensible-looking tap; (5) the band appearing in mid-air or
falling far as it comes out: the way in is a burrow hole on the ground, so add `"burrow": {"x":..,"y":..,"flip":false}`
to the blueprint at the spawn (as on `levels/dig-down/blueprint.json`) and make sure the spawn stands on ground.
Ways to make a level fair without changing its idea: widen the place where the key job works; move or shrink a pool; put
ice or stone (which refuse a dig and keep the job) where a dig must not go; add a ledge so a turned band does not fall to
its death; give one spare of the key job; shorten a drop below the deadly height (175 units; a fall of 150 or more is
drawn as a hard landing). Keep each level a step harder than the one before; Level 10 is the hardest of the ten but still
one a ten-year-old solves in a few tries. The pass mark stays 8 of 10 and all ten must be reachable.
For each level, in order: sweep it as it is on today's rules (save the table as `<name>_before.txt`); list its unfair rows;
reshape; rebuild with `python3 tools/blueprint.py` (see how the other levels are built; `mask.png` shows the result);
make `demo.js` win with ten home (`node tests/sim.mjs <name>`); sweep again (`<name>_after.txt`) until fair; then
`node tests/solve.mjs` for the level if it supports it (no cheaper solution that skips the level's idea), and fuzz 1000
games on seeds 13 and 59 (`node tests/fuzz_rules.mjs --level <name> --games 1000 --seed 13`): 0 failed games.
Report, per level: what was unfair (rows), what you changed in the shape and why, the before and after counts of sweep
rows by outcome, the solution's jobs and time, the longest fall, fuzz numbers, and anything still not fair with your reason.
Give me a small picture of each final mask beside the old one (`<name>_masks.png`) so I can see the shape was kept.

## Step 4 (Sonnet, medium): the page for ten levels and the 2.5 page lines. Folder `/home/claude/work/out/p25/`
You may edit `index.html`, `engine/view.js`, `tools/pack.mjs` (in `/home/claude/work/critter/`). Not the rules, levels or tests.
Spec: `TAPS.md` 2.5 (everything marked "(2.5)" outside the R rules, plus A6, B1, G5, W1). The page as it is passed every
check of 2.4; keep all of that behaviour. Changes:
1. Ten levels. The level list (arrows in the top bar, "Level N" kickers, the end card's next level) runs dig-down,
   stand-guard, soft-landing, turn-back, level1 (First Snow, "Level 5"), up-and-over, hold-the-line, two-ways-down,
   long-way-round, home-before-dark. `tools/pack.mjs` packs all ten (it packs five now). The five new levels do not have
   their final pictures yet (another helper is still reshaping them and a third will render them): make the pack work
   with whatever picture file a level has, and tell me exactly which files each level folder must hold for the pack
   (names, sizes) so the art helper can deliver them. Each new level gets a burrow hole (`level.burrow`) like the first four.
2. S1 with G4 (2.5): while only guards are left out, the stuck card says G4's words in place of its own and the line is
   hidden while the card is up.
3. G5: the guard's badge is sized to its text, so "×2" never touches the edge whatever font the phone uses (the page
   asks for the Inter web font, which is blocked on James's private page, where a wider fallback is used). Keep the mark's
   look; measure the text.
4. A lemming on its way to a job (pending) keeps its mark while a stair is dropping it (the rules builder read in
   `view.js` that the mark is not drawn then; confirm, and draw it).
5. R5 through the page: a lost level's end card shows the rules' end reason, which now reads "... only 6 home."; the card
   during play is unchanged. R1: the page shows "No room to build here." and the given-back lines as they come (check).
Prove each with your own script on a packed build at 390x844 and 360x640 (how builds are served and driven:
`tests/lib/`, `/home/claude/work/out/p24/check4.mjs`, `check5.mjs`; `?qa=1` stops the clock, `window.__qaStep(seconds)`
moves it, `window.__demo` is the game state). Pack to `/home/claude/work/out/preview_ten` (never to `preview_next7` or
`preview_tested24`). `node tests/check_packed.mjs` must still pass on the five old levels. Give me a contact sheet
`sheet.jpg` of: the level arrows reaching Level 10, the stuck card with G4's words, the badge at both sizes with a wide
fallback font, and a lost level's end card. Report what changed (function names), each proof, what you did not run.

## Step 5 (Sonnet, medium): the tests brought to 2.5 and ten levels (part 1; the full run is step 7). Folder `/home/claude/work/out/messy/`
You are the independent tester: checks are written from `TAPS.md` (now 2.5) alone, never from the page's code. The suite:
`tests/scenarios.mjs`, `tests/messy_taps.mjs`, `tests/lib/messy_*.mjs`, `tests/check_packed.mjs`, `tests/phone_qa.mjs`; how
it is run: `tests/README.md`, `out/messy/TESTS_READY_24`, and the two verdicts of the last build `out/messy/FINAL_24_DONE`,
`FINAL_24B_DONE` (they list every command and every mend made to the tests). You may edit only files under `tests/`.
FIRST, before anything else: start the coat render in the background and leave it running while you work:
`cd /home/claude/work/out/coats && (setsid nohup nice -n 19 python3 bake.py >> bake.log 2>&1 &)`; it skips frames already
made and writes its state to `out/coats/PROGRESS.md`. If it is not running when you finish, say so in your report.
Bring every check to 2.5 (search TAPS.md for "(2.5)" and read the Changes entry for 2.5):
1. R5: a lost level's end reason gives the final count ("... only 6 home."); the card during play keeps "only 7 left"
   (`tests/scenarios.mjs` near line 974 expects the old words).
2. R1 for Build: a Build with no room is refused with "No room to build here." and the count does not drop; a Build that
   walked to its spot and cannot lay is given back with its line (W1 lists the given-back lines).
3. S1 with G4: while only guards are left out, the stuck card says G4's words in place of its own and the line is hidden
   while the card is up (so the two never say the same thing twice).
4. G5: "×2" never touches the badge's edge, whatever font the phone falls back to (measure it with the web font blocked).
5. A lemming on its way to a job keeps its mark while a stair is dropping it.
6. A6: ten levels, "Level 1" to "Level 10" in the order A6 gives; the arrows and the end card's "Next level" reach Level 10
   and stop there; a level name too long for the top bar wraps and is never cut off (check all ten names at 390x844 and
   360x640).
7. For each of the ten levels: "Show me" ends with ten home; the level can be won with ten home by real taps (job button,
   then the lemming), driven from that level's own `levels/<name>/demo.js`; where `level.burrow` is set the hole is drawn
   and the lemmings climb out of it (B1), and nobody appears in mid-air.
8. `tests/check_packed.mjs` knows five levels: make it take the level list from the build, so it checks ten (the page
   builder's copy `out/p25/check_packed_ten.mjs` shows one way). `tests/messy_taps.mjs`: random play on all ten.
The build to try your checks on is `/home/claude/work/out/preview_ten` (ten levels; the five new ones still have flat
stand-in pictures, and two designers are still reshaping their ground, so a new level's own solution may change under
you: write nothing that depends on a new level's shape, only on its `demo.js` and `level.json` as you find them at run
time). Do one shake-down pass at 390x844 only, to find faults in your own checks; do not do the full run. Judge every
failure from its trace: the page's fault (tell me, with evidence) or the check's (mend it).
Finish: `out/messy/TESTS_READY_25` with the exact commands for the full run (scenarios at 390x844 with `--home` and at
360x640 without; random taps 20 a level at 390x844 with `--home` and 10 a level at 360x640 without, on new seeds; the
real-time checks alone; clips of the five new levels and of the 2.5 changes; `check_packed`; the ten real-tap wins at both
sizes), what has never been run, and how long each takes. Report: checks added or reworded (count), anything in the page
you believe is wrong, what you did not do.

## Step 6 (Opus, medium): independent check of the 2.5 rules, the five new levels and the 2.5 page. Folder `/home/claude/work/out/check3/`
TWO ROUNDS. Round 1 (now): A (rules), B for Levels 6, 7 and 8 only, C (page). Levels 9 and 10 are being reshaped while you
work: leave them alone in round 1. Round 2 (I will send you a message when they are final): B for Levels 9 and 10.
Since this brief was first written the rules gained one more 2.5 sentence, at the end of R1: stair pieces alone are nothing to
dig (`bite`, `endsAtStair`, `inBox`, `breakThrough`, `giveTunnel`, `begin`, `giveDig`, `whyNoBite`; before:
`/home/claude/work/out/rules7/before/`; its builder's choices: ground must come within about a second's work of the first
stair piece for a job to be taken, so a Tunnel or Slant close to the bank end of a bridge still cuts those last pieces).
`node tests/rules_fair.mjs` now gives 480. And the page gained the nine coats (TAPS C1; `COATS`, `coatOf`, `loadCoats` in
`engine/view.js`): in part C also check that every band shows all nine coats and that a lemming keeps its coat.
You did not see any of it being made. Run things yourself; trust no report. Edit nothing under `/home/claude/work/critter/`
(scratch in your folder). No interim messages; one report at the end. Aim under 250,000 tokens: spend them on the levels.
Read: `TAPS.md` (2.5): the "(2.5)" sentences, R1 to R6, G6, A6, S1, G4, G5; the helpers' reports are summarised in
`/home/claude/studio/burrow/PLAN-LEVELS-6-10.md` (the log at the end): read it as claims to test, not as facts.
A. RULES (a third of your effort at most). The 2.5 changes in `engine/rules.js` (before: `/home/claude/work/out/rules6/before/`):
   R1 for Build (`roomToBuild`, `nextPiece`, `giveBuild`, `begin`), R3 a stair across a pending job (`stillReaches`, `walk`,
   `begin`), R5 the end reason (`checkEnd`). `node tests/rules_fair.mjs` gives 430 passes and the fuzz is clean on four
   seeds: do not repeat those; write your own probes for what they may miss (a Build refused that could have laid a piece,
   or taken that lays none; a pending job kept by a lemming that then never arrives; a job given back twice or not at all;
   the builder's choice that a lemming drowning on its way to a job gives the job back).
B. LEVELS (most of your effort): `up-and-over` (6), `hold-the-line` (7), `two-ways-down` (8), `long-way-round` (9),
   `home-before-dark` (10) in `levels/`. The standard they were reshaped to is in `/home/claude/work/out/plan610/BRIEFS.md`,
   section "Step 2" (read the paragraph that begins "The judge is"). For each level say FAIR or NOT, with the rows or
   games that show it. Use `tests/sweep.mjs --all --spare` yourself, then go beyond it: jobs the solution does not use,
   a second and third misplaced job, both directions, early and late taps, the timing windows the designers mention, a
   guard released at the wrong moment. Look for: a sensible tap that loses the level or lemmings with no warning in the
   picture; stuck with no way back; any way to win that skips the level's idea cheaply; the band in mid-air or falling as
   it comes out (each level has `level.burrow` at its spawn); a level easier than the one before it. Claims to test: Level 6
   "an extra Build on the far side can leave 7 home; a third Build rescues it"; Level 7 "the last Build just past the far lip
   (about x 373) leaves nobody home with no rescue", "can be won by two Builds and no Guard", "the drop is no longer deadly:
   an ice shelf 22 units down catches whoever falls in and the spare Build gets them out"; Level 8 "24 lost rows remain, all
   the first Dig straight above the deep cave (x 389 to 445), kept as the level's plain danger"; and whatever the log says
   of Levels 9 and 10. The mock-ups James approved: `/home/claude/studio/burrow/mocks/48_levels_6_to_8.jpg`,
   `49_levels_9_and_10.jpg`; the old shapes: `/home/claude/work/out/levels6/A/before/`, `B/before/`. Say where a level
   has lost the idea he approved.
   Levels 9 and 10 keep a deadly shaft on purpose (the mock-ups say "deadly drop"): judge them by points a to e of the
   section "Step 2b" below, not by point (2) of Step 2, and re-measure a to e yourself.
C. PAGE (briefly; it has its own proofs, 83 of 83, and the tester's 709 checks): drive `/home/claude/work/out/preview_ten`
   (ten levels, flat stand-in pictures for the new five) with your own script at 390x844 and 360x640 (how: `tests/lib/`,
   `/home/claude/work/out/p25/check25.mjs`; `?qa=1` stops the clock, `window.__qaStep(s)` moves it, `window.__demo` is the
   state): win Level 7 and Level 10 by real taps (job button, then lemming); lose a level and read the end card ("... only N
   home."); the stuck card when only a guard is left (G4's words once, the line hidden); a Build with no room ("No room to
   build here.", count kept); the arrows and "Next level" up to Level 10; every level name whole in the top bar.
Report: A, B (per level), C: PASS or MISS with numbered faults, each with the script or rows that show it and the spec
sentence or fairness point it breaks; matters of taste separately; what you did not run.

## Step 3 (Sonnet, medium): pictures for Levels 6 to 10. Folder `/home/claude/work/out/art6/`
You may write only: `levels/<name>/start.jpg`, `start_flat.jpg`, `door.webp` (and `level.json`'s `doorPicture` and
`pictureWidth` fields if the render tool sets them) for `up-and-over`, `hold-the-line`, `two-ways-down`, `long-way-round`,
`home-before-dark`; nothing else under `/home/claude/work/critter/`. The ground (`mask.bin`, `blueprint.json`) is final:
do not change it; if a picture cannot be made to fit the ground, stop and tell me.
How the first five were made: `tools/render_level.py` (path-traced; read its usage), the last art helper's notes and
scripts in `/home/claude/work/out/levels4/` (PROGRESS.md, `align.py`, `full.sh`, the Turn Back run) and
`/home/claude/work/out/burrow/`. Textures and sky are already on this machine; there is no network. What the page needs
per level (from the page builder): `start.jpg` 1075 by 2329 (width must equal `pictureWidth`); `door.webp` 430 by 214
(two 215 by 214 tiles, ajar and open) when `level.json` has `doorPicture.src` (`render_level.py --tiles` writes both).
The burrow hole is drawn by the page, not painted in. Renders are slow: run one at a time, detached (`setsid nohup`), and
look in no more often than every 10 minutes. FIRST: if `/home/claude/work/out/coats/PROGRESS.md` does not say all 248 frames
are done and no `bake.py` is running, start it: `cd /home/claude/work/out/coats && (setsid nohup nice -n 19 python3 bake.py
>> bake.log 2>&1 &)`.
For each level: render; measure how well the picture lines up with the ground (`align.py`; worst misalignment must be
under 3 units; Turn Back's was 2.24); look at the picture yourself at phone size (390 wide) for: ice that reads as ice and
not as blue streaks (a note from Turn Back), water that reads as water, stone as stone, the door visible, nothing that
looks like ground where there is none or the other way round. Level 7's shaft has an ice shelf near its top with the
shaft still open below it: it must read as a sheet of ice across a crevasse.
PICTURE WEIGHT. The page carries every level's picture, and ten levels would make it about 9 MB. Save each `start.jpg` as a
progressive JPEG of at most 400 KB, at the highest quality that fits, and check the snow for banding at phone size. Then
write re-encoded COPIES of the five older levels' `start.jpg` (and `levels/level1/built.jpg`) at the same setting into
`/home/claude/work/out/art6/reencoded/<name>/` (do not touch the originals), with a sheet `reencoded.jpg` of matching
crops at full size, old beside new (snow gradient, ice edge, soil detail), so I can decide.
Give me `sheet.jpg`: the five new pictures side by side at phone size, each with its ground overlaid at half strength
beside it. Report per level: render time, misalignment, file sizes, anything that does not read right.

## Step 4b (Sonnet, medium; the page builder of step 4, resumed): the nine coats. Folder `/home/claude/work/out/p25/coats/`
Spec: `TAPS.md` C1 (2.5). The sheets are ready: `/home/claude/work/out/coats/sheets/lem_1_asnow.webp` (the game's present
`assets/lem.webp`, byte for byte) to `lem_9_brown.webp`, each 2048 by 1280, 8 cells across, 256 by 320 a cell, 31 frames in
the same cells as the game's sheet (`/home/claude/work/out/coats/FRAMES.md`). A check picture of six poses in each coat:
`/home/claude/work/out/coats/coats_check.jpg`. You may edit `index.html`, `engine/view.js`, `tools/pack.mjs`, and add files
under `assets/`. Not the rules, levels or tests.
Build C1: copy sheets 2 to 9 into `assets/` (sheet 1 stays `assets/lem.webp`); the pack carries them; each lemming's coat
comes from its id and the level's place in the list by a fixed table (write the table so that in ten lemmings all nine
coats appear and no two neighbours in the order of coming out wear the same coat); every pose is drawn from that lemming's
coat; the eight extra sheets load after the first level is playable and a lemming whose sheet has not arrived is drawn in
coat 1; `G.drawn.coats`. Weight: the eight sheets add about 1.9 MB; try WebP quality 80 and keep it if you cannot see the
difference at twice phone size (tell me the sizes either way).
Prove at 390x844 and 360x640 on a pack to `/home/claude/work/out/preview_ten`: all nine coats on screen in each of the ten
levels; a lemming keeps its coat through walk, guard, dig, fall, glide, build and going home; the same coats on a second
play and in "Show me"; with the eight sheets blocked the game plays in coat 1 with no blank lemming and no error; time to
playable with and without the coats (the same within noise). `node tests/check_packed.mjs` still passes. Sheet for me:
`coats.jpg`, one frame of each of three levels in play at phone size with the band out, plus one zoomed.

## Step 2b (Sonnet, high): Levels 9 and 10 get their deadly drop back. Folder `/home/claude/work/out/levels6/B2/`
Levels: `long-way-round` (Level 9) and `home-before-dark` (Level 10). You may edit only those two level folders
(`blueprint.json`, `demo.js`, and what `tools/blueprint.py` builds). Not the rules, the page, the tests or the tools.
What happened. A designer (helper B) made these two levels fairer yesterday; its notes, scripts and tables are in
`/home/claude/work/out/levels6/B/` (PROGRESS.md, `edit9.py`, `edit10.py`, the sweep tables, `before/` with the old level
files, `long-way-round_masks.png` and `home-before-dark_masks.png` with old and new side by side). Most of what it did is
good and stays (Level 9: the ice step at the far bank, the ice shelf under the pool's near lip, the wider door room, the
burrow; Level 10: ice flush across the far bank and the lower right chamber, the staggered dig floors, the burrow). One
thing does not stay: on both levels it replaced the long deadly shaft on the left with a shallow hollow and an ice ramp
back out, because a misplaced Guard sent three lemmings to their death. With the hollow the Guard does nothing at all and
the level's idea is gone. James approved these levels from a mock-up that says "deadly drop"
(`/home/claude/studio/burrow/mocks/49_levels_9_and_10.jpg`) and asked for a game "difficult like lemmings". So the shaft
goes back, deadly, as in the old shape (`B/before/`), and the Guard matters again.
What FAIR means for a deadly drop (this replaces point (2) of the Step 2 standard for these two levels; the rest of that
standard stands: read the paragraph that begins "The judge is" in the Step 2 section):
 a. The danger is plain in the picture: an open shaft, its lip in full view.
 b. Nobody can die before the player can act: with no taps at all, no lemming is lost in the first 3.5 seconds after the
    first one comes out. If the water ahead is nearer than that, move the burrow.
 c. The right move has a wide window. A Guard given to the first lemming coming back holds everyone: ten home. Given to the
    second: nine home, the level still passes. To the third: eight home, still passes. Only later than that is the level
    lost. And the tap works on that lemming anywhere along its walk back, to within 24 units of the lip.
 d. A wrong first Guard can be answered: a Guard set in front of the band (before the water) turns it towards the shaft;
    the second Guard, given to the first lemming coming back, must still save at least eight.
 e. No other way to lose lemmings to the shaft than walking into it: no dig, tunnel, slant or build a few units off its
    sensible place may open a way into the shaft or the water.
The rules changed once more since helper B worked: stair pieces alone are nothing to dig (TAPS.md R1, the sentence that
begins "Stair pieces alone"), so a Dig, Tunnel or Slant given on a bridge over water is refused and kept. Helper B's
"cutting the stair" rows over water are gone with that. Where ground lies under a stair's foot a dig is still taken:
look at helper B's note on the stretch near the foot of the stair (about x 150 to 215) and put ice there if a dig would
open into the pool.
For each level: restore the shaft; sweep (`node tests/sweep.mjs --level <name> --all --spare --json <file>`); measure a
to e with your own short scripts (state the numbers: seconds to the first death with no taps; home counts for a Guard on
the first, second, third and fourth lemming coming back and the stretch of ground where each tap works; the seconds the
player has; the answer to a wrong first Guard); `node tests/sim.mjs <name>` must give ten home; `node tests/solve.mjs`:
say whether any win with ten home skips the Guard (it should not; if one does, say how); fuzz 1000 games on seeds 13,
59, 17 and 71: 0 failed. Give me `<name>_masks.png`: the old shape, helper B's, and yours, side by side.
Report per level: what you changed, the sweep rows by outcome (before = helper B's version on today's rules; after =
yours), the numbers for a to e, the solution and its time, the longest safe fall, the fuzz, and every row still lost with
your reason for calling it plain danger or not. Finish one level before starting the other.

## Mock-ups "cuter" (Sonnet, medium). Folder `/home/claude/work/out/cuter/`
James, who owns the game, played the live five-level preview on 31 Dec and wrote: "Looks good anything you can do to make
it cuter ?" His standing rule: cheap, light mock-ups of several really different ideas first; nothing is built into the
game until he has picked. So this job makes PICTURES ONLY. Do not edit anything under `/home/claude/work/critter/`.
The lemming is our own: an upright storybook lemming with real fur, path-traced. How its sprites are made:
`/home/claude/work/out/coats/FRAMES.md` (the exact render settings and the frame list), `/home/claude/work/out/coats/bake.py`
and `frames.py` (how the generator is called for each coat and pose; follow the path to the generator from there), the
nine finished coat sheets `/home/claude/work/out/coats/sheets/lem_1_asnow.webp` to `lem_9_brown.webp` (2048 by 1280, 8
cells across, 256 by 320 a cell) and six poses of each in `/home/claude/work/out/coats/coats_check.jpg`. Level pictures to
set things on: `/home/claude/work/critter/levels/dig-down/start.jpg`, `levels/level1/start.jpg` (1075 by 2329; the page
draws a sprite cell 55 by 68.75 level units on a level 480 units wide, feet at 0.86 of the cell's height). The game's
cards look like `/home/claude/work/out/p25/sheet.jpg` (dark rounded card, amber button).
Four mock-ups, each ONE portrait picture about 1080 wide that reads on a phone, with a short title at the top
("A  Winter woollies", ...) and no other words except tiny labels where needed:
 A. WINTER WOOLLIES. Tiny knitted bobble hats and scarves, a different colour for each lemming. Model them in the
    generator's scene as simply as will look real at game size (a knitted cap with a pom-pom, a scarf with two tails; wool
    that reads as wool, not plastic), render three or four lemmings in different coats, front pose and one walk pose, then
    show them (1) large, and (2) at game size as a band of ten walking on a level picture.
 B. LITTLE ONES. No new renders: from the finished sheets, a band of ten on a level picture in which three are pups drawn at
    about 78 per cent size and one at 90, feet on the same ground line. Show the band at game size and enlarged twice.
 C. ROUNDER. The generator has a cuteness setting (`CUTE=1.0` today). Render the front pose and one walk pose of coat 1 at
    today's setting and at two stronger ones (find what the setting does; choose two steps that are clearly different but
    still the same animal: bigger head and eyes, shorter limbs). Show the three side by side, large, and at game size.
 D. HAPPY MOMENTS. From existing frames (walk, front, wave, land): (1) a four-step strip at the red door: arrives, hops,
    turns and waves, goes in; (2) the end card of a won level with a row of ten small lemmings in their coats waving above
    "Every one is home."; (3) a guard with the other lemmings looking at it. Composite only.
Renders are slow and the machine is busy with other jobs: render at the sprite settings, few frames, one at a time,
detached (`setsid nohup`), `nice -n 10`, and look in no more often than every 5 minutes. If the generator cannot do a
thing (say it has no cuteness setting that changes the shape), say so and show the nearest honest thing; never paint
over a render by hand to fake a result. Save `A_woollies.jpg`, `B_little_ones.jpg`, `C_rounder.jpg`, `D_happy_moments.jpg`
in your folder, each under 900 KB. Report: what each picture shows, how each was made (render or composite), what it
would cost to put into the game (new frames to render for nine coats, page work), and what you could not do.

## Sound board (Sonnet, medium). Folder `/home/claude/work/out/sound/`
James, 31 Dec 08:06, asked whether he wants sound: "Yes it cannot be silent we talked about that" ("original sound" has
been on the agreed Version 1 list since 28 Dec; the game has none yet). His standing rule: cheap, really different
variations first, agreed before anything is built in. So this job makes a SOUND BOARD he can listen to on his phone and
pick from. Do not edit anything under `/home/claude/work/critter/`. Nobody here can hear: you measure, he judges by ear.
How this studio has made sound before (read for method, not to copy its sounds):
`/home/claude/studio/peregrine/SOUND.md` (recipes for WebAudio effects as a table; notes on phone speakers) and
`/home/claude/studio/toolkit/audio/music_sketch.py` (original loops from a written score, with checks).
The game: small upright lemmings in real fur walk through snow and soil; the player gives them jobs; children play it.
The sound must be cute, soft and never tiring. Everything is ORIGINAL: no tune or sound that quotes an existing one.
DELIVER one self-contained page `/home/claude/work/out/sound/board/index.html` (portrait, for a phone; works in iPhone
Safari; all sound made in WebAudio at run time, no audio files, no network, under 1 MB; nothing sounds before the first
tap) built on one small module `sound.js` (inlined in the page and also saved beside it) that the game can adopt later
unchanged: `Sound.unlock()` (first tap), `Sound.play(event, {id, pan})`, `Sound.music(name or null, {layer})`,
`Sound.setStyle(n)`, `Sound.ambience(on)`, `Sound.mute(on)`, `Sound.volume(v)`.
THREE STYLES for the lemmings and the game's events, each complete and really different:
 1. "Squeaks": toy-like pips and chirps (quick pitch glides on sine and triangle).
 2. "Little voices": tiny vowel-like voices ("mip", "pa", "oh") from a buzzy source through formant filters.
 3. "Musical": every lemming sound is a soft plucked or sung note from the music's scale, so the band's chatter fits the
    tune, and ten going home in a row climb a little scale.
The same events in each style: comes out of the burrow; job taken (six jobs, each recognisable: Guard, Dig, Tunnel,
Slant, Glide, Build); digging, tunnelling, slanting (soft scoops, loopable); building (one "tok" a twig step, twelve
rising); gliding; a fall begins; lands softly; lands hard; turned back by a guard; a guard sent walking; a tap refused;
one gets home; the pass mark reached; one lost in a puff (gentle: a soft "oh" and a puff, never a scream or a splat);
too many lost; stuck; level won with all ten; level won with eight or nine; a button; Play; pause; speed change.
MUSIC: three original sketches, really different, each a seamless loop of 30 to 45 seconds that a parent can stand for
twenty minutes: A, music box and celesta, a lullaby in a major key; B, kalimba and soft marimba, a walking tune; C, an
ocarina or whistle over plucked strings, a small folk tune in a mode. Each has a calm layer and a busy layer (the busy
one joins while jobs are under way) and a short closing phrase for the end of a level. Scheduled from a score in the page.
AMBIENCE: soft wind over snow, on a tick box.
THE PAGE: choose the style (1, 2, 3); a grid of big buttons, one per event; "Play a level": a scripted 25-second scene
in the chosen style and tune (ten come out, a dig, a fall and a landing, one lost, the others home, the win); the three
tunes with calm and busy; volume; ambience. Short labels, dark rounded cards and an amber button like the game's
(`/home/claude/work/out/p25/sheet.jpg`).
RULES FOR THE SOUND: phone speakers play almost nothing below about 200 Hz, so nothing that matters lives there; nothing
piercing (no sustained energy above about 4 kHz); most effects under 0.4 seconds; a little variation in pitch and timing
each time, so ten lemmings do not sound like one; a limiter on the master so that many sounds at once never clip (peak
under -3 dBFS); effects and music balanced so that neither hides the other.
MEASURE (render with OfflineAudioContext in headless Chrome, or the same synthesis in numpy): for every event in every
style and for every tune: length, peak, loudness, where its energy sits; put the table in `measure.md`. Test in headless
Chrome (`/usr/bin/google-chrome`; puppeteer-core as in `/home/claude/work/critter/tests/lib/`): no errors, no
AudioContext before a tap, every button gives sound that is not silent, the scene plays through in each style.
Report: each style and tune in words I can pass on (key, tempo, instruments), the table's headlines, the page's size,
what you could not verify because you cannot hear, and which style and tune you would pick for small children and why.

## Step 4c (Sonnet, medium; the page builder, resumed): James's four asks of 31 Dec. Folder `/home/claude/work/out/p25/c/`
James played the live preview at 08:00 on 31 Dec and wrote, in four messages: "Can you remove the 'show Me'."; "when the
game loads you should start zoomed in to see the cute critter then zoom out. Some transition to make it clear you can
zoom."; "The leaving animation could be improved too"; "There's this slowing animation when you click a button? Remove
that". The spec has them: `TAPS.md` A1, A2, S1, S4, S5, W2 (no "Show me"); J6, P4, T5 (no slow time); Z1 (the opening look);
E1 (going home). Search for "(2.5)" and for "## The opening look" and "## Going home". You may edit `index.html`,
`engine/view.js`, `tools/pack.mjs`; not the rules, levels or tests. Pack ONLY to `/home/claude/work/out/preview_ten_c`
(a checker is driving `preview_ten` right now: do not write there).
1. NO "SHOW ME". The button goes from the start card, the stuck card, the too-many-lost card and the end card; nothing a
   player can tap starts the demo. The demo stays for film mode and, with `?qa=1`, behind `window.__showMe()` (the tests
   use it to prove each level's solution through the page).
2. NO SLOW TIME. Nothing slows the game when a job button is tapped. The switch leaves the pause bar (now "Resume" and,
   where A7 shows it, "All games"); `G.slowOn`, `G.slowed`, `#slowSwitch` and any saved setting go.
3. THE OPENING LOOK (Z1). Read it closely: the clock stands still until the picture is fully out; any tap skips it; it is
   short after "Start again" or "Play again"; skipped with `?qa=1` unless `intro=1`; `G.intro`. The peeking lemming is
   drawn by the page from the frames there are (front, wave), clipped at the hole's rim the way a lemming climbing out
   is (B1), in the first lemming's coat. Make the easing gentle (ease in and out), and make sure nothing on screen jumps
   when the clock starts.
4. GOING HOME (E1). Read it closely: drawn by the page from walk, front and wave in the lemming's own coat; the hop is a
   small arc; smaller and darker into the doorway; the glow is soft; it follows the game's clock; the rules and the home
   count are untouched; the end card waits for the last one; the door closes after it; `G.drawn.leaving`.
Prove each at 390x844 and 360x640 with your own script on the pack: no "Show me" anywhere in any card on any level (and
`window.__showMe()` still gets ten home on all ten); time never slows after a job tap and the pause bar has no switch;
Z1: with `intro=1` the clock is 0 and no lemming is out until the picture is at rest, a tap skips it, a restart gets the
short one, no job can be given during it; E1: every lemming that gets home plays its leaving, the count ticks when the
rules say, the end card comes after the last leaving and never before, at 4x and while paused it behaves.
`node tests/check_packed.mjs` will now fail where it expects "Show me" or the switch: tell me which checks, do not edit tests.
FOR MY EYE (I judge these two by looking, and James will on his phone): `opening.jpg`, six frames of the opening look
on Level 1 and on First Snow at phone size (peek, wave, start of ease, mid, nearly out, at rest with the button pulsing);
`leaving.jpg`, eight frames of three lemmings in different coats going home on one level, at phone size and the same
frames enlarged three times; and two short films as animated WebP or GIF, `opening.webp` and `leaving.webp`, each under
1.5 MB, phone size, real speed.

## Step 2c (Sonnet, high): Level 7 gets its deadly drop back and Level 8 loses a trap. Folder `/home/claude/work/out/levels6/A2/`
Levels: `hold-the-line` (Level 7) and `two-ways-down` (Level 8). You may edit only those two level folders
(`blueprint.json`, `demo.js`, and what `tools/blueprint.py` builds). Not the rules, the page, the tests or the tools.
What happened. A designer (helper A) reshaped these levels yesterday (`/home/claude/work/out/levels6/A/`: PROGRESS.md, the
sweep tables, `before/` with the old level files, `hold-the-line_masks.png`, `two-ways-down_masks.png`). An independent
checker then tried to break them. Its report is in `/home/claude/work/out/check3/` (PROGRESS.md and scripts; the ones
named below are its proofs: run them before and after your changes).
LEVEL 7, HOLD THE LINE. The band comes out walking right towards water; the first lemming builds a bridge; the builder
turns the others back and they walk left towards a long shaft; a Guard given to the first one coming back holds the line
until the bridge is done. James approved it from a mock-up that says "long drop: deadly"
(`/home/claude/studio/burrow/mocks/48_levels_6_to_8.jpg`). Helper A replaced the deadly shaft with an ice shelf 22 units
down that catches whoever falls, with a spare Build to get them out. The checker found that this does not work:
 7.1 Too little time: with no tap the first lemming drowns 3.8 s after Play and the level is lost at 7.1 s (`idle.mjs`).
 7.2 The way out of the shelf is often a dead end: 41 of 129 second Builds (`late7.mjs`, `shelf7.mjs`).
 7.3 A Build just past the far lip (x 362 to 365, 372 to 373, 382 to 383) strands everybody: the stair passes above the
     door and ends at the far wall (`far7.mjs`, `far7b.mjs`). Lowering the roof over the door from y 394 to 406 cured it
     on the checker's copy: all 160 far-side Builds then brought ten home.
 And with the shelf the Guard is not needed at all, on a level called Hold the Line.
DECIDED by the coordinator: the shelf goes and the shaft is deadly again, as in the mock-up and as on Levels 9 and 10.
Level 7 is the first level of this kind, so it gets the most generous windows of the three. FAIR here means (read also
the section "Step 2b" above, points a to e, which are the same idea for Levels 9 and 10):
 a. The danger is plain: an open shaft, its lip in full view; the water in full view.
 b. Nobody can die before the player can act: with no taps, nobody is lost in the first 6.5 seconds after the first one
    comes out. Start the band further left (the checker measured 6.6 s at x 150 and 7.5 s at x 130), keeping it at least
    40 units from the shaft's lip, and move the solution with it.
 c. The right move has a wide window. A Guard on the first lemming coming back: ten home. On the second: nine. On the
    third: eight, still a pass. The tap works on that lemming anywhere along its walk back to within 24 units of the lip,
    and the walk back takes at least 6 seconds.
 d. A wrong first Guard can be answered: a Guard set in front of the band turns it towards the shaft; the second Guard,
    on the first one coming back, must still save at least eight. A wrong first Build can be answered with the second.
 e. No dig-free trick strands the band: cure 7.3 (lower the roof over the door, or whatever shape does it) so that a
    Build anywhere on the far side still lets the band reach the door, and a Build at the spawn does not drown anyone.
 Keep helper A's other mends (the narrower water, the ice lip on the far bank, the burrow). Jobs stay Guard 2, Build 2
 unless your numbers say otherwise (tell me why). `demo.js` must bring ten home.
LEVEL 8, TWO WAYS DOWN. It passed, with one trap to close before its picture is rendered:
 8.1 Two Digs can line up into a deadly drop: a first Dig at about x 160 to 181, then a second Dig in the cave directly
     below within about 2 seconds of the first lemmings landing; the followers fall about 280 units (`line8b.mjs`,
     `line8c.mjs`: about 4 of 40 such quick taps lose the level). The checker's suggestion, untried: start the ice under
     the first cave at about x 150 instead of 184. Close it by shape, keep everything else, and show both scripts clean.
     The 24 lost rows for a first Dig straight above the deep cave (x 389 to 445) stay: that is the level's plain danger.
For each level: `node tests/sim.mjs <name>` ten home; `node tests/sweep.mjs --level <name> --all --spare --json <file>`
before and after; the checker's scripts named above, before and after (copy them into your folder and point them at the
live level; do not edit the originals); for Level 7 your own short scripts for a to e, with the numbers; `node
tests/solve.mjs` (Level 7: say whether any win with ten home skips the Guard; it should not); fuzz 1000 games on seeds 13,
59, 17 and 71: 0 failed. Give me `<name>_masks.png`: helper A's shape and yours side by side (for Level 7 also the shape
before helper A). Do Level 8 first (it is small), then Level 7.
Report per level: what you changed, the numbers for each of the checker's faults before and after, the sweep rows by
outcome before and after, a to e for Level 7, the solution and its time, the fuzz, and anything you could not cure.

## Step 4d (Sonnet, medium; the page builder, resumed after 4c): loading. Folder `/home/claude/work/out/p25/d/`
James, 31 Dec 08:59: "I also noticed the rules page takes a long time to load. Latency of the overall dashboard loading
as well. See if you can work on these type of improvements functionally. Utilize cache where it makes sense." (It is not
certain which pages he means; for this game the fact is plain: the live five-level page is one 4.5 MB file because every
level's picture is carried inside `index.html`; the tester measured 36 s to playable on fast 3G, and 46 s with ten
levels.) You may edit `index.html`, `engine/view.js`, `tools/pack.mjs`. Not the rules, levels or tests.
Make the game load only what it needs:
1. `index.html` carries no level picture. A level's `start.jpg` (and `built.jpg`, `door.webp`) is fetched from the files
   beside the page when that level is opened. While it is on its way the start card shows over a soft stand-in drawn from
   the level's own ground (snow, ice, water, soil as flat colours, so the shape is already right), and "Play" works only
   once the picture has arrived (no level is played on the stand-in). If a picture fails, the page tries once more, then
   says so on the card with a "Try again" button; it never hangs silently.
2. Once the current level is playable, the next level's pictures are fetched in the background, so "Next level" is
   instant; nothing else is fetched ahead. The coats load as they do now (after the first level is playable).
3. Use the cache: the files are plain static files with stable names per build, so the browser cache and the site's
   service worker (`sw.js`: assets are cache-first with background refresh) keep them; make sure the page asks for them in
   a way both can serve (plain GET, same address every time, no cache-busting query), and that a second visit plays from
   cache with no network at all for the levels already seen.
4. The page must work in three places: the live site (`https://.../critter-escape/`, with the service worker), James's
   private page (an artifact: the same files beside `index.html`, no service worker), and opened from a local folder
   server. Do not assume a service worker.
Measure before and after on a pack (`/home/claude/work/out/preview_ten_c` is yours): time to the start card and time to
playable for Level 1 and for Level 6, on a fresh visit and on a second visit, at fast 3G (1.6 Mbit/s, 150 ms), at
8 Mbit/s and locally; the bytes fetched before Level 1 is playable. Aim: Level 1 playable on fast 3G in under 6 seconds
fresh and under 1 second on a second visit. `node tests/check_packed.mjs` and the tester's LD1 check will need to know
that pictures now arrive separately: tell me exactly what changed for them; do not edit tests.
Report the table, what changed (function names), what happens on a failed fetch (show a picture), and what you did not run.

## Step 2d (worker chat "Critter Escape: Level 10"): Level 10 gets its deadly drop back. Folder `/home/claude/work/out/levels6/L10/`
Level: `home-before-dark` (Level 10, the last of this season's first ten). You may edit only that level's folder
(`blueprint.json`, `demo.js`, and what `tools/blueprint.py` builds from them: `level.json`, `mask.bin`, `mask.png`,
`sketch.png`, `start_flat.jpg`, and `start.jpg` as a copy of the flat picture: the real picture is another chat's job). Not
the rules, the page, the tests, the tools or any other level. Your branch: `work/critter-escape-level-10`; your handoff note:
`handoff/critter-escape-level-10.md`; your scripts go in `burrow/levels6-tools/L10/` on your branch.
Read first: the section "## Step 2b" above (what happened to Levels 9 and 10 and what FAIR means for a deadly drop: points
a to e) and, in the Step 2 section, the paragraph that begins "The judge is". Then the notes of the designer who did Level 9
this morning and ran out of budget before Level 10: `/home/claude/work/out/levels6/B2/PROGRESS.md` (its report is the part
headed "Level 9 report"), its shape script `gen9.py` and its measuring scripts `ae.mjs` (points a to e), `rec.mjs` and
`ans.mjs` (the answer to a wrong first Guard), `xb.mjs` and `lb.mjs` (Builds), `skip.mjs` (can a second Build replace the
Guard?), `lib.mjs`. Helper B's work on Level 10 is in `/home/claude/work/out/levels6/B/` (`edit10.py`, its tables, and
`before/home-before-dark/` with the old shape that had the deadly shaft). The mock-up James approved:
`/home/claude/studio/burrow/mocks/49_levels_9_and_10.jpg` ("deadly drop").
What to do: put the long deadly shaft on the left back (helper B replaced it with a shallow hollow, and the Guard now does
nothing), keep the rest of helper B's good work (ice flush across the far bank and the lower right chamber, the staggered
dig floors, the burrow), and make it fair by points a to e, measured. What Level 9 taught, which you should expect here too:
1. A second Build given to a lemming coming back could bridge the whole shaft and win with no Guard. There a low snow roof
   over the stretch between shaft and burrow stops the builder. Check with `skip.mjs` early.
2. With the band coming out every 1.5 s only three came back, and a Guard on the third then turned nobody; `spawn.every` 0.9
   gave a fourth. Change it only if you need to, and say so.
3. A Guard set between the burrow and the water turns the newcomers towards the shaft. That is point d's wrong first Guard:
   it is acceptable if the second Guard, given near the lip, still saves eight or more. Say how many it saves.
4. Fuzz seed 17 failed one game on Level 9 for the check's own reason (stair cells that one lemming's tunnel removed were
   also charged to a second lemming a few units behind). If you meet a failure of that kind, show the seed and say so; it
   does not count against the level. Any other failed game does.
5. A possible rules fault met on the way (a Tunnel given from a stair into the snow left above an earlier tunnel was spent
   and removed nothing; the shape is in `B2/rulesfault_shape/`): if your level can reach it, put ice or stone there, and
   tell the lead. Do not change the rules.
For the level: sweep (`node tests/sweep.mjs --level home-before-dark --all --spare --json <file>`) before and after;
points a to e with numbers (seconds to the first death with no taps: at least 3.5; home counts for a Guard on the first,
second, third and fourth lemming coming back, and the stretch of ground and seconds in which each tap works; the answer to a
wrong first Guard; every job a few units off its sensible place); `node tests/sim.mjs home-before-dark` must give ten home
with the level's own `demo.js`; `node tests/solve.mjs` (say how many games it tried and whether any win skips the Guard);
fuzz 1000 games each on seeds 13, 59, 17 and 71: 0 failed but for point 4's kind. It is the last level: an adult has to
think (James's words for levels 15 to 20 were "An adult has to think"; this is the hardest of the first ten, not harder
than that), and it must still be winnable by someone who has played the nine before it, with eight of ten enough to pass.
Hand back: the level's files in `burrow/game/levels/home-before-dark/` on your branch (copy them there from
`/home/claude/work/critter/levels/home-before-dark/` before each commit), `home-before-dark_masks.png` (the old shape,
helper B's and yours side by side) and your tables in `burrow/levels6-tools/L10/`, and the handoff note with: what you
changed and why, the sweep rows by outcome before and after, the numbers for a to e, the solution and its time, the longest
safe fall, the fuzz, and every row still lost or stuck with your reason for calling it plain danger or not. An Opus helper
in your chat, which did not build the level, checks points a to e and the "no win without the Guard" claim with its own
scripts before you write READY.

## Step 3w (worker chats "Critter Escape: picture, ..."): the path-traced picture of a level. Folder `/home/claude/work/out/art6/`
Your chat's prompt names your level or levels. The ten levels are folders under `levels/`: the first five have their
pictures; `up-and-over` (Level 6), `hold-the-line` (7), `two-ways-down` (8), `long-way-round` (9) and `home-before-dark`
(10) still show a flat stand-in. You may write only, for your levels: `levels/<name>/start.jpg`, `door.webp`, and the
fields `doorPicture`, `doorway`, `wayIn` and `pictureWidth` of `level.json` that the render tool sets; nothing else. The
ground (`mask.bin`, `blueprint.json`) is final for the levels you are given: never change it. If a picture cannot be made
to fit the ground, write that in your handoff note and stop on that level. Setup: `bash toolkit/setup.sh` (with Blender and
assets: about 260 MB of free CC0 textures and sky are fetched).
How the first five were made: `tools/render_level.py` (path-traced; read its usage at the top), run as in
`/home/claude/work/out/levels4/full.sh`. THE STANDARD SINCE LEVEL 6 (31 Dec): render with `--shade 32 --lining 2`, so:
`python3 tools/render_level.py <name> --width 1075 --shade 32 --lining 2 --tiles --out <png>`. Without them a tall cave's
back wall catches the sun and reads as a bank of snow standing in the cave, and a hollow cut in ice reads as dark water:
see `burrow/playtests/2026-12-31-pictures/up-and-over-compare.jpg` (picture A is without, C is with: C is the look
for every new level; do not invent another). About 15 minutes a level on two cores (the tool as it stands; `--tiles` also renders the door ajar and open into `door.webp`, 430 by 214, and sets
`doorPicture`, `doorway` and `wayIn`). `align.py` there measures how well the picture lines up with the ground. Notes of
the earlier art helper: `/home/claude/work/out/levels4/PROGRESS.md`. The burrow hole is drawn by the page, not painted in.
Run a render in the foreground of a helper or detached (`setsid nohup ... &`) and look in no more often than every
5 minutes; one render at a time (the machine has two cores).
For each level:
1. Render. Save `start.jpg`, 1075 by 2329, as a progressive JPEG of at most 400 KB at the highest quality that fits
   (the page now fetches one picture per level, and a phone on a slow line waits for it). Keep the full-quality PNG
   in your out folder (not in git).
2. Measure: the worst misalignment between picture and ground must be under 3 level units (Turn Back's was 2.24). Run
   `node tests/sim.mjs <name>` (ten home, unchanged by you) and pack the game (`cd /home/claude/work && node
   critter/tools/pack.mjs out/art6/pack`) and run `node critter/tests/check_packed.mjs out/art6/pack` to see that the page
   still plays your level with its picture.
3. Look at the picture yourself at phone size (390 wide) and at full size, and have a helper that did not make it look
   too, for: ice that reads as ice and not as blue streaks (a fault met on Turn Back), water that reads as water, stone
   as stone, snow without banding in the JPEG, the door visible and its tiles lining up with the picture when ajar and
   open, nothing that looks like ground where there is none or the other way round, a deadly shaft that reads as a deep
   open drop. Compare with the level's mock-up, which James approved: `burrow/mocks/48_levels_6_to_8.jpg` and
   `burrow/mocks/49_levels_9_and_10.jpg` (the ground of 7, 9 and 10 has changed a little since: the ground is right, the
   mock-up is the mood).
4. Sheet: `burrow/playtests/2026-12-31-pictures/<name>.jpg` on your branch: the picture at phone size, the same with its
   ground overlaid at half strength, the door ajar and open, and three full-size crops (a snow gradient, an ice edge,
   soil detail).
Hand back on your branch: the files of step 1 in `burrow/game/levels/<name>/`, the sheets, and in the handoff note per
level: render time, misalignment, file sizes, what does not read right and what you did about it.
FOR LEVEL 10 (`home-before-dark`; added 31 Dec, 16:34; its ground became final at 16:30, and its `start.jpg` is the flat
picture of that ground until yours replaces it). It has the three things the plain standard draws badly, and the chat
that made Level 7's picture has already taught the tool to draw them. Do not invent your own cure:
- Before anything else: `git fetch origin work/critter-escape-picture-7`, then read
  `git show FETCH_HEAD:handoff/critter-escape-picture-7.md` (its first section is written for you) and apply its patch
  to YOUR copy of the tool: `git show FETCH_HEAD:handoff/critter-escape-picture-7-render.diff > /tmp/p7.diff && (cd /home/claude/work/critter &&
  git apply -p3 /tmp/p7.diff)` (tried by the lead at 16:34 on the tool as it is on `studio`: it applies). If `studio` already carries
  the options `--deep` and `--water` in `tools/render_level.py` when you start, the lead has joined them: use the tool
  as it is and skip the patch.
- Render Level 10 as Level 7's final picture was rendered: `--shade 32 --lining 2 --deep --water <the four numbers its
  note gives as final>` and `--tile-from` only if Level 10's bridge ends close to its door (it does not: the door is in
  the bottom chamber). Fetch that branch once more just before your FINAL render and use the numbers its note gives
  then: if they changed, yours change with them. Level 10's deadly drop is the long open shaft on the left (260 units,
  under open sky, lined with ice on its inner side); its water is the pool on the top floor, walled in ice.
- Judge your picture beside Level 7's (`burrow/game/levels/hold-the-line/start.jpg` on that branch) and Level 6's (on
  `studio`): the water, the drop, the caves and the ice must read as the same world. Put the three side by side on your
  sheet.
- The level gives one Build, one stair over the pool: check on your page shots that the stair's steps are drawn clear
  of the ice block on the far bank and that the door's tile does not hide a lemming at the door.
Only if your prompt says "and the older five": also write re-encoded COPIES of `start.jpg` for `dig-down`, `stand-guard`,
`soft-landing`, `turn-back` and `level1` (and `levels/level1/built.jpg`) at the same 400 KB setting into
`burrow/playtests/2026-12-31-pictures/reencoded/<name>/` (never touch the originals), with a sheet `reencoded.jpg` of
matching full-size crops, old beside new, so the lead can decide.

## Step 5b (worker chat "Critter Escape: tests up to date"): every check brought to TAPS 2.6. Folder `/home/claude/work/out/messy/`
You are the independent tester: checks are written from `TAPS.md` (in the game folder; now version 2.6) alone, never from
the page's code. The suite: `tests/scenarios.mjs`, `tests/messy_taps.mjs`, `tests/lib/messy_*.mjs`,
`tests/check_packed.mjs`, `tests/phone_qa.mjs`; how it is run: `tests/README.md` and the last tester's notes, which setup
puts in `/home/claude/work/out/messy/` (`TESTS_READY_25`: the commands of the full run and their times; `FINAL_24_DONE`,
`FINAL_24B_DONE`: the verdicts of the last full run with every mend made to the tests; `PROGRESS25.md`). You may edit only
files under `tests/`. Branch `work/critter-escape-tests`; handoff note `handoff/critter-escape-tests.md`. Setup:
`bash toolkit/setup.sh --no-blender --no-assets`. Pack the game to test it: `cd /home/claude/work && node
critter/tools/pack.mjs out/messy/pack26` (ten levels; five still have flat stand-in pictures; Levels 7, 8 and 10 are still
being reshaped by other chats, so write nothing that depends on a new level's shape, only on its `demo.js` and `level.json`
as found at run time).
Where the page is today (the branch you cloned): it has everything in TAPS up to and including "The opening look (2.5)",
"Going home (2.5)" and "Coats (2.5)": "Show me" is gone, slow time is gone, the opening look and the going-home are in,
nine coats are in. It does NOT yet have 2.6: loading by level (LD3 to LD6), sound (SN1 to SN7), and "Cuter" (C2, C3, Z2,
E2, H1). Those are being built now in the lead's chat.
PART 1. Bring the suite to the page as it is. The tests were last brought up before these changes, so about 130 lines
still press "Show me" (`#cardB`, `#endWatch`) or read the slow-time switch. From TAPS:
1. A1, A2, S1, S4, S5, W2: no "Show me" anywhere a player can tap (start card, stuck card, too-many-lost card, end card);
   each card has exactly the buttons TAPS gives it; the demo starts only by `window.__showMe()` (with `?qa=1`) and in film
   mode. Where a check used the button to start the demo, use the hook.
2. J6, P4, T5: no slow time: no `#slowSwitch`, no `G.slowOn` or `G.slowed`; a tap on a job button does not slow the
   game's clock (measure it); the pause bar is on one line at 360 wide with its buttons and nothing else.
3. Z1 (test only what Z2 keeps, so the checks survive 2.6): with `intro=1`, after Play the clock stands at 0:00, nobody
   comes out, nothing is lost and no job can be given until the picture is out; any tap skips it; a second play of the
   same level gets the short version; with `?qa=1` alone it is skipped; never in film mode; the zoom button pulses
   twice at the end; `G.intro` goes through its values and ends `null`.
4. E1: `G.drawn.leaving` while lemmings go in; the home count ticks when the rules count it, not when the picture ends;
   the end card comes only when the last one's leaving has finished; it follows 2x, 4x and pause; two leaving at once
   overlap and neither waits for the other.
5. C1: in every level's ten all nine coats appear, one of them twice; the same lemming has the same coat on a second
   play and in the demo; with the eight extra sheets blocked (refuse their requests) everybody is drawn in coat 1 and
   nothing is blank; `G.drawn.coats`.
6. R1's stair sentence as the player meets it: a Dig, Tunnel or Slant given on a stair over water is refused, the job is
   kept and the line says why (find a level where the demo builds over water).
7. Random play (`messy_taps`) and `phone_qa`: no "Show me", no slow switch; still all ten levels.
Shake down at 390x844 with `--home` (one pass, to find faults in your own checks). Judge every failure from its trace: the
page's fault (write it in the note, with the evidence and the exact steps) or the check's (mend it).
PART 2. Write the checks for 2.6 now, from TAPS alone, so they are ready the hour the page has them: LD3 to LD6 (throttle
the network; refuse a picture once and twice; second visit from cache with the network off), SN1 to SN7 (through
`G.sounds`, `G.music`, `G.soundOn`, `#sound`, `#soundCard`: one entry per event SN2 names, nothing before the first tap,
the thinning at 2x and 4x, pause and hidden page, the remembered choice), C2 (sheet size and the three new cells are
drawn where E2 and H1 use them), C3 (`little` in `G.drawn.coats`: the same three coats in every level, drawn at 0.8 about
the feet; taps, marks and rings unchanged), Z2 (`G.intro` is `'close'` first; falls back when `hero_N.webp` is refused),
E2 (`G.drawn.leaveStage`; the counter's bump), H1 (`G.drawn.endRow`: only those home, none on a lost card; the card still
fits at 360 by 640). Tag every one of them `v26`, skipped unless `--with26` is given, so the suite passes on today's page
and the lead can switch them on. Where TAPS does not say enough to write a check, do not guess: list the question in your
note under "For the lead".
PART 3. The full run will be split over four chats, each alone on its machine. Write `tests/FULL_RUN.md`: four command
lists A (scenarios 390x844 with `--home`, then the real-time checks alone, then `check_packed`), B (scenarios 360x640
without home, clips), C (random taps 390x844 `--home`, 20 a level, new seeds), D (random taps 360x640, 10 a level, new
seeds, and the ten real-tap wins at both sizes), each with what it writes, how long it took you or your estimate, how to
replay a flagged game, and how to tell a test's fault from the page's. Say what has never been run.
Hand back: `tests/` on your branch; the note with: checks added, reworded and removed (counts), the shake-down's numbers,
every fault you believe is the page's, the questions for the lead, what you did not do. An Opus helper in your chat that
did not write the checks reads ten of the new ones against TAPS and says whether each tests what TAPS says.

## Step 1b (queue job R8, "Rules: the Tunnel on a stair, and two small things"). Folder `/home/claude/work/out/rules8/`
Files you may edit: `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` (in the game folder). Not the page
(`index.html`, `engine/view.js`), not `levels/`, `tools/` or `TAPS.md`: where the spec's words would have to change, write
the sentence you propose in your handoff note and the lead changes TAPS. Branch `work/critter-escape-rules-8`; handoff note
`handoff/critter-escape-rules-8.md`; your scripts go in `burrow/rules8/` on your branch. Setup:
`bash toolkit/setup.sh --no-blender --no-assets`. Read "## Step 1" above for how a rules pass is done and reported here,
and TAPS.md's R1 to R6 (the rules for refusing, keeping and giving back a job).
Three things:
1. A Tunnel given near the top of a stair that ends against a wall. Found by the independent check of 31 Dec with
   `/home/claude/work/out/check3/tunstair2.mjs` (it uses `lib.mjs` beside it; the level is `up-and-over` with extra Tunnel
   and Build jobs; drop its second half, which compares with an older rules file you do not have): of 201 tries the Tunnel
   was refused in 161 ("No wall ahead to tunnel."), taken and spent on a sliver (a tunnel that removes almost nothing) in
   14, and right in 26. It matters wherever a level has both Build and Tunnel (First Snow, Levels 9 and 10). What TAPS
   says: a job that could do nothing from where the lemming stands is refused and kept; a job that can do its work is
   taken. A player who builds a stair up to a wall and gives the Tunnel at the top expects to go through the wall. So: where
   a wall lies ahead within the tunnel's reach (`TUNNEL_REACH`), the Tunnel is taken and bores a full tunnel, the lemming
   first walking to the wall as it does on flat ground; where none does, it is refused and kept; it is never spent on a
   sliver. Decide the right behaviour for each place on the stair, say it in one paragraph, and make the rules do it,
   with checks that fail on the rules as they are and pass after.
2. A possible fault a level designer met this morning: a Tunnel given from a stair into the snow left above an earlier
   tunnel was spent and removed nothing (fuzz game seed 5900532, on an earlier shape of Level 9 kept in
   `/home/claude/work/out/levels6/B2/rulesfault_shape/`; that designer's notes are `B2/PROGRESS.md`). Reproduce it. If it
   is real it is of the same family as 1 (a job spent for nothing): mend it at the root, with a check. If you cannot
   reproduce it within an hour of machine time, say exactly what you tried.
3. The fuzz check's own fault: on `long-way-round`, fuzz seed 17 (game seed 1700358), the check that a spent job removed
   ground charged the stair cells that lemming 4's tunnel removed to lemming 8 as well, a few units behind it (lemming 8
   was rightly given its job back). Mend the check's bookkeeping; show that game failing before and passing after, and
   show the check still catches a real case (break the rules on purpose in a scratch copy and see it fail).
Then, on the mended rules: `node tests/rules_fair.mjs` (480 pass today and must still, plus yours); the ten sims, run
BEFORE you change anything and after (`for l in dig-down stand-guard soft-landing turn-back level1 up-and-over
hold-the-line two-ways-down long-way-round home-before-dark; do node tests/sim.mjs $l | tail -1; done`): the same homes
and times, or say which changed and why (Levels 7, 8 and 10 are being reshaped by other chats: never touch a level, and
if one of those fails before your change, note it and go on); `node tests/sweep.mjs --level level1 --all --spare` before
and after, rows by outcome (First Snow has Build and Tunnel); fuzz, 1000 games each, on seeds not used before: every
level on 23 and 67, `level1` also on 311 and 733: 0 failed. Every failure is replayed and treated the same way: a real
fault is mended at the root with a check; a fault of the check is proved to be one.
An Opus helper in your chat that did not write the change checks it with a probe of its own: the stair table again (what
counts as right: none spent on a sliver, none refused where a wall is within reach, none taken where there is none), and
2,000 random Tunnel gives on the stairs of First Snow, Level 9 and Level 10.
Hand back: the three files in `burrow/game/` on your branch; in the note: what each change does (function names), the
checks added (how many, and how many of them fail on the rules before), every number above, what you chose where TAPS was
silent, the sentence you propose for TAPS, what you did not run.

## Step 6b (Opus, medium): independent check, round 2: Levels 7, 8 and 9. Folder `/home/claude/work/out/check4/`
You did not see any of this being made. Run things yourself; trust no report. Edit nothing under
`/home/claude/work/critter/` (scratch in your folder). No interim messages; one report at the end; keep PROGRESS.md as you
go (the server sometimes restarts). Aim under 220,000 tokens. The machine has two cores and two other helpers are at work
(a renderer and a page builder): at most one long run at a time, started detached, looked at no more often than every
5 minutes.
Read in this file: "## Step 6" part B (what a level check is here, and round 1's brief), "## Step 2" (the paragraph that
begins "The judge is"), "## Step 2b" (FAIR for a deadly drop: points a to e) and "## Step 2c". Round 1's checker (another
Opus, this morning) left its scripts in `/home/claude/work/out/check3/` (`lib.mjs`; for Level 7 `late7`, `shelf7`, `far7`,
`far7b`, `cure7`, `fix7`; for Level 8 `line8b`, `line8c`, `rnd8`; `idle.mjs`): it found Level 7 a MISS (7.1 the first
drowning 3.8 s after Play; 7.2 dead ends on the ice shelf; 7.3 a Build past the far lip strands everybody; and the Guard
was not needed) and on Level 8 a trap, 8.1 (two Digs could line up into a deadly drop). Since then three levels were
reshaped by two designers. Their reports are claims to test:
- Levels 7 and 8: `/home/claude/work/out/levels6/A2/REPORT.md` (its scripts: `A2/my/`, `A2/ck_after/`, tables beside them).
- Level 9: `/home/claude/work/out/levels6/B2/PROGRESS.md`, the part headed "Level 9 report" (scripts `ae.mjs`, `rec.mjs`,
  `ans.mjs`, `xb.mjs`, `lb.mjs`, `skip.mjs`, `gen9.py`). In short: the deadly shaft is back at x 14 to 54; a low snow roof
  over x 14 to 150 so that a second Build cannot bridge the shaft and win with no Guard; one lemming every 0.9 s; point c
  met for a Guard given left of the burrow (first back: ten home; second: nine; third: eight), not right of it, where a
  Guard turns the newcomers to the shaft and the second Guard then saves nine or ten; a late Build at x 231 to 235 lets a
  Guard on the third give only 7, and at 233 to 235 the level passes with no Guard (8 home); after a wrong first Guard,
  releasing it before building gives 9 or 10 "except that one case at x 224 can end with 0"; a Build at x 236 to 241 (the
  last step before the water) drowns three; solve.mjs ran 8,000 games only.
The lead has accepted, subject to your check: (i) on Levels 7 and 9 a Guard set between the burrow and the water sends the
newcomers to the shaft, because the second Guard answers it; (ii) on Level 7 a Build given too early ends short of the
water, because the second Build answers it and the short stair is plain to see; (iii) Level 7 can be passed with eight
or nine home without a Guard by using the second builder as a stand-in guard. Say if you disagree, with the games.
For each of the three levels say FAIR or NOT, with the rows or games that show it: re-measure a to e yourself on Levels 7
and 9 (seconds to the first death with no taps; home counts and the stretch where the tap works for a Guard on the
first, second, third lemming coming back; the answer to a wrong first Guard and to a too-early or too-late Build); on
Level 8 the trap 8.1 and whether the new ice makes a sensible second Dig be refused with no reason a player could see;
then go beyond the designers: jobs the solution does not use, a second and third misplaced job, both directions, a guard
released at the wrong moment, the "x 224 can end with 0" case, the pit at x 325 to 328 on Level 8. Look for: a sensible tap
that loses the level or lemmings with no warning in the picture; stuck with no way back; a cheap win that skips the level's
idea; anybody in mid-air or falling as the band comes out; a level easier than the one before it or a step in difficulty
too big for someone who has only played the levels before it (the order is 6 Up and Over, 7 Hold the Line, 8 Two Ways
Down, 9 The Long Way Round, 10 Home Before Dark; Level 10 is being reshaped in another chat and is not yours). The
mock-ups James approved: `/home/claude/studio/burrow/mocks/48_levels_6_to_8.jpg`, `49_levels_9_and_10.jpg`: say where a
level has lost the idea he approved.
Report: per level PASS or MISS with numbered faults, each with the script or rows that show it and the fairness point it
breaks, and for each fault the smallest cure you can see; matters of taste separately; what you did not run.

## Step 4e (Sonnet, medium; the page builder, resumed after 4d): sound. Folder `/home/claude/work/out/p25/e/`
James, 31 Dec: "Yes it cannot be silent we talked about that." The spec is TAPS.md, section "Sound (2.6)", SN1 to SN7,
with A1 and P4 (the sound button on the start card and the pause bar). Build exactly that. You may edit `index.html`,
`engine/view.js`, `tools/pack.mjs`, and add `engine/sound.js`. Not the rules, levels or tests.
- `engine/sound.js` is the sound board's module, `/home/claude/work/out/sound/board/sound.js`, copied as it is (its
  header says how it is called: `Sound.unlock()`, `Sound.play(event, {id, pan, n})`, `Sound.music(name, {layer})`,
  `Sound.setStyle(n)`, `Sound.ambience(on)`, `Sound.mute(on)`, `Sound.volume(v)`). Do not change what any sound is: James
  heard nothing yet and the lead chose from its measurements. Style 3 ("Musical"), tune 'B' ("Kalimba walk"). If the module
  lacks something the spec needs (stopping everything at once when the page is hidden, a way to ask whether it is
  unlocked), add the smallest thing that does it and list it.
- The rules already tell the page what happens (the `emit` the page passes to `rules.createGame`, and what the page itself
  knows: buttons, cards, strokes of a working lemming's picture). Map those to SN2's names. Give me the table in your
  report: what happens, which name, where in the code. Where SN2 names a sound for which you find no clean moment (for
  example `fall` "when a fall has gone far enough to hurt"), say what you chose.
- With `?qa=1` and in film mode: no audio context at all; `G.sounds`, `G.music`, `G.soundOn` as SN7 says, so that tests
  can count. Without `?qa=1`: real sound after the first tap.
- The button: a speaker with sound waves when on, a speaker with a stroke through it when off; drawn by the page (no
  picture file); `#soundCard` on the start card's top right corner, `#sound` on the pause bar between "Resume" and "All
  games"; the bar still on one line at 360 wide, with and without "All games".
Proofs (your own script, both sizes, with `?qa=1`): one `job_<job>` for each job given and one `refused` for each refused
tap in a played level; `out` ten times; `home` with n 1 to 10 in order in a won level; `pass` exactly once; `win10` on an
all-home end card and `win8` on a pass with fewer; `toomany` once with its card; nothing in `G.sounds` before the first
tap; no name more than eight times in any second at 4x on Level 6 (the most strokes); the layer goes to `busy` while a
lemming works and back, never twice within 4 seconds; pause sets `G.music.on` false and Resume true; the sound button
turns `G.soundOn` off, and it stays off after a reload (where storage is allowed) and after "Next level". And one run
WITHOUT `?qa=1` in headless Chrome: after a click on Play the audio context is running, the page logs no error, and the
game's frame time with sound is not worse than without it by more than a millisecond or two (say the numbers).
Also write `e/first30.txt`: what plays, second by second, in the first 30 seconds of Level 1's demo, from `G.sounds`: I
read it to judge whether it is too busy. Pack to `/home/claude/work/out/preview_ten_e`. Report: the table, the proofs'
numbers, what you added to the module, what you chose where the spec was silent, what you did not run (no one has heard
it on a phone: say so).

## Step 4f (Sonnet, medium; the page builder, resumed after 4e): the cuter page parts. Folder `/home/claude/work/out/p25/f/`
James, 31 Dec: "anything you can do to make it cuter ?", then, shown four ways, "Get it all done". The spec is TAPS.md,
section "Cuter (2.6)": C2, C3, Z2, E2, H1, with Z1 and E1 which they build on. Build exactly that. You may edit
`index.html`, `engine/view.js`, `tools/pack.mjs` and `assets/` (only by installing the files named below). The mock-ups he
saw: `/home/claude/studio/burrow/mocks/50_cuter_A_woollies.jpg` to `53_cuter_D_happy_moments.jpg` (look at B and D).
What you get: new sheets from the character modeller in `/home/claude/work/out/cuter2/` (its PROGRESS.md and
`kit/README.md` say what is there): `lem_N.webp` is now 2048 by 1600, 8 cells across and 5 rows, cells 0 to 30 as today,
31 `joy`, 32 `wave_1`, 33 `front_blink`; `hero_N.webp` is four close-ups side by side, each 640 by 800: `front`,
`front_blink`, `wave`, `wave_1`; and a new `jobs.webp`. The final renders of all nine coats come from other machines later
today with the same names and layout; until then use what the modeller has (a low-quality full set for coat 1 is enough
to build and prove everything; where a coat's new sheet is missing, the page must go on working with the old 4-row sheet:
cells 31 to 33 then fall back to `fall2`, `wave` and `front`, and say so in `G.drawn`).
1. C2: the page reads either sheet height; the three new cells are used by E2, H1 and Z2's fallback.
2. C3: little ones. A coat table in one place (`COATS`): which three coats are little (start with golden, summer and
   brown: the lead may change it), drawn at 0.8 about the feet point in every pose, in the leaving and in the end card's
   row; marks, rings, tap reach unchanged. `G.drawn.coats` gains `little`.
3. Z2: the close-up opening, as the spec says: timings, the softened level behind at zoom 3.2, the close-up cell about 300
   CSS pixels wide shrinking to the critter's real size beside the burrow as the picture pulls back, the hop into the
   hole, `G.intro` `'close'` then `'out'`; the close-up sheet for the level's first coat is fetched behind the start card
   with your loader from 4d and never waited for (fallback: the coat's `front` and `wave` cells enlarged).
4. E2: the jump for joy with its three strokes, the wave in two pictures, the light on the ground, the counter's bump;
   `G.drawn.leaveStage`.
5. H1: the row of those who got home on a passed level's end card, waving out of step, little ones little; ten in a row
   at 360 wide; the card still fits at 360 by 640 with "All games" showing; `G.drawn.endRow`.
For my eye, in `f/`: `opening2.jpg` (Level 1 and First Snow, six moments each, at 390x844) and `opening2.webp` (a film of
Level 1's); `leaving2.jpg` (eight moments at phone size and the same three times larger) and `leaving2.webp`;
`endrow.jpg` (the end card with ten home and with eight, at 390x844 and 360x640); `little.jpg` (a band walking, a little
one as guard, as digger, as builder, at phone size and three times larger). Proofs with `?qa=1` at both sizes: your own
script, covering each of the five (say how many checks), and the four from 4c still passing. Pack to
`/home/claude/work/out/preview_ten_f`. Report: what changed (function names), the choices you made where the spec was
silent, what reads well and what does not at phone size (be hard on it: the leaving was too small to read last time),
what you did not run.

## Step K3 (queue jobs KA, KB, KC): the cuter critters rendered, three coats a chat. Folder `/home/claude/work/out/cuter2/bake/`
Your row in `burrow/QUEUE.md` names your three coats (the nine are, in the game's order: 1 asnow, 2 smallcap, 3 longcape,
4 rusty, 5 golden, 6 palebib, 7 winter, 8 summer, 9 brown). James asked for the critters to be made cuter and said yes to
woollies (a bobble hat and scarf in each coat's own wool colours) and a rounder shape; the lead chose the look by eye:
"rounder", which the kit calls look 1.3. Your job is to render your three coats with the kit, pack them, and check them.
Setup: `bash toolkit/setup.sh --no-assets` (Blender is needed; the critter renders read no texture or sky file, as the
kit's README says; if it says otherwise, run the setup without `--no-assets`). The kit is copied by the setup to
`/home/claude/work/out/cuter2/kit/` (from `burrow/critters/kit/` on the branch): read its `README.md` first and follow it
where it is more exact than this brief.
For each of your coats: `python3 bake2.py --coats <coat> --look 1.3 --out <dir> --hero` renders the 34 cells (384 by 480,
as today's sheets) and the four close-ups for the opening of a level. It skips frames that exist, so it can be stopped and
started: run it detached (`setsid nohup ... &`), look in no more often than every 5 minutes, and use both cores as the
README advises (one bake on two threads, or two coats side by side on one thread each). Start with your first coat alone
and look at its first five cells before letting the rest run: if they are wrong (black, empty, no hat, cut off), stop and
find out why before spending an hour of renders.
Do your coats in the order your row gives them. The lead may still change a wool colour while you work: just before you
start EACH coat, `git -C /home/claude/studio fetch origin studio` and take the wool table from it (`git -C
/home/claude/studio show FETCH_HEAD:burrow/critters/kit/WOOLS.md > /home/claude/work/out/cuter2/kit/WOOLS.md`), and say in
your note which colours you rendered each coat with. On two free cores a coat takes about half an hour (34 cells of about
30 s and four close-ups of about 200 s): if yours is much slower, say so and carry on.
Then `pack2.py` for each coat: `lem_N.webp` (2048 by 1600: 8 cells across, 5 rows; cells 0 to 30 as today, 31 `joy`, 32
`wave_1`, 33 `front_blink`) and `hero_N.webp` (2560 by 800: `front`, `front_blink`, `wave`, `wave_1`); the chat that has
coat asnow also makes the job-bar pictures `jobs.webp` as the README says.
Check, with a helper that did not run the bake, on the contact sheets `sheet_check.py` makes and on the sheets themselves:
every one of the 34 cells is there and none is black, empty or cut off by the cell's edge; hat and scarf are in every
cell, in that coat's wool colours (`kit/WOOLS.md`); the feet stand where they stand in today's sheet for the same cell
(`burrow/game/assets/lem.webp` for coat 1 and `lem_N.webp` for the others: compare the lowest opaque row of each cell
0 to 30, within 3 pixels, except the cells that are in the air: say which you left out and why); the fur is no noisier
than today's; the close-ups hold up at full size (eyes, mouth, stitches, no seam).
Hand back on your branch: `burrow/critters/sheets/lem_N.webp` and `hero_N.webp` for your coats (and `jobs.webp` if asnow
is yours), the contact sheets as JPEG in `burrow/critters/check/`, and `times.txt`. Do NOT put anything into
`burrow/game/assets/`: the lead installs the sheets after looking at them. The rendered PNG frames are not pushed.
In the handoff note, per coat: cells and close-ups rendered, seconds per cell and per close-up, the feet comparison's
worst cell, and every cell that looks wrong with what you did about it.

## Step 2e (Sonnet, high): the checker's cures installed on Levels 8 and 9. Folder `/home/claude/work/out/levels6/C/`
Levels: `two-ways-down` (Level 8) and `long-way-round` (Level 9). You may edit only those two level folders
(`blueprint.json` and what `tools/blueprint.py` builds from it; `demo.js` only if a proof below shows it must change, and
then say why). Not the rules, the page, the tests or the tools.
An independent checker went through both levels this morning. Its report: `/home/claude/work/out/check4/REPORT.md`; its
notes, scripts and logs: `/home/claude/work/out/check4/` (PROGRESS.md; `fine.mjs`, `trace.mjs`, `c224c.mjs`, `wall9.mjs`,
`wall9b.mjs`, `door9.mjs`, `door9b.mjs`, `second8.mjs`, `two8.txt`, `line8b.mjs`, `line8c.mjs`, `cure9.mjs`, `lib.mjs`);
its trial copies with the cures in: `/home/claude/work/out/check4/cured/`. How these levels are built and measured: the
designers' folders `/home/claude/work/out/levels6/B2/` (Level 9: `gen9.py`, `ae.mjs` for points a to e, PROGRESS.md) and
`/home/claude/work/out/levels6/A2/` (Level 8: REPORT.md, `my/`). What FAIR means: "## Step 2" (the paragraph that begins
"The judge is") and "## Step 2b" (points a to e) above.
Install exactly four cures, as shape edits in `blueprint.json` (the lasting source), rebuilt with `tools/blueprint.py`,
and nothing else:
- 8.2, Level 8: the ice under the first cave's floor is brought flush up to the floor over x 150 to 334, so that a Dig
  over it is refused and kept everywhere (never spent on 2 to 4 units of snow).
- 9.1, Level 9: an ice toe at x 270 to 276, y 352 to 366, so that a bridge whose last piece stops a unit short still joins
  the far bank.
- 9.2, Level 9: the underside of the ice in the tunnel wall on the far bank raised from y 339 to y 330, so that a stair
  built against that wall cannot bring the band in above the snow a Tunnel needs.
- 9.3, Level 9: the roof of the door room lowered to y 576 over x 96 to 170, so that a stair built leftwards there cannot
  end flush at the wall above the door.
Your built masks should match the checker's cured copies cell for cell: compare, and explain any difference.
Then prove, on the installed levels (copies of the files as they were go to `C/before/` first):
1. `node tests/sim.mjs two-ways-down` and `long-way-round`: ten home, 83.909 s and 79.829 s as before (or say why not).
2. The checker's own scripts, run by you from its folder against the installed levels: 9.1 `fine.mjs` (every first Build
   from x 163 to 238.9 gives ten); 9.2 `wall9b.mjs`; 9.3 `door9.mjs` and `door9b.mjs`; 8.2 `second8.mjs` (0 spent, all
   refused and kept over x 150 to 328); 8.1 still closed (`line8b.mjs`, `line8c.mjs`: 0).
3. `node tests/sweep.mjs --level <name> --all --spare --json <file>` for both, before and after: rows by outcome; no new
   lost or stuck row; every lost or stuck row has a spare.
4. Level 9's points a to e again with the designer's `ae.mjs` (first death with no taps at least 3.5 s; a Guard on the
   first, second, third lemming coming back gives ten, nine, eight): unchanged.
5. Fuzz, 1000 games each on seeds 13, 59, 17 and 71, both levels: 0 failed (Level 9, seed 17, game 1700358 is a known
   fault of the check itself: stair cells charged to a second lemming; it does not count; any other failure does).
6. `<name>_masks.png` for both: before and after side by side, with the changed cells marked.
Machine: two cores shared with a renderer and a page builder: at most two long runs at a time, detached, looked at no
more often than every 5 minutes. Keep PROGRESS.md current; write DONE at the end. Near 200,000 tokens, stop and report.
Report: per cure, what you changed in the blueprint (the numbers), the proof's numbers, anything that did not come out as
the checker said, and what you did not run.

## Step 1c (queue job R9, "Rules: a stair begun at the brink"). Folder `/home/claude/work/out/rules9/`
The same files, limits and way of working as "## Step 1b" above (read it, and "## Step 1"): you may edit
`engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` and nothing else. Job R8 (Step 1b) is on `studio` when
you start: you build on its rules. Branch `work/critter-escape-rules-9`; handoff note `handoff/critter-escape-rules-9.md`;
your scripts in `burrow/rules9/`. Setup: `bash toolkit/setup.sh --no-blender --no-assets`.
The fault, found by the independent check of 31 Dec (`/home/claude/work/out/check4/REPORT.md`, "Shared small fault"; its
script `fine.mjs` beside it walks a first Build along the bank a tenth of a unit at a time): a Build given to a lemming
in the last 2 units before a drop into water (Level 7 `hold-the-line`: x 356.2 and up; Level 9 `long-way-round`: x 239
and up) lays its first piece ahead of the builder's feet and leaves a gap of 1 to 3 units between the bank and the
stair's foot. Those who follow fall through the gap and drown: 1 home, though the bridge looks whole. A player who taps
Build at the last moment is doing a sensible thing a moment late and must not be punished by a bridge with a hole in it.
What should happen: a stair's foot always joins the ground its builder stands on. Where the near end of the first piece
would hang over nothing, the piece starts under the builder's feet (or reaches back to the edge of the ground), so that
whoever follows can step on to it. If no piece can be laid at all, the Build is refused and kept, as R1 says today.
Change nothing else about building: a Build begun with ground under its whole first piece must lay exactly the pieces it
lays today. Prove that: for every level's own `demo.js` the stair cells laid are the same before and after, cell for
cell, and the ten sims give the same homes and times (run them before you change anything; the list is in Step 1b).
Then: checks in `tests/rules_fair.mjs` that fail on the rules as they are and pass after; the checker's `fine.mjs` on
Levels 7 and 9: every first Build from the start of the good window right up to the brink gives ten home (say the old
and the new last good x); `node tests/sweep.mjs --level <name> --all --spare` before and after for the levels that have
Build (`level1`, `up-and-over`, `hold-the-line`, `long-way-round`, `home-before-dark`): rows by outcome, no new lost or
stuck row; fuzz, 1000 games each, every level, on seeds 29 and 83: 0 failed, every failure replayed and judged.
An Opus helper in your chat that did not write the change checks it with a probe of its own: 2,000 Builds given at random
places within 6 units of every edge over water or a drop on Levels 5, 7, 9 and 10: no gap at any stair's foot, nobody lost
through one, and no stair that starts inside the ground.
Hand back as in Step 1b: the three files in `burrow/game/` on your branch; in the note what the change does (function
names), the checks added and how many fail before, every number above, the sentence you propose for TAPS (R2 is where
building is described), what you did not run.

## Step 1d (queue job R8b, "Rules: four small things in one pass"). Folder `/home/claude/work/out/rules8/`
This one job does everything in "## Step 1b" (three things: the Tunnel on a stair; the Tunnel spent for nothing that a
designer met; the fuzz check's bookkeeping) AND the one thing in "## Step 1c" (a stair begun at the brink of water must
join the ground its builder stands on). Read both sections in full, with "## Step 1" for how a rules pass is done here:
they are your brief, word for word, except for what follows. (A chat that took Step 1b alone at 10:03 on 31 Dec pushed
nothing after its first note; if its branch `work/critter-escape-rules-8` has work on it when you start, read it and build
on what is sound; if it holds only a handoff note, ignore it.)
- One branch: `work/critter-escape-rules-8b`; one handoff note: `handoff/critter-escape-rules-8b.md`; your scripts in
  `burrow/rules8b/`. Setup: `bash toolkit/setup.sh --no-blender --no-assets`.
- The same three files only: `engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs`.
- Make the four changes as four separate commits on your branch, each with its own checks that fail before and pass
  after, so that the lead can take three and leave one if one of them proves unsound.
- One set of proofs at the end, on the rules with all four in: `node tests/rules_fair.mjs` (480 pass today, plus yours);
  the ten sims before and after (same homes and times, or say which changed and why); for every level's own `demo.js` the
  stair cells laid are the same before and after, cell for cell; `node tests/sweep.mjs --level <name> --all --spare`
  before and after for `level1`, `up-and-over`, `hold-the-line`, `long-way-round` and `home-before-dark`: rows by
  outcome, no new lost or stuck row; the checker's `fine.mjs` (in `/home/claude/work/out/check4/`) on Levels 7 and 9:
  every first Build from the start of the good window right up to the brink gives ten home; the stair table of Step 1b
  (`/home/claude/work/out/check3/tunstair2.mjs`): none spent on a sliver, none refused where a wall is within reach;
  fuzz, 1000 games each, every level, on seeds 23 and 67, and `level1` also on 311 and 733: 0 failed, every failure
  replayed and judged.
- Levels on the branch you clone are as they stand today (7, 8 and 9 final; `home-before-dark` is still being reshaped by
  another chat: never touch a level; if Level 10 fails a sim before you change anything, note it and go on).
- One Opus helper that did not write the changes checks all four with probes of its own, as Steps 1b and 1c say.
- Push your branch after each of the four commits and keep the handoff note current from the first hour: a chat that
  pushes nothing for two hours is taken for lost and its job is given to another.
Hand back as Step 1b says, per change.

## Step 5w: the Safari-engine pass (helper in the lead chat, Sonnet; added 31 Dec, 13:35)

WHY. Every browser test so far ran in Chrome. James plays on an iPhone, whose browser engine is WebKit. Playwright's
WebKit 26.6 (the Linux port of the Safari engine) is now on this machine and starts. It is not iOS Safari: it says
nothing about the phone's memory, the silent switch, real sound from the speaker, or the feel of touch. It does run the
same JavaScript, canvas, CSS and Web Audio code as Safari, so a page that breaks in it very likely breaks on the phone.

YOUR JOB. Write one reusable test, run it on today's pack, and report what differs from Chrome. Change NOTHING in the
page or the game (`index.html`, `engine/`, `levels/`, `assets/`, the other tests): if a check fails because of the page,
report it exactly (what, which line of which file, a cure in one line) and go on.

WHAT YOU HAVE
- The game: `/home/claude/work/critter/` (spec `TAPS.md` version 2.6; read the parts you need, not all of it).
- Today's pack: `/home/claude/work/out/preview_ten_h/` (`index.html`, `assets/`, `levels/`; all nine real coats; Levels 1
  to 9 final, Level 10 still the old one; packed 31 Dec 13:35). Do not repack.
- The Chrome test to follow: `tests/check_packed.mjs` (62 checks; with `?qa=1` time is moved by `window.__qaStep(s)`,
  a level plays its own solution with `window.__showMe()`, the state is `window.__demo`). The page builder's other
  proofs, for how to reach things: `/home/claude/work/out/p25/e/live.mjs` (real audio after a real tap, no `?qa=1`),
  `/home/claude/work/out/p25/e/proofs.mjs` (sound), `/home/claude/work/out/p25/f/cuter_proofs.mjs` and
  `/home/claude/work/out/p25/g/cuter_proofs.mjs` (close-up opening `G.intro`, jump for joy, end card row),
  `/home/claude/work/out/p25/d/` (loading, `G.loading`).
- The browser: Python `playwright` 1.63.0 with `PLAYWRIGHT_BROWSERS_PATH=/home/claude/work/out/webkit/browsers`
  (`pw.webkit.launch()`; a working example: `/home/claude/work/out/webkit/try.py`). Use the device profile
  `pw.devices['iPhone 15']` (or the nearest it has) for the context: 390-wide screen, touch, the phone's scale.
- Chrome for the side-by-side pictures: `/usr/bin/google-chrome` through puppeteer-core
  (`createRequire('/home/claude/work/x.js')('puppeteer-core')`), or Playwright's own Chromium at `/opt/pw-browsers`.

WHAT TO WRITE: `/home/claude/work/critter/tests/webkit_pass.py`
- Use: `python3 tests/webkit_pass.py <packed folder> [--out DIR]`. It serves the folder itself over http on 127.0.0.1 at
  a free port (WebKit will not fetch from `file:`), stops the server at the end, prints `ok    …` / `FAIL  …` lines like
  `check_packed.mjs`, a last line `N ok, M failed`, and exits 1 on any FAIL. The browser path comes from
  `PLAYWRIGHT_BROWSERS_PATH` if set, else the path above. No other fixed paths, so a new machine can run it.
- Part A, with `?qa=1`: (1) the page loads, Level 1's start card stands over its picture (`G.loading.level` reaches
  `'here'`), no console error and no page error except the blocked web font; (2) every one of the ten levels plays its own
  solution to its end card with the count `check_packed.mjs` expects; (3) the opening on Play: `G.intro` goes `'close'`,
  `'out'`, `null`; (4) on a passed level the end card has its row of those who got home and the jump for joy was drawn;
  (5) the next level's pictures are fetched behind the game; (6) switching levels quickly leaves nothing behind (as
  `check_packed` does it).
- Part B, without `?qa=1`, in real time: a real touch on Play (`page.touchscreen.tap` at the button's middle); within a
  second an audio context exists and is `running` (reach it the way `live.mjs` does); no error; then 20 s of real play at
  1x: count animation frames with `requestAnimationFrame` in the page, report frames a second and the longest gap between
  two frames; press the sound button once and check it turns sound off and on.
- Part C, what the page relies on: for each of these print whether this WebKit has it and whether the page has a
  fall-back in its code when it is missing: `navigator.audioSession`, `AudioContext` / `webkitAudioContext`, WebP
  pictures with alpha (do the sheets draw: read a pixel), `canvas.toBlob`, `visualViewport`, pointer events, and anything
  else you find the page calling that Safari has been late with. A missing thing WITH a fall-back is `ok`.
- Part D, pictures at the phone's size in both browsers (same moments, time moved with `__qaStep`): Level 1's start card;
  the close-up (0.3 s after Play); Level 1 in play at 6 s; Level 7 in play at 10 s; a passed level's end card. Save each
  pair and one reduced side-by-side sheet `webkit_vs_chrome.jpg` (WebKit left, Chrome right, labelled, no wider than
  2400 px) for the lead to look at. In your report list every difference you can see or measure: fonts, softening,
  colours, positions, anything cut off.

WHERE TO WORK: `/home/claude/work/out/webkit/run1/` (`PROGRESS.md` kept current, `DONE` at the end, `report.md`,
the log of the run, the pictures). Nothing else is running on this machine.

REPORT (short): the count; every FAIL with its cause and whether it is the page's fault, the test's, or the Linux port's
(say how you know); the frames a second; the list from part C; the differences from part D; what this pass does not
tell us about the real phone. If a check cannot be made to work in WebKit after two honest tries, leave it out, say so.
Budget: aim under 200,000 tokens; stop and report where you are at 300,000.

## Step 5s: the sound of a level in play, measured (helper in the lead chat, Sonnet; added 31 Dec, 13:37)

WHY. Nobody has heard the game's sound: no chat can listen. Each single sound was measured when the sound board was made
(`/home/claude/work/out/sound/measure.md`: peak, loudness, spectrum, through the module's whole master chain). What has
never been measured is the MIX in play: the tune and the wind with several effects on top, through the compressor and the
ceiling. Your job is to render what a player hears in a level's first half minute, measure it, and draw it, so that the
lead can judge it by eye. You change nothing in the game.

WHAT YOU HAVE
- The game's module: `/home/claude/work/critter/engine/sound.js` (`Sound.unlock(offlineContext)` builds the same graph on
  an `OfflineAudioContext`; style 3 "Musical", tune 'B' "Kalimba walk" are what the game uses; read how the page calls
  it in `engine/view.js`: search for `Sound.`, and TAPS.md's lines SN1 to SN7 for the rules: layers `calm`, `busy`,
  `end`; the thinning of SN3).
- The board's own tools, to copy from: `/home/claude/work/out/sound/render.mjs` (offline renders in headless Chrome),
  `report.py`, `analyse.py`.
- What sounds when: with `?qa=1` the page lists every sound it would make in `G.sounds` (event, id, n, time) and the
  tune's state in `G.music`. `/home/claude/work/out/p25/f/first30.mjs` shows how to collect them for a level's own
  solution (`__showMe`, `__qaStep`); its result for Level 1 is `first30.txt` beside it.
- The pack: `/home/claude/work/out/preview_ten_h/`. Chrome: `/usr/bin/google-chrome` with puppeteer-core through
  `createRequire('/home/claude/work/x.js')('puppeteer-core')`. ffmpeg 6.1 is installed.

WHAT TO DO, in `/home/claude/work/out/soundmix/` (`PROGRESS.md`, `DONE`, `report.md`)
1. For three levels' own solutions (Level 1 `dig-down`, Level 5 `level1`, Level 7 `hold-the-line`) collect the first 40 s
   of sounds and tune layers from the page under `?qa=1`, exactly as the page would play them (after its own thinning).
2. Render each offline at 44.1 kHz, stereo if the module pans: the wind and the tune started as the page starts them, the
   layer changes at their times, every effect at its time with its id, n and pan, through the whole master chain at the
   page's own volume. Use `OfflineAudioContext.suspend(t)` and `resume()` to fire the calls at their times (the module
   schedules from `ctx.currentTime`), or what `render.mjs` already does. Also render the same 40 s three more ways for
   Level 1: tune and wind only; effects only; and the whole mix with the game paused from 10 s to 15 s (the tune and wind
   fade out and back, SN5). Save each as a WAV.
3. Measure each WAV with ffmpeg and your own code: integrated loudness and loudness range (`loudnorm=print_format=json`
   or `ebur128`), true peak, the peak of every second, RMS of every second, the count of samples at or over 0.69, DC
   offset; and from the three stems the level of the tune against the effects (dB apart, second by second).
4. Find trouble and say where (seconds): any second louder than -10 LUFS short-term or quieter than -40 while the game
   plays; the compressor pulling the tune down when effects sound (pumping: the tune stem's level in the mix falling by
   more than 3 dB within 0.3 s); effects that cannot be told from the tune because they sit at the same pitch and the same
   level at the same time; a high hiss (energy over 4 kHz above 10 % for a second or more); clicks (a jump between two
   samples over 0.3); silence where the page lists a sound.
5. Draw it: for each of the three levels one picture, 1600 px wide: the spectrogram (0 to 6 kHz, log or mel), under it
   the loudness of every 0.4 s, and marks along the top for each effect by name and each layer change. Then one sheet of
   the three, no wider than 2000 px: `/home/claude/work/out/soundmix/mix_sheet.jpg`.

REPORT (short): a table of the numbers per level; every trouble found, with its second and your reading of the cause in
the module or in the page's calls (file and line), and a cure in one line (do not make it); what a render like this
cannot tell (whether it is pleasant; a phone's small speaker cuts everything under about 300 Hz: say how much of the
tune's and the effects' energy lies under 300 Hz). Budget: aim under 120,000 tokens; stop and report at 200,000.

## Step 5c: the checks for 2.6 meet a page that has 2.6 (helper in the lead chat, Sonnet, high; added 31 Dec, 14:08)

WHY. The browser tests were brought to TAPS 2.6 by another chat against a page that did not yet have 2.6 (loading by
level, sound, the cuter critters). Its 49 new scenarios (tag `v26`) and the `--with26` forms of the older checks have
never run against the real thing. The page now has all of 2.6. Your job: run them against it, mend the faults of the
TESTS, and list, exactly, every fault of the PAGE and every place the spec does not settle. You change tests only.

WHAT YOU HAVE
- The game: `/home/claude/work/critter/` (page `index.html`, `engine/`, ten levels, all nine coats). The spec is
  `TAPS.md`, now version 2.7: its last section, "Settled on 31 Dec, after the tests for 2.6 were written (2.7)", answers
  the questions the tests' authors left open. READ THAT SECTION FIRST, then the rules a failing check names.
- The tests: `tests/` (`scenarios.mjs`, `lib/v26_loading_sound.mjs`, `lib/v26_cuter.mjs`, `lib/messy_*.mjs`,
  `messy_taps.mjs`, `phone_qa.mjs`, `check_packed.mjs`), `tests/README.md`, and `tests/FULL_RUN.md` (how each is run, the
  traps already met, how to tell a test's fault from the page's: its section 6 is your rule).
- The authors' note: `/home/claude/studio/handoff/critter-escape-tests.md` (607 lines). Read its parts "Not checked",
  "What the first run on a 2.6 page should know", "Questions for 2.6" and appendix B (what each 2.6 check leans on that
  TAPS does not promise): the first places to look when a check cannot read the page.
- Pack your own copy and test that: `cd /home/claude/work && node critter/tools/pack.mjs out/t26/pack`. Pack again
  only if a file of the page changes (it should not while you work). Chrome is `/usr/bin/google-chrome`.

KNOWN BEFORE YOU START
- ONE fault of the rules is known and is being mended elsewhere: the longer wave at the door goes to the seventh to
  arrive, not to the one that makes the pass mark (TAPS 2.7, "E1, E2"). The check `E1 each is in it for about 1.2 s ...`
  fails for it, and E2 may fail the same way. Leave those two red, say so in one line, touch neither the rules nor them.
- Today's small changes the tests' authors never saw: the close-up is drawn down to row 684 of its 800 only; the blink
  and the second wave picture of the close-up are composites; two cells of the coat table changed (every coat now opens
  a level once); the sound trims changed (no test should know them).

WHAT TO DO, in `/home/claude/work/out/t26/` (`PROGRESS.md` kept current, `DONE`, `report.md`, the logs)
1. `node tests/scenarios.mjs --build <pack> --size 390x844 --home --with26 --only v26` first (the 49 new ones; minutes).
   Judge every FAIL from its trace as FULL_RUN.md section 6 says. Mend what is the test's own fault, run that tag again.
2. Then the whole of `node tests/scenarios.mjs --build <pack> --size 390x844 --home --with26` (about half an hour:
   start it detached and look no more often than every five minutes), and judge the same way.
3. Then `node tests/check_packed.mjs <pack>` and with `--http`; `node tests/phone_qa.mjs fix 390 --build <pack>
   --with26 --http` (every level won by real touches, about 13 minutes); and random play, 3 games a level:
   `node tests/messy_taps.mjs --build <pack> --size 390x844 --home --with26 --games 3 --seed 26001 --out <folder>`.
4. If time is left inside the budget: the new scenarios once at 360x640 without `--home` (`--only v26`).
Run one browser test at a time; nothing else is running on this machine.

RULES
- A check that reads more into TAPS than TAPS says, or reads the page at the wrong instant, is the test's fault: mend it,
  and write down which check, what was wrong, what you changed. Do not bend a check to make it pass: if the page does not
  do what TAPS says, leave the check red and report the rule's sentence, what the page did, and the exact steps.
- Where TAPS (2.7 included) does not settle a thing: do not guess; report it as a question with what the page does today.
- Never change the page, the engine, the levels or TAPS. Tests only (`tests/` and nothing else).
- Keep a list of every file you change. Do not use git; the lead joins your work.

REPORT (short, plain): for each of the runs: checks passed and failed before your mends and after; every mend (check,
cause, change) in a table; every PAGE fault still red, with rule, evidence, steps; every question for the lead; what you
did not run. Budget: aim under 250,000 tokens; at 300,000 stop, write where you are, and report.

## Step 5d: the scenarios at the small phone size, before the full test (helper in the lead chat, Sonnet, high; added 31 Dec, 16:37)

WHY. The scenario suite has run in full on the finished page only at 390x844 with the "All games" button. The small
size, 360x640 without that button, is where a one-line bar or a card stops fitting, and the page has gained a sound
button on the start card and on the pause bar since that size was last run. The full test (four separate chats, list B
of `tests/FULL_RUN.md`) will run it; your job is to run it first, so that they meet a page and tests already in order.

YOU CHANGE TESTS ONLY, by the same rules as Step 5c above: read Step 5c's paragraphs "RULES" and "KNOWN BEFORE YOU
START" in this file (they are your rules too), `tests/FULL_RUN.md` (section 6 and "Traps already met"), and the last
section of `TAPS.md` (2.7, extended today: `land` and `glide` from 30 units, the close-up's size, `next` never empty,
the "Loading..." button not disabled). The earlier helper's report, for what was already mended and why:
`/home/claude/work/out/t26/report.md`.

WHAT TO DO, in `/home/claude/work/out/t360/` (`PROGRESS.md` kept current, `DONE`, `report.md`, logs)
1. Pack your own copy: `cd /home/claude/work && node critter/tools/pack.mjs out/t360/pack` (the page and all ten
   levels as they are now; Level 10 is new today).
2. `cd critter && node tests/scenarios.mjs --build /home/claude/work/out/t360/pack --size 360x640 --with26 --json
   /home/claude/work/out/t360/sc360.json > /home/claude/work/out/t360/sc360.out 2>&1`, started detached (`setsid nohup
   ... &`); it takes 35 to 45 minutes: look no more often than every five minutes.
3. Judge every FAIL from its trace. The test's own fault: mend it and run that tag again alone. The page's fault: leave
   it red and report the rule's sentence, what the page did, the steps, and a picture if the fault is one of layout
   (save a screenshot at 360x640 of the moment). A thing TAPS does not settle: a question, with what the page does.
4. If the budget allows, also the clips: `node tests/lib/messy_clips.mjs --build <pack> --out
   /home/claude/work/out/t360/clips` (three minutes), and LOOK at every sheet it makes: say what looks wrong at this
   size (something cut off, overlapping, unreadable, a button under another).
Known red, not yours: the wave at the door (E1, E2). One browser run at a time. If another job starts heavy work on
this machine while you run (you will see load), real-time checks may wobble: rerun those alone before believing them.

REPORT (short): checks passed and failed, before and after your mends; each mend (check, cause, change); each page
fault with rule, evidence, steps and picture path; questions; what you did not run. Budget: aim under 150,000 tokens;
stop and report at 200,000.

## Step 2f: the last rules pass of this build, and the ten levels proved on the final rules (helper in the lead chat, Sonnet, high; an Opus helper checks after). Folder `/home/claude/work/out/rules2f/`

WHEN. Started 31 Dec, 17:05. The lead has joined THREE finished changes of job R8b into `/home/claude/work/critter/`
(`engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs`; the files as they were before are in
`/home/claude/work/out/rules_before_r8b/`): (1) the fuzz check charges a cut to the lemming whose cut it was; (2) a
stair, or a thin floor, is a floor to a tunneller (`floored()`); (3) a stair begun at the brink joins the ground its
builder stands on (`reachBack()`, `roomAtFoot()`, `nextPiece()`, and the piece laid in `build`). With them
`rules_fair` gives 554 passed and the ten solutions ten home at unchanged times. That chat is still building two
more small things (the Tunnel at the wall a stair leads to; a job that ends having taken nothing is given back):
they are NOT in your files and not your business. You work on the files as they stand. Nobody else changes them here.
Read "## Step 1" in this file for how a rules pass is done here (a check that fails before and passes after, in
`tests/rules_fair.mjs`; the smallest change that does it; nothing that alters what a level's own solution does).

TWO CHANGES, A and B, each made and proved on its own before the next (keep a copy of `rules.js` after each: `after_A.js`, `after_B.js`):
A. THE WAVE AT THE DOOR (TAPS 2.7, "E1, E2"). One lemming stays 0.85 s longer at the door: it must be the one whose
   arrival makes the pass mark (the eighth to reach the door on a level that needs eight). Today it is the one before
   (`engine/rules.js`, about line 731: `b.state = 'exit'` is set first and the lemmings in `exit` are then counted,
   itself included, against `need - 1`). Checks: on two levels' own solutions the `wave` of 0.85 is on the eighth to
   enter `exit` and on no other; on a play where only seven reach the door, on nobody.
B. ICE UNDER A STAIR STAYS ICE (TAPS R1: "Stair pieces in the bite do not change this: if ice or stone would stop the
   whole bite, it is refused"). Today `addStep()` marks every cell of a piece as wood, also ice and stone cells that
   the piece overlaps (the first piece of every stair overlaps the top rows of the floor it starts from), and `bite()`,
   `carve()` and the look at line 414 take a hard cell with wood on it as not hard. So a Dig tapped on a lemming on a
   stair's foot is TAKEN, cuts the stair, and the band walks into the water: on Level 10 668 such taps lost somebody.
   The grid already knows which wood was laid on open air (`stair`). Mend it so that ice and stone are never made
   diggable and never removed, whatever lies on them, and such a Dig, Tunnel or Slant is refused and not spent with
   R1's line; wood laid on open air is still cut away by a job that is rightly taken (R2). The reproductions are the
   Level 10 checker's: `/home/claude/work/out/levels6/L10/check2/stairdig.mjs`, `sd2.mjs`, `why.mjs` (read
   `check2/REPORT.md`, "New fault: a Dig on the stair can drown the band", and `lib.mjs` for the harness). Checks: a
   Dig on the first piece of a stair begun on ice is refused, nothing spent, the stair whole; the same on stone; a Dig
   on a stair begun on snow still digs as before; `stairdig.mjs` for Build places 208 to 216 and 226 to 237 on Level
   10: no tap loses anybody. Then the same kind of search on Levels 7 and 9 (their stairs also start from ice over
   water): point the scripts at them (`check2/lib.mjs` reads the level folder; `reg/lib.mjs` takes `LEVEL_DIR`).
C. NOT IN THIS PASS: two tunnels side by side (two lemmings tunnelling a few units apart can leave a wall one cell
   thick with both Tunnels spent, where ice lies at the far foot: `L10/manager/tt_trace.mjs`, and the note
   `/home/claude/studio/handoff/critter-escape-level-10.md`, "For the lead", point 4). Another chat is still changing
   how a Tunnel meets a stair, and the two would collide in `tunnel()`. Do NOT touch `tunnel()` or its look-ahead. Only
   write, in your report, the two sentences for TAPS's "open" list.

THE PROOFS, on the rules with everything in (R8b's three that the lead has joined, A and B). Before-figures come from a copy of the rules
as you found them (`before.js`), so every table has before and after:
1. `node tests/rules_fair.mjs`: all pass (480 before R8b; more with R8b's and yours).
2. The ten levels' own solutions (`node tests/sim.mjs <name>` for dig-down, stand-guard, soft-landing, turn-back,
   level1, up-and-over, hold-the-line, two-ways-down, long-way-round, home-before-dark): ten home each. Times before
   and after: only the wave may move a time, by 0.85 s at most; say which levels and why. The stair cells each
   solution lays: the same cells before and after (B may change which cells are MARKED wood under a stair; say so
   plainly if it does, and show that what a lemming can stand on, and what the page is told to draw, is unchanged:
   the page draws stairs from the rules' events and grids, see `engine/view.js`, search `wood` and `stair`).
3. `node tests/sweep.mjs --level <name> --all --spare` for all ten levels, before and after: rows by outcome, side by
   side; no new lost or stuck row; name every row that changed and why (B should turn lost rows on Levels 7, 9 and 10
   into refused ones). Run sweeps one at a time; if a browser test is running on this machine (another helper's; you
   will see `node tests/scenarios.mjs` in `pgrep -af node`), wait until it has finished before starting sweeps.
4. `node tests/fuzz_rules.mjs`: 1000 games each level on seeds 23 and 67: 0 failed; every failure replayed and judged.
5. `node tests/solve.mjs <name>` for each level, so that `tests/reports/<name>.json` is from the final rules and levels.
6. The browser, last (needs the machine quiet): `cd /home/claude/work && node critter/tools/pack.mjs out/rules2f/pack`,
   then in `critter`: `node tests/scenarios.mjs --build /home/claude/work/out/rules2f/pack --size 390x844 --home
   --with26 --only E1,E2,R1,R2,R3` : all green (E1 and E2 were red only for the wave), and
   `node tests/check_packed.mjs /home/claude/work/out/rules2f/pack`: 62 ok.

YOU MAY CHANGE: `engine/rules.js`, `tests/rules_fair.mjs`, and `tests/fuzz_rules.mjs` only if a check of its own is
wrong (say why). Nothing else: no level, no page, no other test. If a level's own solution stops working, stop and
report: do not touch the level.

REPORT (short): for A and B: what you changed (lines), the checks that failed before and pass after; the six proofs
as tables; every sweep row that changed; the sentences TAPS needs (changed rules, and the two sentences on C for the "open" list);
what you did not run. Keep `PROGRESS.md` current after every step (this server has restarted several times today: a
resumed helper must be able to see where it was), and `DONE` at the end. Budget: aim under 250,000 tokens; at 300,000
stop, write where you are, and report.

## Step 6c: independent check of the five rules changes of 31 Dec (helper in the lead chat, Opus, medium). Folder `/home/claude/work/out/check5/`

YOU BUILT NONE OF THIS. Five small changes were made today to the game's rules (`/home/claude/work/critter/engine/rules.js`,
one file, no browser in it). Your job is to try to break them with probes of your own, and to say of each: PASS, PASS
with advice, or MISS with a reproduction. You change nothing in the game: your scripts and notes live in your folder.

THE FIVE, and where each is described by its builder:
1. The fuzz check's bookkeeping (a test-only change in `tests/fuzz_rules.mjs`: a cut is charged to the lemming whose cut
   it was).
2. A stair, or a thin floor, is a floor to a tunneller (`floored()`; TAPS R3 and R2). Builder's brief and notes:
   `/home/claude/work/out/rules8b_branch/BRIEF-A-tunnel.md`, `wip/A_PROGRESS.md`.
3. A stair begun at the brink joins the ground its builder stands on (`reachBack()`, `roomAtFoot()`, `nextPiece()`,
   the piece laid in `build`; TAPS R2). `BRIEF-B-brink.md`, `wip/B_PROGRESS.md`, `brink.mjs`.
4. A: the wave at the door. One lemming stays 0.85 s longer at the door: the one whose arrival makes the pass mark
   (TAPS 2.7, "E1, E2", in the last section of `/home/claude/work/critter/TAPS.md`). It used to be the one before.
5. B: ice under a stair stays ice (TAPS R1: "Stair pieces in the bite do not change this: if ice or stone would stop
   the whole bite, it is refused"). A stair piece used to mark the ice it overlaps as wood, and a Dig then cut it: on
   Level 10 a Dig tapped on a stair's foot cut the bridge and the band drowned.
The rules at each stage, for your own before-and-after runs: `/home/claude/work/out/rules_before_r8b/rules.js` (before
all five), `/home/claude/work/out/rules2f/before.js` (with 1 to 3), `after_A.js` (with 4), `after_B.js` (with 5, the
rules as they now stand, unless the builder of 4 and 5 is still mending something: it is finishing its own proofs in
`/home/claude/work/out/rules2f/` while you work; read its `PROGRESS.md` once at your start and once before you write
your verdict, and diff `engine/rules.js` against `after_B.js` then). Its checks are in `tests/rules_fair.mjs`.
The harness to copy from: `/home/claude/work/out/levels6/L10/check2/lib.mjs` (fresh game, clone, play a level's own
solution with taps added), `tests/sim.mjs`, `tests/sweep.mjs`, `tests/fuzz_rules.mjs`. Levels are in
`/home/claude/work/critter/levels/<name>/` (`level.json`, `mask.bin`, `demo.js`); the ones with stairs over water or
a deadly drop are `hold-the-line` (7), `long-way-round` (9), `home-before-dark` (10); `up-and-over` (6) and `level1`
(5) also build.

WHAT TO TRY (your own ideas first; these are the least):
- Does any of the five change what a level's own solution does (ten levels, the events and the ground at the end, not
  only the count and the time)? Only the wave may move anything, and only the end time.
- 2: a tunneller on a stair, on a thin floor, at a stair's end, over a drop, beside water: does it ever walk on air,
  stop where it should go on, or go on where R3 or R4 say it must stop or fall? A Slant must be untouched.
- 3: a Build begun in the last units before water, a drop, a wall, under a low roof, on a stair, on ice, walking left:
  does the first piece always join the ground, can it now reach back INTO ground, a wall or another lemming's place,
  or be laid where there is no room for a body? Is a Build that used to be refused now taken and lost, or the other
  way round? (The brief for Level 10 counted a Build with feet at the water's edge as the one lost row: is it still?)
- 5: is any Dig, Tunnel or Slant now refused that TAPS says must be taken (snow beside a stair on ice; a stair laid
  over snow that lies on ice; a stair piece in the way of a tunnel in snow), or taken where it must be refused? After
  a taken cut through a stair, is every ice and stone cell still there, and is the wood that was on open air gone
  (R2)? On Levels 7, 9 and 10: one extra Dig, Tunnel or Slant to every walker on or near the stair, at many moments,
  with the level's own solution otherwise: does any tap lose anybody, now and before?
- 4: the eighth to reach the door waves longer and nobody else; with fewer than eight arriving, nobody; with two
  arriving in the same step; when the waver is the last one out (the level must still end, and the home count must
  still tick when the rules count it home); on "Finish here".
- Fuzz on seeds the builders did not use (101 and 211), 1000 games a level, all ten levels: every failure replayed
  and judged.
Run heavy things one at a time and detached; another helper is running sweeps on this machine (two cores): at most one
heavy run of yours at a time.

REPORT, in `/home/claude/work/out/check5/REPORT.md` and as your last message (short): the verdict for each of the five
with numbers; every reproduction as a command; what you did not try. Keep `PROGRESS.md` current (this server has
restarted several times today; a resumed helper must see where it was) and write `DONE` at the end. Budget: aim under
250,000 tokens; at 300,000 stop and report.
