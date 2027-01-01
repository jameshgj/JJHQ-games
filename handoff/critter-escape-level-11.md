# Level 11, "Break the Fall" (folder break-the-fall): handoff note

## Changed from the table's row (read first)
- Tray and name as the table: Guard 1, Slant 2.
- The slope works BOTH ways: leftward from a lemming walking back from the Guard (x 209 to 300), or rightward from one
  walking in from well behind the burrow (x 6 to 165). The burrow is at x 170, right of that second stretch, so the
  first walk to the cliff cannot reach the cave.
- The Guard is NOT strictly needed (see "Solver"). Whether to accept that is the lead's call; I tried no shape against it.
- Ice added so that "too soon or too late" ends on ice and leaves a way back: an ice cap at the lip (x 300 to 380, a
  Slant there is refused and kept), an icy brow over the cave mouth (x 244 on), a frozen layer that is the cave floor
  (y 500 to 514, whole width of the cliff), ice down the face, a stone floor by the door.

## The shape
Cliff top y 380, face x 380, foot y 620 (a fall of 240). Cave x 126 to 380, y 460 to 500, open in the face. Drops: at most
40 from the slope's end into the cave, 120 from the cave mouth to the foot. Burrow 170,380; door 444,620.
Built by gen.py (writes blueprint.json) then tools/blueprint.py. start_flat.jpg is a copy of start.jpg.

## The idea, to tell a player after winning
The drop was too far to take in one go, but the cave half-way down cut it in two.
A slope from the cliff top into the cave gives everyone one short drop there and another to the door.
The guard at the edge kept them safe and sent them back to where the slope could begin.

## Solution (demo.js)
1. Guard on the first lemming near the edge (x about 350).
2. Slant on a lemming walking back, about x 260.
3. When everyone is down in the cave or home, tap the guard twice.
Ten home, 62.036 s (sim.mjs; --to-end the same).

## Sweep (sweep3.txt, sweep3.json), --all --spare
Guard: 42 tries, all 42 "all home".
Slant: 170 tries: all home 52, refused 32 (ice, or the level's edge), stuck 78, not reached 8, lost 0, pass-only 0.
Every stuck row is a slope that ends on ice with the spare still winning:
- rightward x 171-236: "spare ok" (other places for the second Slant win). Begun on the walk to the cliff: too late.
- rightward x 190-291 "early" and x 240-290: "spare demo". The same, nearer the lip.
- leftward x 9-205: "spare demo". Too soon on the way back: the slope stops on the frozen layer short of the cave.
Beyond the sweep (scan2.mjs): 130 wasted first slants (either way, every 5 units, with and without the Guard first),
a passing second Slant found after all 130.
Known small thing: a rightward Slant on the first lemming at about x 285, with no Guard, only scratches the snow (the ice
cap is 15 ahead) and holds nobody: they walk off as they would with no tap. At x 175 to 275 it loses nobody (first.mjs).

## Points a to e (ae.mjs, more.mjs)
a. Open cliff, lip in view, the door below.
b. No taps: first lemming out at 0.6 s, first death at 11.6 s.
c. Guard on lemming 1: 10 home; on lemming 2: 9; on lemming 3: 8; on lemming 4: 7. Each at every x from 171 to 379 (to the
   lip). Latest good tap 9.3 s / 9.8 s / 11.5 s after the first lemming is out.
d. Only one Guard, so there is no second-Guard answer to measure; no Guard position from 171 to 375 loses (sweep).
e. Face is ice above and below the cave mouth; no sweep row loses a lemming to a Slant. A spare Slant from the cave floor
   (67 spots) or the foot (13 spots) is refused ("hard") and kept, ten home.

## Solver (solve.txt, solve-report.json), --sims 20000
Three job sets win: slant x2; guard + slant; guard + slant x2. Every way down is through the cave (the face is ice), so no
win skips the idea. "slant x2" skips the GUARD: Slant on the first lemming as it comes out (ends on ice and pens the
band), then a second Slant on one walking back inside that pocket, which reaches the cave. No win with fewer jobs than 2.
No input: lost. All taps 1 s late: ten home; 200 sloppy runs at up to 2 s late: 67% pass.
Tapping about (random.mjs, 600 games): passes 8.5% (Turn Back, same test: 19.7%).

## Fuzz (fuzz.txt), 1000 games each
Seeds 13, 59, 17, 71: 0 failed on all four.

## A first-time player
Most likely taps Slant on a lemming walking toward the cliff. The slope runs down into ice and stops, or near the lip the
game says ice and stone cannot be dug. On the first lemming short of the ice this mostly loses nobody, and one Slant and
the Guard are left. Then: turn them, and start the slope on the way back.

## Not done
Step 6 (independent Opus check): the lead's. No picture, no pack, no page test. rules_fair not run (rules untouched).
Rules, tests and tools unchanged; none needs a change. solve.mjs writes tests/reports/break-the-fall.json by itself; I moved
it here (solve-report.json) so that I wrote nothing of the game outside the level's folder.

## The lead, 1 Jan 12:06
Built by a Sonnet helper in the lead chat (no branch). READY by its independent Opus check: `handoff/critter-escape-level-11-check.md`.
Correction from that check: the drop from the slope into the cave is 50 to 51, not "at most 40" (harmless).
Accepted as they are: two Slants can stand in for the Guard (the cave is still the only way down); the strip x 284 to 292 where a rightward Slant only scratches the snow (a Guard up to 10 s still brings ten home).
Scripts: `burrow/levels11-tools/11/` (the checker's in `check/`).
