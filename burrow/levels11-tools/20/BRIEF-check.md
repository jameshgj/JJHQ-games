# Independent check of Level 20, "Last Light" (`last-light`), of the phone game Critter Escape

You built none of it. Trust no number below: they are claims to test, with scripts of your own on the real rules
(`/home/claude/work/critter/engine/rules.js`; how the tests drive it: `tests/lib/run.mjs`). Nobody can be asked anything.

READ, in this order, no more than you need: (1) in `/home/claude/studio/burrow/PLAN-LEVELS-11-20-briefs.md` the section "## Step L" (what
a good level is; the table's row 20) and, in `PLAN-LEVELS-6-10-briefs.md` beside it, the paragraph that begins "The judge is" and points a to
e of "## Step 2b"; (2) the level: `/home/claude/work/critter/levels/last-light/` (`sketch.png` FIRST, before the solution: see part 1;
then `mask.png`, `level.json`, `demo.js`); (3) the rules engine, as you need it. The builder's scripts are in
`/home/claude/studio/burrow/levels11-tools/20/`: you may read `gen20.py` for the shape's numbers; do not use its measuring scripts for
your verdicts. In `demo.js` and `geo.json` x counts from the burrow's side (480 minus the picture's x), since the level runs right to left.

WHAT TO DO
1. AS A FIRST-TIME PLAYER. Look only at `start.jpg` and the tray (Guard 2, Dig 1, Tunnel 2, Slant 1, Glide 1, Build 2; 8 of 10 must
   get home) before you read how it is solved. You are an adult who has played the nineteen levels before. Write down what you would try
   first, second and third, then play those out with a script. What happens: stuck, turned back, or killed by surprise? After which try
   would you know why it failed? Could you find the real order from the picture?
2. CAN THE IDEA BE SKIPPED? The idea: one scout with the glider goes ahead and opens the way from below; the hollow, not a Guard, holds the
   band; both Guards are for the two drops on the way home (the deep one in the ice room, the well in the last room). Claims: every one of
   the nine jobs is needed; after a Guard given up in the run nobody gets eight home; nobody can do the scout's work from the hollow. Think as
   a clever player who wants to cheat: a builder as a wall for ten seconds, a twig laid over an edge, a guard sent walking and what it does then, a
   job given to one in mid-tunnel, a digger and a tunneller on the same ground, a guard on the shelf or in the slope, the glider given to one in the
   hollow, two ideas at once. Search by script from the real solution with jobs taken away or moved (tests/solve.mjs cannot send a guard
   walking: yours must). A win with 8 or more that skips the idea is the most valuable thing you can find.
3. POINTS a TO e, measured yourself. Claims: no taps, first death 15 s after the first one is out; the Dig by the 2nd lemming ten home (last
   chance 8.2 s), by the 3rd nine, by the 4th eight; the first Guard given to the scout anywhere on the ice room's floor ten home, and if the
   scout is let go (it floats home), to the 1st of the band ten, 2nd nine, 3rd eight; the second Guard to the first one down in the last room ten
   (about 99 in 100 tries), 2nd nine, 3rd eight; opening the hollow before the scout's second stair stands loses nobody: they sit in the ice
   pit, stuck. There is no spare Guard by design (row 20): a wrong Guard means starting again. Is that plain and fair when it happens?
4. TEN TAPS OF YOUR OWN INVENTION a few units or a second off the sensible places, for each of Dig, Build, Build, Tunnel, Tunnel, Slant: does any
   tap a fair player could make lose lemmings or waste a job without warning? Claims: every Build given to the scout on the rocks is either
   refused or brings ten home; a Slant is taken only going up the snow bank; a Tunnel on the ledge or in the hollow is taken only the right way.
5. ANYTHING ELSE that looks wrong: someone in mid-air or in the ground, a lemming that can get nowhere though no job was wasted, an
   ending that never comes, a demo that hangs by a thread (try it at 1/60 and 1/20 s steps, and with every tap 0.3 and 1 s late).

RULES. Write only under `/home/claude/work/out/level20/check/` (scratch) and your report
`/home/claude/studio/burrow/levels11-tools/20/check/REPORT.md` with your scripts beside it. Change nothing else: not the level, the rules, the
tests or the builder's files; no git, no network, no other helpers, nothing published, no message to anyone. The machine has two cores and two
background runs (`tests/solve.mjs`, `skip.mjs`) may still be going: run one heavy thing at a time, in the background with a log, and look no more
often than every few minutes. A play costs about 30 ms. Aim under 130,000 tokens: parts 2 and 4 matter most.

REPORT, under 90 lines: first line FAIR or NOT FAIR (why, in one line). Then part by part: what you ran (counts), what you found, each fault with a
command that replays it, each claim PASS or MISS with your number. Say what you did not check. Your final message: the first line and the faults only.
