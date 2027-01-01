# Faults found by the Opus checker, 30 Dec 2026 (its scripts are in this folder). For the rules builder to mend.

Passed: R4, R5, R6; Turn Back's new shape; Stand Guard's new start; `rules_fair` 300 of 300; ten sims 10 home.

## Fault 1 (R2): a Build can still wall the band in
- Where: First Snow (`level1`), top gallery, a Build given to a right-walker at x 50 to 54, 103, 109, or 136 to 137 (9 of
  the 191 one-unit starts that count; the old engine boxed the band in at 75).
- What happens: walkers climb the stair, meet a dip in the roof, turn round ON the stair (at about (145,269), (195,275),
  (200,274), (249,270)), walk back down, and all ten stay behind it for good: from its low end a stair always makes a
  walker climb, so a stair that runs up into a low roof is a barrier.
- Cause as the checker read it: `stride()` has `if (on) return null`, and `build()` tests the roof only once per
  10-unit step.
- Scripts: `boxfine.mjs`, `shaftstair.mjs`.
- What the spec now says (TAPS R2, last two sentences): a walker on a stair that meets a roof too low to pass under does
  not turn round: it drops through the stair and walks on, the same way, along the ground beneath; and a builder stops
  laying when the next piece would leave no room for a lemming to stand under the roof.

## Fault 2 (R1 and R3): a job can be taken, spent, and remove nothing
- When stair pieces ("twigs") and ice are both in a Dig's, Tunnel's or Slant's first bite: `bite()` answers "stair" as
  soon as it has seen a twig in the box, but `carve()` refuses the whole box because of the ice.
- Mend as the checker suggests: a hard cell counts as "hard" unless an earlier box had already removed something.
- Scripts: `twigs.mjs` (6 cases on a made level), `tun0.mjs` (Dig Down, seed 15840, at (195,304)), `twiglive.mjs`,
  `twigwhy.mjs` (live job counts, 1500 random games a level: First Snow 8 digs of 3124 spent for nothing, Long Way Round
  6 of 98).

## Fault 3 (R1, widened in TAPS 2.4): spent for nothing at the edge and over a drop
- A Dig or Slant given at the very edge of the level is spent for nothing (First Snow: each lemming in about its first
  second, before about x 8; 29 times in 1500 random games). A Slant facing an open drop is spent for nothing.
- What the spec now says (TAPS R1): a Dig, Tunnel or Slant whose first bite could remove nothing is refused and not
  spent, whatever the reason: ice or stone ("Ice and stone cannot be dug."), the edge of the level ("That is the edge
  of the level."), or open air ("There is nothing there to dig.").

## Gaps in the fuzz (why 18,000 clean games missed faults 1 and 2)
- Nothing checks "no walker is turned round by a stair, or on one by a low roof".
- Nothing checks "a Dig, Tunnel or Slant that was spent removed something".
Add both.

## Tools
- `tests/sweep.mjs`, three changes: (1) give no moved job after the game has first said it is stuck, and print such a
  row as "not reached" (Stand Guard, Tunnel, left, x 340 was a Tunnel given at 33.6 s to the released guard);
  (2) mark a demo tap as used only if the rules accepted it, and print "demo could not go on" as its own outcome (a moved
  Glide goes to lemming 0, the demo's own glider for it is refused but marked used, so the demo's Dig never fires:
  `g1.mjs`); (3) a time-out gets its own word, not "stuck".
- `tools/blueprint.py`: rebuilding Stand Guard from its blueprint now changes 246 cells of `mask.bin` around the start
  (the organic pass holds still around the spawn, and the spawn moved from (220,300) to (220,431)). Let a blueprint name
  the still spot itself (`"pin": {"x": 220, "y": 300}`, used instead of the spawn when present), set it for stand-guard,
  and show that a rebuild of a COPY of stand-guard gives the identical `mask.bin`.
- `levels/home-before-dark/blueprint.json` still contains the word "lesson": reword.
