# Brief: the independent check of Level 13 (Opus helper that built none of it)
Critter Escape is a phone game for a family, held upright: ten lemmings come out of a burrow and walk; the player taps a job, then a lemming.
Jobs here: Guard x1 (stands and turns others back; a double tap sends it walking after the band), Build x3 (a stair of twelve steps, 120
across and 36 up, the way the lemming faces). Eight of ten home passes. The rules are `/home/claude/work/critter/engine/rules.js` (read
`give`, `walk`, `build`, `nextPiece`, `blockedBy`, `stride`) and in words `TAPS.md` beside `engine/` (sections "Guards", "Stuck, passed,
over", R2, R3). The level is `/home/claude/work/critter/levels/step-by-step/`.
Your job is to find what is wrong with it. Work in `/home/claude/work/out/L13/check/` with scripts OF YOUR OWN that import `rules.js`; do not use
or trust the builder's scripts or notes in `/home/claude/studio/burrow/levels11-tools/13/` (you may read them AFTER items 1 and 2, to argue
with them). Change nothing outside your folder; no network, no git, no other agents. One heavy run at a time (another helper uses the second
core). Never claim a check you did not run; give a replay (level, taps with lemming, x, time) for every fault.
1. FIRST, before you read any file but this one: look at `start.jpg` in the level's folder (the picture a player sees; NOT `sketch.png`, which
   has the answer on it), and at the words in `level.json` `text.start`. You are ten years old and have played ten levels (you know that a
   guard holds a band back from a hole, and that stairs cross water and get over a wall). Write down what you would try first, second and
   third, with places, and what you expect. THEN play those tries with a script and write what really happens. Is anybody killed by surprise?
   Does a failed try tell the player why? How many tries until the idea (a second stair begun on top of the first)?
2. CAN THE IDEA BE SKIPPED? Look for any way to bring eight or more home (a) with no Build begun on a stair, (b) with no Guard. Think of the
   sly ways first (builders as walls, two builders side by side, a guard on a stair, stairs the wrong way, a stair begun at a stair's foot, the
   released guard), then search at random: at least 20,000 games with jobs given to random walkers at random times.
3. WHAT FAIR MEANS: the paragraph that begins "The judge is" in the section "## Step 2", and points a to e in "## Step 2b", of
   `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`. Judge the level by each, with numbers: seconds to the first death with no taps; a
   Guard on the first, second, third and fourth lemming at every place; what a Guard at the wrong place or moment does and how it can be
   answered (there is one Guard in this level's tray: is that fair here?); any Build a few units off a sensible place that loses somebody.
4. TEN TAPS OF YOUR OWN INVENTION a few units off the sensible places (and two slips in one game: a double tap, a tap on the neighbour, a
   Build to one walking the wrong way): what happens, is there a way back?
5. THE GROUND: read `mask.bin` (480 x 1040, one byte a cell: bit 0 solid, 1 hard, 2 water, 3 earth). Any sliver, hole or ledge where a
   lemming could be caught for good, or a stair's piece could hang up? Does the picture show every danger plainly?
6. Is it one step harder than `home-before-dark` and the levels before it in kind (a new idea, solved by a ten-year-old in a few tries), or too
   easy, or too fiddly? Say what you would change, smallest first.
Write `REPORT.md` in your folder, at most 120 lines: a verdict for each item (PASS, PASS with advice, MISS) with its numbers and replays. Final
message: under 300 words: the verdicts, every fault with its replay, and what you did not check. Budget: about 120,000 tokens.
