# Second independent check of Level 20, "Last Light" (`last-light`), of the phone game Critter Escape: the mended shape

A first checker found the level NOT FAIR (`check/REPORT.md` in this folder: read it, it is short and good; its scripts are beside it). The
builder mended the shape. You built none of it and you are not the first checker. Is it fair NOW? Trust nothing: test with scripts of your
own, or the first checker's after reading them, on the real rules (`/home/claude/work/critter/engine/rules.js`).

What changed: (1) the run climbs from its patch of snow to a lip 66 units higher (y 264, not 330), so that no stair of the scout's can break the
fall from it: the hollow should be the only way down for the band, and no Dig or Tunnel can be left over; (2) the ice shelf reaches 8 units
beyond the bank's foot (a slope going down the bank should never be taken); (3) stone on the side wall by the door; (4) all of it 30 lower;
(5) the demo gives the second Guard to the foremost one, and its last release does not wait for anyone in the well.
The level: `/home/claude/work/critter/levels/last-light/` (`sketch.png` shows it and its solution). The builder's shape: `gen20.py`; numbers: `geo.json`
(there x counts from the burrow's side: 480 minus the picture's x). The standard: in `/home/claude/studio/burrow/PLAN-LEVELS-11-20-briefs.md` "## Step L"
and its table's row 20; in `PLAN-LEVELS-6-10-briefs.md` beside it the paragraph "The judge is".

1. THE IDEA AGAIN (most of your effort). The idea: the scout with the glider goes first and opens the way from below; the hollow, not a Guard,
   holds the band; both Guards are for the two drops on the way home. Try hard to get eight or more home otherwise, above all after a Guard
   given first up in the run (to the 1st, 2nd or 3rd; anywhere; sent walking at any time; the guard itself given the glider). Replay the first
   checker's `cheats.mjs`, `topguard.mjs`, `ends2.mjs` and the like on the new shape (their tap times may need moving: the walk and the falls
   changed), then search by script from the real solution with one job taken away or moved, guards sent walking included. Say how many plays.
2. THE NEW RUN: every job on every walker along the whole run, both ways, also beside a Guard and on the climb, its step and its lip: only the Glide, a
   Guard, and the Dig on the patch may be taken. Nobody may stick, turn for no reason, or fall through.
3. ONE WRONG TAP anywhere, every job, every walker, along the whole solution: does any tap a fair player could make LOSE lemmings or waste a job
   without warning? Known and accepted by the builder: the Dig by the very first one (all sit in the hollow, stuck); the hollow opened before the
   second stair stands (they live, in the ice pit, stuck); the glider given to one already in the hollow; any wrong Guard (no spare by design);
   a Guard given in the fifth of a second in which it lands where the others will land. Anything else is a fault. Is one of these not acceptable to you? Say so.
4. THE DEMO: ten home in `node tests/sim.mjs last-light` (run in `/home/claude/work/critter`) and at 1/20, 1/25, 1/30, 1/50, 1/60 s steps; the level's longest survived fall.

RULES. Write only under `/home/claude/work/out/level20/check2/` (scratch) and `/home/claude/studio/burrow/levels11-tools/20/check2/` (REPORT.md and your scripts).
Change nothing else; no git at all, no network, no other helpers, nothing published, no message to anyone. Two cores: one heavy thing at a time, in the
background with a log, looked at every few minutes, each search with a time limit of its own (ten minutes at most). A play costs about 30 ms.
Aim under 90,000 tokens and one hour. REPORT.md under 60 lines: first line FAIR or NOT FAIR and why; then per part what you ran (counts), what you
found, each fault with a command that replays it; what you did not check. Your final message: that first line and the faults only.
