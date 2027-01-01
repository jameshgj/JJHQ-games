# Check 5: the five rules changes of 31 Dec (rules checked: after_B.js = engine/rules.js, compared again at the end: same)
All commands from /home/claude/work/out/check5 . v/r0 = before all five, r3 = 1 to 3, rA = with 4, rB = with 5.
1 fuzz bookkeeping: PASS. 2 tunnel floor: PASS with advice. 3 brink: PASS with advice. 4 wave: PASS. 5 ice under stairs: PASS with advice.

## Own solutions (p1.mjs)
Ten levels, 4 timings (film, 1/30, 1/60, .05): all ten home; events, times, ground, end time the same r0 to rB; only who waves (and the words) differs.
## 1
Old-rules-broken-on-purpose runs (mut.mjs long-way-round 307 150): sliver tunnels new 59 games, old check 49; old floor 4 v 0; no reach back 5 v 0. Pieces cut alone (mut2run.mjs home-before-dark 307 100): 24 v 22.
## 2
- p2o.mjs 0 2000: a tunnel begun on a thin floor or stair = the old rules on the same floor made thick: 1105 of 1108; 3 refused (the thickened floor there is the artefact).
- p2.mjs r0 r3 (3100 random worlds): never over nothing, never spent for nothing (one worker); Slant identical in 8447 taken.
- ADVICE a: two workers on one thin floor. Tunnel now starts at once where it used to walk to the wall first; if a digger breaks that floor, it is spent with nothing cut (before: handed back).
  `node trace.mjs new two-ways-down 10100401 3 14.6 14.8` and `old`. Net it is better: same 4000 games (Levels 8, 10), wasted jobs 143 games old, 110 new (60 cured, 27 new).
- ADVICE b: words. A Tunnel refused on a stair says "There is nothing there to dig." more often than before (L9, build 180: 139 v 103 of 861 offers); TAPS 2.7 "R1, R3" says it should be "No wall ahead to tunnel."
## 3
- Natural walkers, every frame of the last 5 units, 3 frame times (p3n.mjs LEVEL): not ten home: L7 144 of 375 -> 0; L9 148 -> 0; L10 148 -> 0. The "one lost row" is not reachable: x 241.0 to 241.25 (L7 358.0 to 358.2) is open air, where a walker is already falling; only a lemming put there by a test can build there (p3s.mjs).
- Real levels, 4974 places (p3r.mjs LEVEL): holes 655 -> 0, no Build newly refused or newly taken. Random worlds (p3.mjs 1000 1200): 926 -> 0, two newly refused, both under a low roof, rightly.
- Never under the builder's own feet, never stair over ground, far end never moved.
- By design, seen: at 20 of those places (L9 10, L10 10) followers who used to drop safely through the hole now walk the stair to its end and off it.
- ADVICE c: `node j.mjs level1 21100059`: Build taken, a neighbour's tunnel cuts the ground under the builder before the first piece, no room to reach back: spent, nothing laid (before: a piece laid in the air). 1 game of 20000. build() should hand the Build back when the first piece cannot be laid.
- Old, not from this: a thin roof low over the first piece still leaves a hole (p3.mjs 168 1, made-up world).
## 4
p4b.mjs: 4000 random arrivals (994 with others in the same step, 1014 with too few, 1451 waver last out, 413 finished early): 0 wrong (old rules 2424). p4.mjs, ten levels with 0 to 3 lost: always arrival 8; none with 7; every level ends.
## 5
- p5.mjs 0 500: 6435 offers in random worlds: ice cut 0 (old 92); always as the old rules on ground never marked as wood.
- px.sh: one extra job to every walker by the stair, every .4 s: L9 (5 build places), L10 (8): nobody lost (before: 1 and 20 taps); ice cut 0 (before up to 73 a run). L7: digs and slants lose lemmings as before (the level does not give those jobs).
- sl9.mjs: every half unit of 21 real stairs: no ice cut.
- ADVICE d: a Dig on a stair near ice is now taken, walks a few units aside and is handed back with "It never reached the spot", where R1 wants a refusal: `node gb.mjs`: L9 28 of 28 taken, L10 60 of 60, L7 14 of 104 (before 1, 15, 14). Nothing is spent, nobody lost. clearSpot() should offer a spot only if bite() there is 'cut'.
- Old, not from this: a Slant at the very end of a stair can be spent for nothing (c317.mjs, all versions, made-up world).
## Fuzz, seeds 101 and 211, 1000 games a level, ten levels (fuzz.sh, logs/fj_*)
243 of 20000 failed. 241 "a spent Dig, Tunnel or Slant removed no ground", each with another worker cutting within 20 units since the tap (sorted by script, one traced by hand); 1 is advice c; 1 (level1 21100581, stair pieces with no ground) fails on the old rules too, not traced. 213 of the 243 also fail on the old rules. `node j.mjs LEVEL SEED`. So "0 failed" is not to be had on these seeds.
## Not tried
The page and browser; two extra taps in one game on purpose (only fuzz); rules_fair and the sweeps (the builder's); Level 6 and 5 with extra taps on the stair; the builder's chain was still running.
