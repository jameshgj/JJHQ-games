# Critter Escape, levels 11 to 20: the briefs

The plan is `PLAN-LEVELS-11-20.md`. `WORKERS.md` at the root of the branch holds the rules every worker chat follows
(branch, handoff note, what never goes into this public repository). A brief here adds only what is special to its job.

## Common rules (every job here)
Keep a PROGRESS.md in your job's folder (done, in hand, next) and write DONE at the end. Long runs: `setsid nohup ... &`,
to log files, at most two at a time, looked at no more often than every 5 minutes. Never claim a check you did not run.
The "Common rules" of `PLAN-LEVELS-6-10-briefs.md` were written for helpers inside the lead's chat and do NOT apply here.

## Step M1 (queue job M1, "Mock-ups: Climb and Thump"). Folder `/home/claude/work/out/mock11/`

James owns the game. Two of his standing rules shape this job. First: anything new to look at is shown to him as cheap,
light mock-ups in several REALLY different versions, and nothing heavy is built or rendered until he has picked. Second:
real research comes first, so that what we show is grounded in reality. Levels 11 to 20 bring two jobs the game does not
have yet, Climb and Thump, and with them an eighth button in a bar made for seven. This job makes a short research note
and three pictures. NOTHING under `burrow/game/` changes, and nothing goes into the game.

The game in one breath, so the pictures fit it: a phone game, upright. A band of ten small upright lemmings in knitted
hats and scarves walks through a cutaway of snow, ice, soil and stone; the player taps a job, then a critter. Today's
jobs: Guard, Dig, Tunnel, Slant, Glide, Build. See `burrow/playtests/2026-12-31-pictures/*-in-the-page.jpg` for how it
looks in play (those are screenshots of the real page) and `burrow/game/TAPS.md` for the rules if you need one.

### The two jobs, as the lead would build them today (the pictures exist so that James can pick or change this)
- CLIMB is kept for good, like the glider. A climber that walks into a wall of snow, soil or stone too high to step climbs
  straight up it, pulls itself over the lip and walks on the same way. Under an overhang it lets go, drops and turns
  back. It cannot grip ICE (pale blue in every picture): it paws at it, slides and turns back.
