# Level 12 "Blue Ice", second round: decoys (final ground, built into levels/blue-ice)

## What was added (x ranges in level units; all gaps 26 wide, same lid as the real ones)
- Decoy A (hard): gap in the top ice x 54..80. Sealed room under it x 10..92, floor 430 (130 down), ice all round.
- Decoy B (soft): white wall x 76..108 (32 wide, as the real ones) in the middle floor; blind room x 12..76 behind it. Band goes in and out.
- Decoy C (hard): gap in the middle floor x 116..142; sealed room under it x 108..200, floor 690 (130 down).
Three, the limit. With A and B only, the know-nothing tapper still won 17.0% (1 a second) and 15.7% (1 per 4 s, target under 10%).

## Changed from the brief, and why
- Burrow 84 -> 24. The band never walks left of its burrow, and rooms fill the whole top floor right of it.
- Door 104 -> 244 and the last room narrowed to x 218..420, to make room for decoy C. Solution time 85.6 -> 77.1 s.
- Middle-left room narrowed (now x 108..262, was 60..262) for the blind room. Ice reaches the picture's left edge in the top two floors.
- One buried white pocket moved from (105, third floor) to (322, third floor): decoy C is where it was. All three pockets stay.
- C's gap is at 116, not further right, so that its shaft is well clear of the fall from the second real gap.
- Five openings, demo.js, tray: unchanged.

## The eight targets
1. sim: 10 home, 0 lost, 77.1 s, demo.js unchanged.
2. Know-nothing tapper, 1,000 games each (tap.txt): 0.5 s 1.3%, 1 s 2.8% (target <20), 2 s 5.6%, 4 s 5.6% (target <10).
3. Aim 8 units off, re-tap 3 in 10, 1,000 games (clumsy.txt): 99.6% (target >=95). Aim 3: 99.9%; aim 15: 99.4%; always re-tapping at 8: 99.2%.
4. One stray job (one.txt; 126,357 tried, 31,109 taken): cannot finish outside a decoy: 0. At decoys:
   A: Dig/Slant, lemming x 55..78 on the surface (y 300), nearest real opening 149.
   C: Dig/Slant, x 116..142 on the middle floor (y 560), nearest real opening 120.
   B: 7,315 taken, 0 cannot finish.
5. Mask (topo.txt): close any one of the five and the door is cut off; all decoys open with the five closed reaches only the surface and A;
   no decoy room leads anywhere else. Solver, 20,000 games (solve.txt): 6 job sets win, cheapest 5 jobs, none with fewer.
   Random games: nobody home before five openings.
   Opening to opening, rectangle to rectangle: A 140, B 111, C 120 (all over 45). C's gap is only 10 to the side of gap 2, but 120 below it.
6. 4,000 random games (loss.txt): 0 lost, longest landing 130. stack.mjs (gap2 opened 14 ways, then C cut at every moment, 2,871 runs): 0 lost, 130.
7. Sweep (sweep.txt, sweep.json), 126 stuck rows, replayed (rows.txt):
   decoy A 20 rows (no way back; for 6 the sweep says the real gap dug at once still wins), decoy C 18 (no way back),
   decoy B 32 (all finish ten home), no decoy 56 (all finish ten home; 10 of them the sweep calls "spare 0" at gap 1
   because it only retries Dig; a Slant does it). No row without a decoy is without a way back. Nobody lost in any row.
8. Fuzz, 1,000 games each, seeds 13, 59, 17, 71: 0 failed. ("lost 23 to 43" in those files are games ended with too few home, as in round 1.)

## Other things measured
decoys.txt: at A and C all ten follow in, 0 hurt, the game says stuck after 26 to 28 s. At B all ten walk in and out again.
Solver late taps: tightest the Slant, safe to 0.5 s late (as before); late player 1 s: 69%, 2 s: 5%.

## For the lead
- The lost hint ("Dig and tunnel only where the snow shows white") now also describes the decoys. Suggest
  "...only where the white goes right through to somewhere." Not changed (blueprint text is in gen.py).
- After decoy B the spare Tunnel is gone, so one more wasted Tunnel ends the level (follows from the counts).
- The picture must show the three sealed rooms plainly without white in walls or floor, and blue floors up to the walking surface.

## Not done
No independent check of this ground. No page or phone test, no pack, no path-traced picture. Two stray jobs not re-measured.
No rules, test, tool or other level changed. tests/solve.mjs rewrote tests/reports/blue-ice.json. No git.
