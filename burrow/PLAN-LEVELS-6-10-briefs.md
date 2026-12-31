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