- THUMP: "A thump, and it lives" (James's own choice of words for a blast job that costs nobody). Tap Thump, tap a
  critter: it walks on while a small 3, 2, 1 counts over its head, then it jumps and stamps with both feet. A round bowl
  of soft ground (snow or soil) about 36 level units wide and 20 deep gives way under it. Ice and stone stay: over ice
  the bowl is flat-bottomed. The critter lands in the bowl, shakes its head and walks on.

### 1. Research (one Sonnet helper, an hour at most, before any picture)
Web search and page reading only; send no name or handle of anyone to any site; download no picture into the repository.
Read `burrow/reference/norway-lemming.md` and `burrow/reference/site-gameplay.md` first and do not repeat them. Find out:
1. How lemmings and other small burrowing rodents really climb (snow, rock, willow scrub): what the body does, how well.
2. Foot-drumming and thumping in small mammals: which animals, what it looks like, what it is for. Is anything like it
   recorded for lemmings? If it is not, say so in plain words and name the animals it IS recorded for.
3. Snow: how a crust, a snow bridge or the roof of a tunnel under the snow gives way under a sudden load. What is one
   true line a child could be told about it?
4. How crowd-puzzle games let a player use a climber and a timed blast, for how they PLAY only: what the player has to
   time or judge. We study other games for how they play and copy nothing of how they look.
Write `burrow/reference/climb-and-thump.md`, 60 lines at most, in your own words: what the sources say, each statement
with its link beside it; one line that says what was NOT found; then "What the game would do with it", three to six
points, with one true line for each job that could go on a fact card.

### 2. The pictures
Three portrait JPEGs about 1080 wide that read on a phone, each under 900 KB. A short title at the top; the letters A, B
and C; under each version a caption of six words at most. No other words.

`burrow/mocks/54_climb.jpg`: CLIMB, three really different LOOKS of the same job.
- A "Paw over paw": upright against the wall, reaching with one paw, then the other. The sheet's `climb` pose
  (`POSES["climb"]` in the kit's `lemkin2.py`) is one frame of this; add its mirror-reach and a "pulling over the lip".
- B "Hug and hop": it hugs the wall with all four, bunches up and hops a body's length, like an inchworm; the bobble flops.
- C "Twig picks": a short twig in each paw, stuck into the snow like ice tools (the builders already lay twigs).
For each: three frames large (each critter about 300 px tall), and the same three at game size on a level picture, on a
wall of snow. At the foot, once: "cannot grip ice", a critter pawing at an ice wall and sliding back.

`burrow/mocks/55_thump.jpg`: THUMP, three really different ways it could PLAY.
- A "Count and stamp": it keeps walking while 3, 2, 1 shows over its head (a small dark rounded chip with amber digits,
  like the chips in the page's screenshots), then the jump (in the air, arms up, scarf flying) and a two-footed stamp.
- B "Stamp now": no count. It stops where it is tapped, crouches, jumps, stamps.
- C "Drum roll": it stands and drums its hind feet fast; the ground crumbles in three bites while it drums.
For each: three or four key frames large; the same at game size on a level picture, with the bowl (for C, the three
bites). Once, at the foot: the bowl over ice, flat-bottomed, the ice whole.

`burrow/mocks/56_job_bar_eight.jpg`: the job bar with an eighth job, three ways, each drawn 390 px wide and again 360 px
wide at true size, under the same strip of a level: A eight buttons in one row (they come out about 44 and 41 px wide);
B only the jobs this level gives, so the buttons grow (show a level that gives four); C two rows of four. Build them from
`burrow/game/assets/jobs.webp` (840 by 120, the seven job pictures in the bar's order) and the bar as the page
screenshots show it; cut the Thump picture from your best Thump frame, as the others were cut from theirs.

Every critter in these pictures is a REAL RENDER from the kit; never paint over a render to fake a pose. If the generator
cannot do a thing (a twig in a paw, say), say so and show the nearest honest thing. What happens to the GROUND (the bowl,
the bites) may be a composite made from the look of dug ground in the page screenshots; say in your note that it is.

### 3. How to render
Setup: `bash toolkit/setup.sh --no-assets` (the Blender module is needed; a critter render reads no texture or sky
file). The setup copies the kit from `burrow/critters/kit/` on the branch to `/home/claude/work/out/cuter2/kit/`: read
its `README.md` first, and work in a COPY of the kit in your own folder. New poses are new entries
in `POSES` (or a cycle in `CYCLES`) in `lemkin2.py`; `bake2.py` shows how the generator is called for one cell (sprite
view, 384 by 480, 32 samples, look 1.3, the coat's wool). Render every frame in coat `asnow`, and the single best frame
of each of the six versions also in coats `rusty` and `winter`, so the wools show. That is about thirty cells, a quarter
of an hour on two free cores: start with ONE cell, look at it, then let the rest run detached.
Game size: the page draws a sprite cell 55 by 68.75 level units on a level 480 units wide, feet at 0.86 of the cell's
height. The level pictures `burrow/game/levels/<name>/start.jpg` are 1075 px wide for those 480 units, so a cell is 123
by 154 px on them. Snow walls: the caves of `two-ways-down` or `home-before-dark`. An ice wall: `long-way-round`. Show
each game-size strip at the picture's own scale and once more enlarged twice.

### 4. Check, by an Opus helper that made none of it
Every critter frame is a real render (its file is in your render folder, same pixels); no critter is cut off; it is
plainly the game's critter (hat, scarf, the rounder shape); the game-size strips are at the true scale above; the three
versions of each picture really differ; captions say what this brief says; each statement in the research note is what
its source says (open each link once) and the "not found" line is honest.

### 5. Hand back (branch and note as your row names them)
- `burrow/mocks/54_climb.jpg`, `55_thump.jpg`, `56_job_bar_eight.jpg`; `burrow/reference/climb-and-thump.md`;
  the new poses as a patch against the kit's `lemkin2.py`: `handoff/critter-escape-mockups-climb-thump-poses.diff`.
  Rendered PNG frames are not pushed.
- In the note: what each picture shows; how each frame was made (render or composite); for each of the six versions what
  it would cost to put into the game: new cells for each coat, times nine coats (a sheet has 40 cells and 34 are used:
  say whether a sixth row is needed), and one line each on the page work and the rules work; what you could not do.
- Budget: if the whole job passes about 300,000 tokens, stop, hand back what exists and say what is missing.

## Step N1 (queue job N1, "Rules: the next base"). Folder `/home/claude/work/out/rulesN1/`

Two lines of rules work ran side by side on 31 Dec and never met. Your job is ONE `rules.js` that has both, proved:
the base of the next version (2.8). The ten-level build that is being delivered is NOT changed by this job, and nothing
of yours is joined into `studio` until the lead decides.
- Line (a), on `studio` today (`burrow/game/`): the rules chat's first three commits (`467e5fa`, `b1f69a1`, `8fba87d`)
  and on top two changes by a helper, called A and B: A, the wave at the door goes to the lemming that makes the pass
  mark (`need - 1` became `need`, one line); B, ice or stone under a stair stays ice or stone (`!wood` became `!stair`
  in `carve()`, `digClips()` and `bite()`). `node tests/rules_fair.mjs`: 589 pass. `TAPS.md`, section "Rules that
  changed on 31 Dec (2.7)", says what each is for; `burrow/rules2f/report.md` and `burrow/check5/REPORT.md` hold the
  proofs and an independent check of them.
- Line (b), on the branch `work/critter-escape-rules-8b`: four more commits on top of `8fba87d` (`f17f8c4` a job that
  ends having taken nothing is given back; `6a4e0e4` on a stair a Tunnel is for the wall the stair leads to; `df124ac`
  no Tunnel from a stair into a wall with the level's side close behind it; `fc99fb9` the word of a Tunnel refused on a
  stair), proved there with 753 checks but WITHOUT A and B. Its note `handoff/critter-escape-rules-8b.md` (on `studio`
  too) lists every function touched and every proof with its script (`burrow/rules8b/` on that branch).

Setup: `bash toolkit/setup.sh --no-blender --no-assets`. Branch `work/critter-escape-rules-next`, cut from `studio`;
note `handoff/critter-escape-rules-next.md`; your scripts in `burrow/rulesN1/`. Only three game files change:
`engine/rules.js`, `tests/rules_fair.mjs`, `tests/fuzz_rules.mjs` (under `burrow/game/`). Never touch a level.

THE ORDER MATTERS (an earlier job ran out of budget doing side work first): the merge and `rules_fair` are the heart.
1. THE MERGE. Bring the four commits of line (b) on to your branch (`git fetch origin work/critter-escape-rules-8b`,
   then cherry-pick them one by one; keep them as four commits if you can). They will conflict where A and B touched
   `carve`, `digClips`, `bite` and the wave's line: resolve by hand so that BOTH hold. Then `node tests/rules_fair.mjs`
   must pass every check of `studio`'s file (589) and every check line (b) added: about 790 in all. A check of one
   line that contradicts the other line's rule is NOT bent to pass: report the two rules' sentences and what the page
   would do, and keep `studio`'s behaviour, since A and B are in the delivered build. Push after this step.
2. THE TEN LEVELS STILL PROVE. `node tests/sim.mjs <level>` for all ten: ten home each, at today's times (78.809,
   70.366, 50.292, 58.182, 87.947, 34.609, 44.753, 83.909, 79.829, 103.204 s in the game's order; the order of the
   folders is in `tools/pack.mjs`), or say which changed and why; the stair cells every level's own `demo.js` lays are
   the same, cell for cell (`burrow/rules2f/probe/cells.mjs`, `cmp.mjs`). Push.
3. SWEEPS. `node tests/sweep.mjs --level <name> --all --spare` for all ten levels, before (the rules of `studio`) and
   after: rows by outcome, every changed row listed and judged; no new lost or stuck row (`burrow/rules2f/compare.py`
   compares two sweeps; First Snow alone takes about 40 minutes: run two at a time, detached).
4. THE STAIR PROOFS of both lines, on the merged rules: line (b)'s `tunstair2.mjs` (201 full tunnels), `survey.mjs`
   (no slivers on First Snow, Level 9, Level 10) and `fine.mjs` on Levels 7 and 9 (ten home up to the brink); line (a)'s
   `burrow/rules2f/probe/stairjobs.mjs` on Levels 7, 9 and 10 (no tap by a stair cuts ice or stone: 0; taps that lose
   somebody not above today's 4375, 0 and 0) and the checker's `burrow/check5/` probes that its REPORT names.
5. FUZZ: 1000 games a level on seeds 23 and 67, `level1` also on 311 and 733. On `studio`'s rules about 230 of 20,000
   fail, nearly all "a spent job removed no ground" with two workers on one ground; with `f17f8c4` in, that kind should
   be gone. Report failures by kind; replay and judge every one that is left.
6. THE PAGE: `cd /home/claude/work && node critter/tools/pack.mjs out/rulesN1/pack`, `node critter/tests/check_packed.mjs
   out/rulesN1/pack` (62 ok), and in the browser `node tests/scenarios.mjs --build <pack> --size 390x844 --home --with26
   --only E1,E2,R1,R2,R3` (45 of 45 on `studio`'s rules). A scenario that now meets the new word "No wall ahead to
   tunnel." is a test to mend: say which, and mend it on your branch.
7. ONE OPUS HELPER that wrote none of it checks the merge with probes of its own: each conflict's resolution line by
   line; A and B still hold (the three E1 checks and the 22 of B); each of line (b)'s four changes still does what its
   note says; and at least twenty probes of its own invention around stairs near ice and water on Levels 7, 9 and 10.
8. `TAPS.md` is the lead's file: do not edit it. Write `handoff/critter-escape-rules-next-taps.md`: the sentences TAPS
   2.8 needs for line (b)'s four changes, and which lines of "Open after 2.7" each closes or leaves open.
Hand back: a table commit by commit (what, functions, checks added and how many of them fail before); every proof with
its numbers; the Opus check's verdicts; what is still open. The solver's reports go to `burrow/rulesN1/reports/`, not
over `burrow/game/tests/reports/`. Budget: past about 300,000 tokens stop starting new things and hand back what
exists; the long runs cost time, not tokens, so start them early and look in rarely.

## Step N1b (queue job N1b, "Rules: the independent check of the next base")

Job N1 joined the two lines of rules work and proved the result, and stopped at its budget before its last step: the
check by someone who built none of it. That check is this job, and YOU, the lead of this chat, do it yourself (you are
on Opus and you built nothing of it): no helper judges for you; a Sonnet helper may only run long commands you give it.
- `git fetch origin work/critter-escape-rules-next` and cut your branch `work/critter-escape-rules-next-check` from it
  (so the joined `rules.js`, its checks and the folder `burrow/rulesN1/` are in your tree). Your note:
  `handoff/critter-escape-rules-next-check.md`.
- Setup: `bash toolkit/setup.sh --no-blender --no-assets`, then copy YOUR branch's `burrow/game/` over
  `/home/claude/work/critter/` (the setup copies `studio`'s game, which has the older rules): `node tests/rules_fair.mjs`
  must then say 788 passed.
- Read `handoff/critter-escape-rules-next.md` (what was done and every proof's numbers) and then do what
  `burrow/rulesN1/BRIEF-O-check.md` asks of the helper it was written for, with Step N1's item 7 in this file as the
  measure: each conflict's resolution line by line; A and B still hold; each of line (b)'s four changes still does what
  its note says; at least twenty probes of your own invention around stairs near ice and water on Levels 7, 9 and 10.
  Count numbers again yourself where a claim rests on them; do not take a number from the note on trust.
- If you find a fault: do NOT mend `rules.js` or a test. Describe it with a replay (level, taps, times) and say which
  sentence of `TAPS.md` it breaks.
Hand back: for each claim of the N1 note a verdict (PASS, PASS with advice, MISS), your probes with their numbers, and
one line at the top: READY (the branch `work/critter-escape-rules-next` can be the base of 2.8 as it stands) or NOT
READY (why). Budget: past about 200,000 tokens stop and hand back what exists.

## Step L (queue jobs L11 to L20, "Level NN"): one new level, designed, built and proved fair

You design and build ONE new level of Critter Escape, from a short idea to a ground that is proved fair. Your row names
it. THE ORDER MATTERS (an earlier job spent its whole budget on side work before its main work began): the ground and
its proof are the heart. You make no picture: another chat renders it once the lead has passed your ground.

The game, so that your level fits it: a phone game, held upright, for a family. A band of ten small lemmings comes out
of a burrow hole and walks. The player taps a job, then a lemming: Guard (it stands and turns the others back; a double
tap sends it walking again), Dig (straight down), Tunnel (level), Slant (down at a slope), Glide (kept for good: it
floats down any drop), Build (a stair of twelve steps). Snow and soil can be dug; ice (pale blue) and stone cannot: a
job that would cut them is refused and kept. Water loses a lemming, and so does a fall of 175 units or more. Eight of
ten home passes; a level ends when the last one is home or lost. A level is 480 units wide and up to 1040 tall. The
rules are `burrow/game/engine/rules.js` and, in words, `burrow/game/TAPS.md`. They are FINAL for this job (since 1 Jan
the joined rules: `node tests/rules_fair.mjs` says 788 passed).

Setup: `bash toolkit/setup.sh --no-blender --no-assets`. Branch `work/critter-escape-level-NN`, note
`handoff/critter-escape-level-NN.md`, your scripts in `burrow/levels11-tools/NN/` (NN is your level's number).

Read first:
1. In `burrow/PLAN-LEVELS-6-10-briefs.md`: in the section "## Step 2" the paragraph that begins "The judge is" (what
   FAIR means and the ways to make a level fair), and in "## Step 2b" the points a to e (what FAIR means where there is
   a deadly drop or water). They are the standard for your level. James, who owns the game, does not like levels where
   not all the animals can be rescued, and a job given at a sensible place must work.
2. Two finished levels as worked examples: `burrow/game/levels/long-way-round/` and `home-before-dark/` (their
   `blueprint.json`, `demo.js`, `mask.png`, `sketch.png`), and how the second was proved: `handoff/critter-escape-level-10.md`
   and `burrow/levels6-tools/` (`L10/` holds that chat's scripts for points a to e; `gen.py`, `sweep.sh`, `falls.py`
   and `try.mjs` are general).
3. The table of all twenty levels below, so that yours repeats none of them.

What a good level is here:
- ONE IDEA that the player has to find. Who has it wins at the first or second try; who has not cannot win by tapping
  about: `node tests/solve.mjs` must find no win with eight or more home that skips the idea.
- The tray is the table's: the jobs it names, in the numbers it gives ("spare 1" is one more of that job than the
  solution needs). Change a number, or add or drop a job, only where the idea cannot be made fair without it, and say
  so at the top of your note.
- NUMBERS TO DESIGN WITH (from `engine/rules.js`): a lemming is about 32 tall, walks 24 units a second, falls 150 a
  second, glides 44 a second; it steps up or down 9 and turns at anything higher; a fall of 175 or more kills. A stair is
  twelve pieces, 120 across and 36 up, laid in about ten seconds; it is a floor from above and from its low end, and no
  wall to anyone from beneath or from its high end (`TAPS.md`, R2). A builder at work turns walkers back, as a guard
  does. A guard sent walking goes after the band it was holding (G2). A dig, tunnel or slant stops at ice or stone and
  its lemming walks on; a job that ends having cut nothing is given back (2.8). Lemmings come out one at a time, every
  0.9 to 1.5 seconds (`spawn.every`: yours to set).
- The solution brings all ten home; eight pass.
- Nobody can be lost in the first 3.5 seconds with no taps, and no level needs its first tap sooner than 8 seconds
  after the first lemming is out.
- Every danger is plain in the picture to come: open water, an open drop with its lip in view. Where a dig must not
  go, there is ice or stone, which refuse it and keep the job.
- Each level is a step harder than the one before it. Levels 11 to 14: a ten-year-old who has played Levels 1 to 10
  solves it in a few tries. Levels 15 to 20: James's words are "An adult has to think": the first idea that comes to
  mind must fail in a plain and fair way (the band stuck or turned back, not killed by surprise), and the real idea
  must be findable by looking at the picture and the tray.
- The way in is a burrow hole on the ground (`"burrow"` in the blueprint at the spawn, as on `dig-down`), the way home
  the red door. All ten must be able to reach it.
- Keep clear of the rules' known soft spots (`TAPS.md`, "Open after 2.7", and `handoff/critter-escape-rules-next-check.md`,
  findings 1, 4, 5 and 8): no Tunnel that has to be given on a stair whose foot lies on ice; no thin skin of snow before
  an ice wall at a stair's end; no stair begun within 30 units of the picture's side; no place where two lemmings would
  be set to the same job on the same ground. Where your shape could reach one, put ice or stone there or move it.

THE STEPS, in this order (push your branch after each):
1. THE SHAPE: `levels/<folder>/blueprint.json` (start from a finished level's) built with `python3 tools/blueprint.py`
   as the others are; look at `mask.png` and `sketch.png`. `level.json` needs its `"text"` and the other fields the
   page reads: fill them as a finished level's are filled; the name is in the table.
2. THE SOLUTION: `demo.js` wins with ten home: `node tests/sim.mjs <folder>`.
3. THE SWEEP: `node tests/sweep.mjs --level <folder> --all --spare --json <file>`, and reshape until every row is FAIR.
4. POINTS a TO e, measured with short scripts of your own, wherever the level has water or a deadly drop.
5. `node tests/solve.mjs` for the level (say how many games it tried), and the fuzz: `node tests/fuzz_rules.mjs --level
   <folder> --games 1000 --seed 13`, and the same with 59, 17 and 71: 0 failed.
6. ONE OPUS HELPER that built none of it checks it with scripts of its own: the idea cannot be skipped; points a to e;
   ten taps of its own invention a few units off the sensible places; and it plays the level from `sketch.png` as a
   first-time player would: what would they try first, and what happens then? Mend what it finds and run 2 to 5 again.
You may write only your level's folder (`/home/claude/work/critter/levels/<folder>/`, and the same under
`burrow/game/levels/<folder>/` on your branch): `blueprint.json`, `demo.js`, and what the tool builds (`level.json`,
`mask.bin`, `mask.png`, `sketch.png`, `start_flat.jpg`, and `start.jpg` as a copy of the flat picture). Not the rules,
the page, the tests, the tools, the list of levels or any other level: the lead puts your level into the game. If a
tool or a test needs a change, do not change it: say what and why in your note.

If the idea cannot be made fair, change the smallest thing that makes it fair and say so. If it cannot work at all
under the rules, design another idea of the same difficulty that none of the twenty uses, say so at the top of your
note, and carry on: do not stop and do not hand back an unfair level.

Hand back: the level's folder; and in the note: the idea as built, in three sentences a player could be told AFTER
winning; the solution's taps in words, and its time; the tray; the sweep's rows by outcome, and every row still lost or
stuck with your reason; the numbers for a to e; the solver's count and whether any win skips the idea; the fuzz; the
Opus helper's verdicts; what a first-time player will most likely try first and what happens then. Budget: past about
300,000 tokens stop starting new things and hand back what exists, ground and solution first.

IF YOUR LEVEL IS 18, 19 OR 20 (added 1 Jan, 11:26: all the level chats run at the same time). Your level reuses ideas
that other chats are proving right now: a stair begun on a stair (Level 13), the scout and the stair that breaks a fall
(14), the pit dug on to stone that pens the band (15), the tunnel over ice from a stair (16). Their branches are
`work/critter-escape-level-13` to `work/critter-escape-level-16`, each with a handoff note kept current from the start
(`handoff/critter-escape-level-NN.md`) and the level's folder. Before you settle your shape, and again before your
sweep, `git fetch origin <branch>` and read what is there: take the numbers they have proven (how deep the pit, how
far the stair's foot from the wall) instead of finding them again. If a note says one of those ideas cannot be made to
work under the rules, do not build on it: say so at the top of your note and use the fallback above. If a branch does
not exist yet, carry on and look again later. Never wait for another chat.

THE TWENTY LEVELS (1 to 10 exist; 11 to 20 are the rows of this step)
| no | folder | name | the tray | the idea |
|---|---|---|---|---|
| 1 | `dig-down` | Dig Down | Dig 3 | dig down to the door |
| 2 | `stand-guard` | Stand Guard | Guard 2, Tunnel 2 | guards hold the band while a wall is tunnelled |
| 3 | `soft-landing` | Soft Landing | Glide 10 | everyone glides down a long drop |
| 4 | `turn-back` | Turn Back | Guard 2, Slant 2 | turn the band and cut a slope down |
| 5 | `level1` | First Snow | Guard 2, Dig 2, Tunnel 1, Slant 1, Glide 10, Build 2 | the first big level: a stair, a shaft, a pool |
| 6 | `up-and-over` | Up and Over | Build 3 | stairs over a wall |
| 7 | `hold-the-line` | Hold the Line | Guard 2, Build 2 | hold the band back from a drop and bridge the water |
| 8 | `two-ways-down` | Two Ways Down | Dig 4, Tunnel 2, Glide 2 | two gliders one way, diggers the other |
| 9 | `long-way-round` | Long Way Round | Guard 2, Tunnel 2, Slant 2, Build 2 | a deadly shaft behind, a low roof, a pool ahead |
| 10 | `home-before-dark` | Home Before Dark | Guard 2, Dig 4, Tunnel 2, Build 1 | a deadly shaft, staggered floors, one stair |
| 11 | `break-the-fall` | Break the Fall | Guard 1, Slant 2 (spare 1) | The door lies at the foot of a cliff too high to fall from, and the cliff's face is ice. Half-way down, a cave opens in the face, under the cliff top. A Slant begun above it cuts a slope down into the cave, and from the cave's mouth the rest of the drop is short: one deadly fall becomes two safe ones. Begun too soon or too late the slope ends on ice (one spare). The Guard is there to hold the band back from the lip while the slope is cut. |
| 12 | `blue-ice` | Blue Ice | Dig 2, Tunnel 4, Slant 2 (AS BUILT, 1 Jan) | Read the ice: white snow gives way, blue ice does not. The band walks over a block of blue ice with three floors of rooms in it. Five openings of white snow lead home, in one chain: a lid in the top ice, a white wall, a lid, a white wall, a lid. Three more white places lead nowhere: a lid right beside the burrow over a sealed room (decoy A, the first white the band crosses: digging it ends the game), a white wall into a blind room (decoy B, costs a Tunnel) and a lid over a sealed room beside the door's room (decoy C, ends the game). Nobody can be lost anywhere: the level is won by looking where each patch of snow leads before a job is given. Its start words: "Blue ice will not be dug. Look where the snow leads." |
| 13 | `step-by-step` | Step by Step | Build 3 (spare 1), Guard 1 | The door is on a ledge about 60 units up, and one stair climbs only 36. The second stair has to be begun on the top steps of the first, before its builder walks off the end. A stair that ends in the air drops walkers a short, safe way and they come round again. (Second choice, only if that cannot be made to work: the same climb in a chimney too narrow for a whole stair, the stairs going up in a zig-zag, each begun as the builder turns at the wall.) |
| 14 | `the-scout` | The Scout | AS BUILT: Glide 1, Guard 2 (spare 1), Tunnel 1, Build 1 | The band waits behind a Guard on a high shelf above a deadly drop (about 200). One lemming glides down alone and builds a stair whose high end comes under the lip, so that the band's fall ends on the stair and is short enough (about 165); then it tunnels through to the door room. Then the Guard is sent walking with a double tap, and all ten go home. |
| 15 | `waiting-pit` | The Waiting Pit | Dig 1, Tunnel 1, Build 2 | There is no Guard in the tray. The first lemming bridges the water (two stairs, the second begun on the first). A builder turns walkers back as a guard does, and behind the band lies a deadly drop, so the band has to be held another way: one lemming digs where stone lies a little under the snow, and its pit, stopped by the stone, pens the rest (too shallow to hurt, too deep to step out of). When the bridge stands, a Tunnel out of the pit sets them free. |
| 16 | `over-the-ice` | Over the Ice | Guard 1, Build 2 (spare 1), Tunnel 2 (spare 1) | The way home is through a wall whose foot is ice: a Tunnel given on the ground is refused and kept. Higher up, the same wall is snow. A stair built up to the wall lifts the tunnel over the ice: a Tunnel given on a stair starts where the stair meets the wall, at that height (`TAPS.md`, "Rules that change with 2.8", R3). The room's other wall, which looks nearer to the door, is ice to the top. The stair's foot stands on snow or soil, never on ice. |
| 17 | `under-the-pond` | Under the Pond | AS BUILT: Guard 1, Slant 2 (spare 1), Tunnel 2 (spare 1), Build 2 (spare 1) | The door is across a pond under a low roof of ice, which leaves no room for a stair. The way is under the pond: down at a slope to the right depth, along through the soil between the pond's stone bed and a second pool below (too high is refused by the stone; too low is plainly the lower pool), and at the far end up to the door's ledge by a stair (a stair climbs 36). |
| 18 | `both-sides` | Both Sides | Guard 3 (spare 1), Glide 2, Tunnel 1, Build 1 (AS BUILT, 1 Jan: the table had Guard 2) | Two things must be made ready far below before the band can come down, and no one lemming can reach both places: the stair that breaks the band's fall on one side, and the tunnel that opens the door room from the other. Two gliders go down, one by each drop, while two Guards hold the band on top. The first idea (one scout does it all, as in The Scout) fails in a plain and fair way: the scout ends on one side with a job it cannot use there. |
| 19 | `long-winter` | The Long Winter | AS BUILT: Guard 1, Dig 2 (spare 1), Tunnel 2 (spare 1), Slant 1, Glide 1, Build 2 (spare 1) | Three rooms, top to bottom, each asking for an idea from Levels 11 to 15: break a fall, a stair on a stair, hold the band. The order of the jobs is the puzzle: there is one Guard and two places that want it, so one of them has to be held another way (a pit dug on to stone, as in The Waiting Pit). |
| 20 | `last-light` | Last Light | Guard 2, Dig 1, Tunnel 2, Slant 1, Glide 1, Build 2 | The season's last level: all six jobs and no spare. The habit of nineteen levels, a Guard first, is the trap: set first, the Guard holds the band but leaves the worker on the wrong side of it with a job it cannot use there (plain and fair: nobody is lost, and the level is begun again). The real order: the scout goes first and far (down by glider, opening the way from below, with a tunnel over ice from a stair); the band is held by a pit on stone until the last stair stands; the two Guards are for the two drops on the way home, and each walks home last. |

## Step X (queue jobs X11 to X20, "Picture NN"): the path-traced picture of a new level

Your row names the level. Its ground is final: the lead has passed it (your row waited for that). Do what the section
"## Step 3w" of `burrow/PLAN-LEVELS-6-10-briefs.md` says for a level, with these differences:
- Branch `work/critter-escape-picture-NN`, note `handoff/critter-escape-picture-NN.md`, sheets in
  `burrow/playtests/2027-01-levels-11-20/` on your branch.
- THE TOOL on `studio` (`burrow/game/tools/render_level.py`) already has every option the pictures of Levels 6 to 9
  needed: use it as it is and invent no cure of your own. THE LOOK: `--shade 32 --lining 2` always; `--deep` where
  there is a deadly drop; `--murk 0.7` and `--water` where water lies in ice (numbers and reasons: the first section of
  `handoff/critter-escape-pictures-8-9.md`, and `handoff/critter-escape-picture-7.md`); `--fine` for caves in earth;
  `--door-wall 34` where a low roof would cut the door's top. Only if your level has a pit open to the sky whose back
  wall shows a false bank of sunlit snow: Level 10's option `--pit` is not in the tool yet; its patch is
  `handoff/critter-escape-picture-10-render.diff` (made against an older tool: merge it by hand into your copy, and
  hand your merged tool back as `handoff/critter-escape-picture-NN-render.diff`).
- READ FIRST what the first picture chat of this batch learned (on `studio` since 1 Jan, 14:50):
  `handoff/critter-escape-picture-11.md`, its sections "For the lead, first" and "For the chats that render Levels 12
  to 20": a level with a side open to the sky wants the camera at that floor (`--camy`), a low cave between ice wants
  `--shade 5`, and a door on that floor wants `wayIn.y` and `doorway.sill` set by hand after the render. Its scripts
  are in `handoff/critter-escape-picture-11-kit/`. Later picture chats: add your own such section to your note.
  And `handoff/critter-escape-picture-13.md`, "For the chats that render the levels still to come" (on `studio` since
  1 Jan, 16:25): a deadly drop that passes from snow into earth wants `--deep-by 175` (in the tool on `studio` now),
  `--fine` also takes a white scratch of sun off a wall over a drop, try `--door-wall 34` on a crop first, and render
  cheap first (the whole level at `--width 538 --spp 16` in four minutes).
  And `handoff/critter-escape-picture-17.md`, "For the chats that render the levels still to come" (on `studio` since
  1 Jan, 17:00): water in STONE now gets `--murk 0.7` too (the tool on `studio` counts pools walled in stone);
  `python3 handoff/critter-escape-picture-17-kit/facts.py <level>` says what lies behind each water and cave before you
  choose options; `--fine` judges a cave as a whole; check that your PNG has 2329 rows; the tool's measure of the fit
  does not see water lines.
  And `handoff/critter-escape-picture-16.md`, "For the chats that render the levels still to come" (on `studio` since
  1 Jan, 18:40): `python3 handoff/critter-escape-picture-16-kit/rows.py <level>` says before the render whether the
  picture comes out one row short and which `--camy` cures it (`the-scout` 300.40, `both-sides` 229.40); a door that
  seems to hang over a snow floor wants `--shade 36`; `--deep` goes by length, not by danger: leave it out where
  nobody dies of a fall.
  And `handoff/critter-escape-picture-12.md`, "For the chats that render the levels still to come" (on `studio` since
  1 Jan, 19:45): where a floor of ice must not pass for snow, the new option `--blue` (in the tool on `studio` now), a
  camera at the lowest floor (`--camy <the lowest floor + 2.5>`) so that no snow shows on a cave's floor behind the cut
  edge, and `--shade 5` between ice.
  And `handoff/critter-escape-picture-14.md`, "For the chats that render the levels still to come" (on `studio` since
  1 Jan, 19:50): a pit open to the sky wants `--pit` (and `--pit-gloom 1` if a cave opens off it); a deadly drop with
  work to do at its foot wants `--deep --deep-floor`; bedrock beside the play area wants `--mesh 0.5` with `--no-check`
  (5.6 GB: nothing heavy beside it). All three options are in the tool on `studio` now.
  And `handoff/critter-escape-picture-15.md`, "For the chats that render the levels still to come" (on `studio` since
  1 Jan, 20:55): white floor tops hide a low gap or a step of ice just behind them: try `--shade 14`, and if the door
  then hangs, `--shade-door 36` (in the tool on `studio` now); a place can be drawn clearer without touching the tool
  by rendering from a private copy of the level with a changed `blueprint.json` and the real `mask.bin`; a patch of the
  tool leaves the usage line at its top alone.
- ONLY FOR LEVEL 12 (`blue-ice`): this level is won or lost by READING THE PICTURE, so its picture carries the puzzle.
  The ground: a block of blue ice with three floors of rooms; five real openings of white snow (three lids in floors,
  two walls) and three decoys (A: a lid in the top ice beside the burrow, x 54 to 80, over a sealed room; B: a white
  wall, x 76 to 108, into a blind room on the second floor; C: a lid, x 116 to 142, on the second floor over a sealed
  room beside the door's room). At 390 wide your picture must show, and your note must say with crops how it does:
  1. Every room's floor and the top surface the band walks on are BLUE ICE right up to the walking line: no white, pale
     or frosted strip along any of them (the flat `start.jpg` has a pale strip on each floor: that is the fault to
     cure, above all in the sealed rooms under A and C).
  2. The eight openings are the only white a lemming can reach, each plainly snow from edge to edge, and a decoy looks
     exactly like a real one. The three small white pockets buried in the ice stay as the ground has them.
  3. The sealed rooms under A and C show ice on every side, and the ice wall between C's room and the door's room
     (x 200 to 218) reads as ice, not as a gap or as snow.
  If the tool as it is cannot do 1 to 3, this level is the one exception to "invent no cure": make the smallest change
  to your copy of the tool that does it, hand it back as `handoff/critter-escape-picture-12-render.diff` (it must pass
  `git apply --check` on the tool of `studio`), and hand back beside it the best picture the tool gives unchanged, as
  Level 17's chat did, with one sheet that sets the two side by side at 390 wide. Your cold checker (the Opus helper that
  made none of it) answers from the 390-wide picture alone, before seeing the sketch: "Where would you dig first? Which
  rooms have no way out? Which white places lead on?" Write its answers into the note.
  `level.json` on `studio` has Tunnel 4: the lead is proving that tray again in its own chat; it does not touch the
  ground (`mask.bin` md5 5a1b3930...). Add only your three keys to the `level.json` you find.
- There is no mock-up of your level: the ground is the truth, `sketch.png` the guide. Judge your picture beside the
  pictures of Levels 7, 9 and 10 on `studio`: water, drops, caves and ice must read as the same world. Put one of them
  beside yours on your sheet.
- `start.jpg`: 1075 by 2329, progressive, at most 400 KB; misalignment under 3 level units; `node tests/sim.mjs <folder>`
  still ten home; the packed page plays your level on its picture (`check_packed`).


## Step G (a helper in the lead's chat; Sonnet, high): the page for twenty levels. Folder `/home/claude/work/out/page20/`

Work in the lead's working copy, `/home/claude/work/critter/` (the page is `index.html` and `engine/view.js`, the pack
tool `tools/pack.mjs`, the tests `tests/`). NOT yours: `engine/rules.js`, any `levels/` folder, the render tools.
Another helper is building a new level in `levels/break-the-fall/` at the same time: leave that folder alone, and run
heavy tests one at a time. The written rules of the page are `TAPS.md`; the two sections you implement are "Twenty
levels (2.8)", T1 to T4. Read them first, and the sections "Jobs", "Loading" and "For tests".

What to do, in this order:
1. T2 and T3 first (one list of levels; the pack tool and the tests read it): small, and everything else stands on it.
2. T1, the job bar: only the jobs a level gives. Its look is James's pick: `/home/claude/studio/burrow/mocks/56_job_bar_eight.jpg`,
   picture B (read the image). Keep every rule of "Jobs" (J1 to J5, L1 to L8) as it is: only which buttons are there and
   how wide they are changes. The demo's finger, the first-time tips and the tests find buttons by job, not by place:
   check that they still do.
3. Tests. Bring `tests/` up to the new bar and to a list of any length: nothing may count on ten levels or on seven
   buttons. Add checks for T1 (which buttons show on each level; widths; a used-up job stays, greyed; taps land) at
   390x844 and 360x640. Then run, one at a time: `node tests/rules_fair.mjs` (788, untouched); the scenario suites the
   way `tests/FULL_RUN.md` says, at both sizes, all ten levels; `check_packed` on a fresh pack; `webkit_pass.py`.
4. Twenty levels, proved with stand-ins: in a SCRATCH copy of the working copy under your folder (never in
   `/home/claude/work/critter/levels/`), copy ten existing levels under the ten new folder names of the table in
   "Step L", pack all twenty, and show that the page lists, loads, plays and ends all twenty (the arrows, the loading
   card, the end card's "next level", the last level's end card), and that a folder named in the list but missing from
   the pack stops the PACK TOOL with a plain message, not the page.
5. Six shots for the lead to look at, in your folder: the bar on Level 1 (one job), Level 2 (two), Level 5 (six), at
   390x844 and at 360x640, each beside the same place on the build of today (`/home/claude/work/out/preview_final2`).
Where T1 to T4 leave a number open, choose it, and write the exact sentence into `TAPS.md` in place of mine. Do not
invent new screens or controls: if twenty levels want one (a level picker, say), write it under "Ideas, not built" in
your report. Keep PROGRESS.md in your folder. Report in under 300 words: what changed (files), every test with its
numbers, what you chose, what you did not do. Budget: past about 250,000 tokens hand back what stands, steps 1 and 2 first.

## Step H (a helper in the lead's chat, AFTER Step G has reported; Sonnet, high): the stuck card tells the truth. Folder `/home/claude/work/out/stuck28/`

Why. Level 11's independent check (1 Jan) read S1 of `TAPS.md` and tried it: with a Guard holding the band back from a
deadly drop and the player thinking for 20 seconds, the card says "No way on from here. Or tap a guard twice to send it
walking." Both are wrong there: a Slant in the tray wins the level, and sending the guard walking lets the band walk
off the cliff (nine lost). The full test of 31 Dec had already noted that the card comes "also while a helpful job is
in the tray". Levels 15 to 20 are made so that an adult has to think while a Guard or a pit holds the band: the card
would come up in every one of them. The same holds today on Levels 7, 9 and 10. James, 30 Dec: "too many tooltips
[...] just let people figure it out."

The rule (the lead's decision). Write it into `TAPS.md` as S1 (2.8), G4 (2.8) and G5 (2.8), in place of the sentences it
changes, keeping what was so before in an "(until 2.8 ...)" clause as the file does elsewhere:
1. The stuck card comes only when the game is stuck AND nothing in the tray could be given: for every job with a
   number above zero and every lemming that is out, the rules' own answer to "could it take this job where it is now"
   has been no for the whole of the last 5 seconds of game time. While a job could be given there is no card: the
   player is thinking. (Starting again is on the pause bar, as ever.)
2. The sentence about the guard (S1's "Or tap a guard twice to send it walking." and G4's "Only your guard is left. Tap
   it twice to send it home.") is said only where it is safe. The page asks a what-if: a copy of the game, that guard
   sent walking, no more taps, run to the level's end or for 120 seconds of game time, whichever comes first. It is
   safe if nobody who is alive now is lost in that run. With several guards one safe guard is enough for the sentence.
   If no guard is safe the card says only "No way on from here." with "Start again" (and "Finish here" once passed).
3. G5: a guard's mark goes bright "while the game is stuck or hopeless" only if that guard passes the what-if of 2.
   The other times it goes bright (its first 3 seconds, while it is chosen, G4 when safe) stay as they are.
4. Nothing else changes. A tap on a guard chooses it and a second tap sends it walking, whatever the what-if says: the
   game never refuses the player's move, it only stops recommending a bad one.

How. The what-if must not touch the game being played: copy the state, the ground too, step the copy with the rules'
own step, throw it away. Put it in a small module of its own (`engine/whatif.js`) that imports the rules. Do NOT
change `engine/rules.js`: if the rules lack a way to copy a game, or to ask "could it take this job now" without
giving it, say so with the smallest addition you would make, and stop on that point: the lead decides. It must be
cheap: at most one what-if per guard per second of real time, and only while the game is stuck; measure one run on
Level 10 and say the number (the aim: under 5 ms on this machine).

Tests, in `tests/scenarios.mjs`, at both sizes: (a) on Hold the Line, Long Way Round and Home Before Dark, the Guard
set at the drop and nothing else done for 30 seconds: no card, the mark faint after its first 3 seconds; (b) on Stand
Guard, both guards standing, the wall tunnelled through and no job left that can be given: the card comes with the
guard sentence and both marks bright; (c) a Guard at a deadly drop with nothing left to give (make the case with the
test hooks): the card comes WITHOUT the guard sentence and the mark stays faint; (d) G4 where the last guard's walk is
safe: unchanged; (e) the old scenarios for S1, S5, G4 and G5 brought to the new words. Then the whole suite at both
sizes, `check_packed` and `webkit_pass.py`, one at a time (use `tests/retest.sh` if Step G has made it).
Yours: `engine/view.js`, `engine/whatif.js`, `index.html` only if the card needs it, `TAPS.md` (those three rules),
`tests/`. Not yours: `engine/rules.js`, `levels/`, the tools. Copy originals to `before/` in your folder first; keep
PROGRESS.md. Report under 250 words: files; the what-if's cost; every test's numbers; anything you needed of the rules.
