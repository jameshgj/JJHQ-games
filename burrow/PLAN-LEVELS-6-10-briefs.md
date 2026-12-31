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
