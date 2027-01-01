# Step 6b, round 2 (Opus, 31 Dec, 11:05): Levels 7, 8 and 9. The checker's report, kept for the designers.

Level 7 Hold the Line: PASS, FAIR. Level 8 Two Ways Down: PASS, FAIR, trap 8.1 closed, one small mend advised (8.2).
Level 9 The Long Way Round: MISS, three narrow traps (9.1, 9.2, 9.3), each a small shape edit; all three cures worked on
the checker's copy in `check4/cured/` (demo still ten home in 79.829 s; every first Build from x 163 to 238.9 passes; 9.2
and 9.3 gone; point c unchanged; the full sweep and the fuzz were NOT re-run on that copy).

8.2 (Level 8): of 179 places over the ice (x 150 to 328), 53 refuse and keep a Dig and 126 spend it on 2 to 4 units of
snow, with the same words (`second8.mjs`); there is one spare Dig, so two such taps strand all ten alive (`two8.txt`).
Cure tried: bring the ice flush up to the floor over x 150 to 334: 0 spent, 179 refused and kept, the good stretch
(x 33 to 149) unchanged, demo still ten.
9.1 (Level 9): a first Build at x 234.0 to 234.9 gives 0 home (233 and 235 give ten): the last piece stops one unit short
of the far ice step, so the bridge looks finished (`fine.mjs`, `trace.mjs`). The designer's "x 224 can end with 0" case is
the same fault (`c224c.mjs`). Cure tried: an ice toe at x 270 to 276, y 352 to 366.
9.2 (Level 9): a right-facing spare Build on the far bank at x 308, 318 or 328 (each about a unit wide; 328 is on the
first lemming's path) puts a stair against the tunnel wall, every lemming arrives high and meets the ice, and no Tunnel is
taken (`wall9.mjs`, `wall9b.mjs`). Cure tried: raise the underside of the ice in that wall from y 339 to 330.
9.3 (Level 9): a left-facing spare Build at six places, each 2 to 3 units wide, between x 181 and 233 (30 of 309 positions)
gives 0 home: the stair ends flush at the wall above the door (`door9.mjs`, `door9b.mjs`). Cure tried: lower the roof to
y 576 over x 96 to 170.
Shared small fault on Levels 7 and 9, a rules matter and not a miss: a Build in the last 2 units before the water (x 356.2
and up on Level 7, x 239 and up on Level 9) leaves a gap of 1 to 3 units at the stair's foot and the band drowns. Cure
is in the rules: the first piece should start under the builder's feet.
Cheap win on Level 9 (small): one Build at x 235 to 238.9 passes with 8 home and no Guard (about 0.17 s wide); no two-Build
game without a Guard reached ten (0 of 1,034).
Level 7 numbers: first death 6.67 s after the first one comes out; Guard on the first back 10 home (x 210 to 57), second 9,
third 8, fourth 6 or 7; every first Build from x 282.2 to 356 gives ten (every 0.1 unit); 7.3 cured (0 bad of 226);
no-Guard wins 54 of 860 second Builds, always 8 or 9 home.
Not run by the checker: the fuzz and solve.mjs; the page; Level 10.
