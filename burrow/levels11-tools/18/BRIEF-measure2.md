# Round 2 for the measuring helper: the same brief, a new shape
The worker chat took your findings: the level's ground changed (`gen18.py`, its comments say why; look once at `look_round2.png`). Your
tables of round 1 are in `round1/`. New numbers: wall between pit and hall x 210 to 240 (was 225 to 255); the ledge starts at x 414 (was
390); door x 438 (was 425); the crevasse's floor is now an ice slope, from y 425 at x 30 down to y 503 at x 152, then flat at y 507 to x 157;
the pit has a step at x 157 to 182, y 553; a stair begun on the slope stands up to 115 over the crevasse's foot, so look for it in
column 156 from F - 130 to F (see `stands` in `build2.mjs`); the roof over the shelf is 44 up with icicles down to 20. The same:
shelf y 330, edges 157 and 422, F 507, A 615, B 607, G 535, the tray, the solution.
Already measured on it by the worker chat (do not repeat): `build2.mjs` (Build in the crevasse and the pit), `shelf2.mjs` and `edge.mjs` (every
Build on the shelf refused), `pit2.mjs` (where a Tunnel is taken: only in the hall, walking left), `first.mjs`.

Do again on this ground, adapting your scripts, ONE long process at a time (another helper uses the other core), push after each part:
1. The sweep with --all --spare (sweep.txt, sweep.json) and the table by outcome; only the KINDS of stuck/lost rows, each with a count and
   a verdict. Say how many stuck/lost rows come from a Build, and where.
2. ae18: a to e, at 30 frames a second and the counts at 60. For e as before (one extra or moved Build, Tunnel or Glide on every walker at
   every 3rd frame): any lemming lost anywhere but over a bare edge is a fault.
3. The solver (8000 sims) and your `skip.mjs`: full tray 40,000 games, and each tray with one job less (Guard 1; Glide 1; Tunnel 0;
   Build 0) 25,000 games.
4. Fuzz: seeds 13, 59, 17, 71, 1000 games each.
5. The longest fall survived in the demo's game, and the longest over all Builds from x 30 to 151 (it must stay under 175 with room).
Stop past about 90,000 more tokens. Report in under 450 words: the table, a to e in numbers, the searches, the fuzz, anything NOT FAIR
with its replay, what you did not run.
