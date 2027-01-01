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
