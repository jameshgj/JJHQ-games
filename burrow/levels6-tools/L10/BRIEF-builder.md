# Brief for the builder (Sonnet, high effort): Level 10 gets its deadly drop back

Written by the worker chat "Critter Escape: Level 10" (the manager of this one job), 31 Dec 2026. You are a helper in
that chat. Nobody is watching: ask nothing, send no interim messages, decide where something is unclear and write down
what you decided and why. One report at the end.

## The job in one paragraph
Critter Escape is a game in the manner of Lemmings that James plays with his children on a phone. Level 10, "Home
Before Dark" (`home-before-dark`), is the last and hardest of the first ten. A designer (helper B) made it fairer two
days ago but took its idea away: the long deadly shaft on the left became a shallow hollow, and the Guard now does
nothing. James approved the level from a mock-up that says "deadly drop". You put the shaft back, deadly, keep the rest
of helper B's good work, and make the level FAIR by five points (a to e), each one MEASURED with numbers. The designer
who did the same for Level 9 this morning left its notes and scripts: use them.

## Read first (in this order, and no more than this)
1. `/home/claude/studio/burrow/PLAN-LEVELS-6-10-briefs.md`: the section "## Step 2d" in full (it is your job, word for
   word, from the lead), then "## Step 2b" (what FAIR means for a deadly drop: points a to e), then in "## Step 2" only
   the paragraph that begins "The judge is" (the sweep and its outcomes) and the list after it of ways to make a level
   fair. Use `grep -n '^## ' <file>` to find the line numbers and read only those sections.
2. `/home/claude/work/out/levels6/B2/PROGRESS.md` (the part "Level 9 report" and "Level 10 hints"), `B2/gen9.py` (how
   Level 9's shape is generated from parameters: do the same, as `gen10.py`), `B2/lib.mjs`, `B2/ae.mjs`, `B2/skip.mjs`,
   `B2/rec.mjs`, `B2/ans.mjs`, `B2/xb.mjs`, `B2/lb.mjs`, `B2/falls.mjs`, `B2/masks.py`, `B2/try9.sh`, `B2/mkdemo9.py`.
3. `/home/claude/work/out/levels6/B/edit10.py` (what helper B changed on Level 10) and
   `B/before/home-before-dark/blueprint.json` (the old shape WITH the deadly shaft).
4. The mock-up James approved: `/home/claude/studio/burrow/mocks/49_levels_9_and_10.jpg` (Level 10 is the lower half)
   and `B2/long-way-round_masks.png` (how Level 9 looked before, after helper B, and as accepted).
5. The head of `/home/claude/work/critter/tools/blueprint.py` (the blueprint format; note `"pin"` and `"crisp"`) and of
   `/home/claude/work/critter/tests/sweep.mjs`. The rules are `/home/claude/work/critter/engine/rules.js`; read only
   what you need (constants at the top: WALK 24 units a second, FATAL 175, STAIR 12 pieces of run 10 and rise 3, each
   piece taking 0.85 s; `release()` sends a guard the way it last turned a walker, or its own way if it turned nobody).

## Where things are
- The game: `/home/claude/work/critter/` (`engine/rules.js`, `tests/`, `tools/blueprint.py`, `levels/<name>/`).
- The level: `/home/claude/work/critter/levels/home-before-dark/`. Build it with
  `cd /home/claude/work/critter && python3 tools/blueprint.py levels/home-before-dark` (it also builds any other folder
  that holds a `blueprint.json`, so candidates can be built in your own folder: see `B2/try9.sh`).
- YOUR folder: `/home/claude/work/out/levels6/L10/`. Everything you write goes here (scripts, tables, pictures,
  `PROGRESS.md`) or into the level's folder. Already here: `before/home-before-dark/` (the level as it was this
  morning: helper B's version), `home-before-dark_before.txt` and `.json` (the sweep of that version on today's rules:
  this is the "before" table, do not run it again), `save.sh`, this brief. Copy `B2/package.json` here first (it makes
  Node read your `.mjs` and the level's `demo.js` as modules without a warning).
- Earlier designers' folders (read only): `/home/claude/work/out/levels6/B/` and `/home/claude/work/out/levels6/B2/`.

## What you may change
ONLY `levels/home-before-dark/blueprint.json` and `demo.js`, and what `tools/blueprint.py` builds from them in that
folder (`level.json`, `mask.bin`, `mask.png`, `sketch.png`, `start.jpg`), plus `start_flat.jpg`: after your final build
run `cp start.jpg start_flat.jpg` in the level's folder so both are the flat picture of the new ground (the real
picture is another chat's job). NOT the rules, the page, the tests, the tools or any other level: if a tool or rule
seems wrong, do not change it; write it in PROGRESS.md under "For the lead". Do not touch `/home/claude/studio` (the
git clone) except by running `save.sh`. No network. Do not start other agents.

## What the manager has measured already (do not repeat; build on it)
- The level as it is (helper B's): `node tests/sim.mjs home-before-dark` gives 10 home in 97.552 s; with no taps three
  drown by 6.9 s.
- The OLD shape with the shaft, on today's rules (`node B2/ae.mjs /home/claude/work/out/levels6/B/before/home-before-dark 84`):
  b) the first death comes 2.90 s after the first lemming is out (water at x 232; the burrow is at x 168): too soon.
  With no Guard 7 get home and 3 fall (so the Guard matters). Only three come back at `spawn.every` 1.5 (they turn at
  x 197, 237, 267 at t 3.3, 6.6, 9.1). Guard on the first one back: 10 home at x 168..84, but only 1 or 2 home when
  it is given right of the burrow (x 198..171: the guard then turns the newcomers into the shaft). On the second: 9 home
  at x 166..82. On the third: 7 home, not 8: that guard turned nobody, so when it is sent walking it walks on left into
  the shaft (`release()`: `b.dir = b.sent ?? b.dir`). A fourth one back is needed for the third's Guard to save eight.
- Level 9 as it was accepted (`ae.mjs` and `skip.mjs` on `levels/long-way-round`, lip 54, burrow 160, pool 236..276,
  `spawn.every` 0.9): first death 3.67 s; Guard on the first back 10 home at x 158..55 (t 4.9 to 9.2) and 1 to 5 home
  right of the burrow (x 200..161); second: 9 at x 160..55; third: 8 at x 171..55; fourth: 7 (lost); fifth: 6.
  With no Guard 4 home, 6 lost. A second Build in place of the Guard (skip.mjs): at most 5 home anywhere.
  That is the standard Level 10's left half must reach or beat.

## What to build
Put the long shaft on the left back, open and deadly (a fall of well over 175 units from the top floor at y 300; the
old one fell 260), its lip in full view. Keep from helper B: the ice flush across the far bank, the all-ice floor of
the lower right chamber and under the tunnel wall, the staggered dig floors (snow then ice, ice then snow, so two
holes never line up), the burrow hole. Keep the level's idea and overall shape as in the mock-up: Build over the
water, Guard the drop behind, Dig down right of the ice, Tunnel through the wall, Dig where there is no ice, Dig once
more down to the door, send the guard home last. Jobs stay Guard 2, Build 2, Dig 4, Tunnel 2 and the pass mark 8 of 10
unless your numbers say otherwise (then say why). Put the old words back where helper B changed them ("Guard the drop
behind.", lostHint "Hold the drop, cross the water, then go down a floor at a time.").

Expect what Level 9 taught, and deal with each by SHAPE (my suggestions; you may find better, say why):
1. The burrow is too near the water for point b. Move the burrow, the pool, or both. If the spawn moves, give the
   blueprint a `"pin"` at the old spawn (168, 300) so that the organic pass does not reshape the rest of the ground.
2. A Build given anywhere from the burrow to the water's edge must cross the pool (Level 9: burrow + 120 reaches the
   far bank, so the pool became 40 wide). A Build a few units off must never drown the band.
3. Only three come back at 1.5 s. `spawn.every` 0.9 gave Level 9 a fourth. Change it only if needed, and say so.
4. A second Build given to one coming back can bridge the whole shaft (the stair meets the far wall, the band turns
   there and walks back): a win with no Guard. Level 9 stops it with a low snow roof from the shaft to the burrow
   ("No room to build here."). Check with `skip.mjs` EARLY, before you tune anything else.
5. Nothing may be opened into the shaft: line its inner wall with ice from just under the top floor to below its
   bottom, so that a Tunnel going left from the two left chambers (floors at y 440 and 580) stops at ice. The top
   floor from the lip to the pool is ice (no Dig there). Check a Tunnel and a Dig given to a walker going LEFT on every
   floor (the sweep does not reach all of those: `lb.mjs` is Level 9's script for it, its heights are Level 9's).
6. The possible rules fault of Step 2d point 5 (`B2/rulesfault_shape/`): a Tunnel given from a stair into snow left
   above an earlier tunnel. If your shape can reach it, put ice or stone there, and note it for the lead.
7. A late Build (at the water's edge) on Level 9 is cut short by the ice step on the far bank, the builder finishes
   early, fewer come back, and the level then passes with no Guard at all (8 home). Measure this on Level 10
   (`xb.mjs`: for a Build at every x from the burrow to the water, home with the Guard on the first back, and home
   with NO Guard). The aim: no Build position passes with no Guard. If the far-bank ice block is what cuts the stair
   short, lower or shorten it (keep an ice block there if you can: it is in the mock-up). If you cannot reach the aim
   without breaking something else, say exactly which x passes and with how many.

## FAIR, as numbers (the manager will judge by these; an independent checker will measure them again)
With the level's own `demo.js` Build:
 a. The shaft is open from the top floor down, the fall is deadly, nothing hides its lip.
 b. No taps at all: nobody is lost in the first 3.5 s after the first lemming is out (aim for 3.6 or more).
 c. A Guard given to the FIRST lemming coming back: 10 home. To the SECOND: 9. To the THIRD: 8 (still a pass). To the
    FOURTH or later: fewer than 8 (lost). Each holds wherever that lemming is tapped on its walk back, from the burrow
    to within 24 units of the lip. Give the stretch (x from..to) and the seconds for each. Right of the burrow the
    Guard also turns the newcomers into the shaft: that is point d's wrong first Guard; report the stretch and its home
    counts, and what the second Guard (given to the first one coming back, near the lip) then saves: it must be 8 or more.
    Also say how c holds when the Build is given early (at the burrow) and late (at the water's edge), not only at the
    demo's place.
 d. A wrong first Guard in front of the band (on lemming 0, at every x from the burrow to the water): the second Guard
    on the first one coming back, then Build and sending the first guard walking, in the order that works: at least 8
    home. Say the order and the count. And for EVERY lost or stuck Guard row of your final sweep: what the second Guard
    still saves (`ans.mjs`); list any row it cannot bring to 8.
 e. No Dig, Tunnel or Build a few units off its sensible place opens a way into the shaft or the water, or strands the
    band with no way back. Every row of the final sweep that is lost or stuck is listed with what happens and your
    reason for calling it plain danger (in the picture, and clearly not the sensible tap) or not.
 f. No pass without a Guard: `node tests/solve.mjs home-before-dark report --sims 8000` (say how many games it tried,
    how many wins it kept, and whether any win uses no Guard: see `B2/wins.py`), `skip.mjs` (a second Build in place of
    the Guard, on the first, second and third coming back, at every x: fewer than 8 home everywhere), and point 7 above.
 g. `node tests/sim.mjs home-before-dark`: 10 home with the level's own `demo.js`. Give its time.
 h. Longest fall that is survived on the solution's way (`falls.mjs`): keep every survived fall under 150 units (150 or
    more is drawn as a hard landing); the falls between floors were 140.
 i. Fuzz, 1000 games each on seeds 13, 59, 17 and 71
    (`node tests/fuzz_rules.mjs --level home-before-dark --games 1000 --seed <n>`): 0 failed games. If a game fails,
    replay it (`--replay <seed>`) and say what it is. Only the kind in Step 2d point 4 (stair cells that one lemming's
    tunnel removed also charged to a second lemming just behind) does not count against the level; show the seed.
It is the hardest of the ten ("an adult has to think"), and must still be winnable by someone who has played the nine
before it. Do not make it harder than this standard asks, and do not make it easier than Level 9.

## Order of work, and saving
Work in this order, and after each numbered step update `PROGRESS.md` (done / in hand / next, with the numbers so far)
and run `bash /home/claude/work/out/levels6/L10/save.sh "<what was finished>"`: it copies the level and your folder
into the git clone, commits and pushes the work branch (it leaves out `try/`, `run/`, `before/`, `scratch/`, `*.log`).
If it fails, note it and go on.
 1. `gen10.py` (the shape from parameters, built from `before/home-before-dark/blueprint.json` or from the old
    blueprint, as `gen9.py` does), a `try10.sh`, your copies of the measuring scripts adapted to this level (top floor
    y 300, lower floors 440, 580, 720). First candidate with the shaft back. `skip.mjs` and `ae.mjs` on it.
 2. Tune the shape until a to d, f (skip and point 7) and g hold on your scripts. Keep a short table in PROGRESS.md
    of each candidate you tried and why it was dropped.
 3. Install the candidate in `levels/home-before-dark/` (blueprint, demo, build; `cp start.jpg start_flat.jpg`),
    `node tests/sim.mjs home-before-dark`. Make `home-before-dark_masks.png` (three shapes side by side: the old one
    with the shaft, helper B's, yours: `masks.py`) and LOOK at it and at `levels/home-before-dark/sketch.png`
    (Read tool) to see that the level still reads as the mock-up. SAVE.
 4. The sweep of your level: `node tests/sweep.mjs --level home-before-dark --all --spare --json
    /home/claude/work/out/levels6/L10/home-before-dark_after.json > .../home-before-dark_after.txt` (it takes about
    ten minutes: run it detached, see below). Read every lost and stuck row; mend by shape what is not plain danger;
    `ans.mjs` on the Guard rows; the left-walker checks of point 5. Sweep again after any change to the shape.
 5. For the long final runs make a copy of the game so their reports do not land in the live tests folder:
    `cp -r /home/claude/work/critter /home/claude/work/out/levels6/L10/run` (again after any later change to the
    level), then from `run/`: solve (8000 sims) and the four fuzz runs, to `home-before-dark_solve.txt` and
    `home-before-dark_fuzz<seed>.txt` in your folder. `wins.py` on the solve report.
 6. Final tables and the report (below). SAVE.
Long runs (sweep, solve, fuzz): `setsid nohup <command> > <log> 2>&1 &`, at most TWO at a time (the machine has two
cores), each writing a `.done` file at its end; wait with one `sleep` of a few minutes in a single command instead
of looking often. Keep what you print small: send tables to files and print counts and the few rows that matter;
never print a whole `.json`. If you find you have used about three quarters of your working memory, stop starting new
things: write in PROGRESS.md exactly what is done, what is not, and the next command to run, SAVE, and report. A
second helper will go on from your notes, so they must be enough for that.

## Your report (your last message; the same text at the end of PROGRESS.md under "REPORT", then the word DONE)
- What you changed in the shape, piece by piece, and why (with the parameters of `gen10.py`); what you kept.
- The numbers for a to i above, each with the command that gave it and the file it is in.
- The sweep rows by outcome, before (helper B's version, from the table that is already there) and after (yours), per
  job; every row of yours that is still lost or stuck, with your reason for calling it plain danger or not.
- The solution: its jobs, where each is given, and its time. The longest survived fall.
- What you chose where the brief was silent, anything for the lead (rules or tools that look wrong), what you did NOT
  run or could not finish. Never claim a check you did not run.
