# Level 12 "Blue Ice", round 2: independent check (1 Jan 2027, final ground)

## Verdict: NOT READY as it stands, by ONE NUMBER: give four Tunnels, not three. The ground itself needs no change.
The eight targets pass. The change is for a dead end that the targets did not ask about: two ordinary slips with the Tunnel
(a second tap at wall 1, then once into decoy B) end the level, and the game never says so.
Level and rules files: md5 the same before and after this check.

## The eight targets
| # | claim | designer | mine | verdict |
|---|---|---|---|---|
| 1 | ten home | 10 home, 77.1 s | 10 home, 0 lost, 77.095 s | PASS |
| 2 | know-nothing tapper, 1 a second (<20%) | 2.8% | 2.8% and 2.9% (two seeds, 1,000 games each) | PASS |
| 2 | the same, 1 per 4 s (<10%) | 5.6% | 7.5% and 4.7% (the same) | PASS |
| 3 | knows the idea, 8 off, re-taps 3 in 10 (>=95%) | 99.6% | 99.5% (1,000 games, new seed); through the page's own tap rule 100% (400 games) | PASS |
| 4 | one stray job: dead ends only at A and C | 0 elsewhere | 126,357 tried, 31,109 taken, 4,201 unfinishable: 174 cut A, 4,027 cut C, 0 elsewhere | PASS |
| 5 | idea cannot be skipped | mask + solver | mask: close any of the five and the door is cut off; no decoy room leads anywhere. 4,000 random games: nobody home before five openings, never under 5 jobs | PASS (solve.mjs not re-run: it writes into tests/reports) |
| 6 | nobody lost, longest fall 130 | 0, 130 | 4,000 random games: 0 lost, 130, no water. 1,500 more with gap 2 and C cut at random: 0 lost, 130 | PASS |
| 7 | sweep | 126 stuck rows | re-run: same table line for line | PASS (rows not replayed one by one; item 4 covers single strays) |
| 8 | fuzz | 13, 59, 17, 71: 0 failed | seeds 314 and 8086: 0 failed | PASS (theirs not re-run) |

The one-stray search is the same search as the designer's, with my own test of which snow was cut; hence the equal totals.

## Item 4. One stray job
"Cannot be finished" means: not with all ten home.
- Decoy A, floor y 300: Dig with the lemming at x 54 to 79, Slant at x 55 to 77. Nearest real opening 140 (gap 2, through the floor).
- Decoy C, floor y 560: Dig at x 116 to 142, Slant at x 116 to 141. Nearest real opening 120.
- Decoy B: 7,315 taken, all can still be finished. Nearest real opening 111.
- Smallest distance 111: PASS (45 asked). Side to side C's gap is only 10 from gap 2, but it is a floor lower.
- The openings refuse cleanly: a Dig 1 or 2 units outside A or C is refused and kept.

AIMING at a real opening, up to 12 off in x and y, through the page's own rule (30 px reach), every 0.33 s, at every stage:
- 0 of 15,075 taps (misses and refusals counted) landed in A or C, and 0 stranded the level.
- Decoy B, yes: of 1,259 Tunnels taken at wall 2, 629 (half) went to B. The cause is the way the lemming faces, not the distance:
  tap one at wall 2 that has just turned back and it walks off and cuts the other white wall. Once costs only the spare Tunnel.

## Item 6. Two stray jobs
Random pairs, A and C left out: 87 of 360 (24%) cannot be finished, an exact split:
| pair | unfinishable |
|---|---|
| two Dig/Slant wasted at real gaps | 66 of 66 (as in round 1) |
| one Tunnel at wall 1 and one into B | 21 of 21 |
| one Tunnel and one Dig/Slant, any places | 0 of 273 |
With A and C let in: 189 of 253 (75%), because one tap there is enough.

Two Dig/Slant is careless: a second dig on a gap already open. Tunnel + B is NOT careless: each half is a natural slip.
How easy after B:
- B already open: a further Tunnel cannot be wasted. Facing left it is refused (2,649 of 2,649), facing right it opens wall 2.
- B still being cut: a second Tunnel on a lemming facing left strands in 87 of 197. A player who goes into B and taps again
  0.5 to 3 s later: stranded in 30 of 200 (15%).
- A second tap at wall 1 (taken and wasted 138 times out of 138 there), then B once: stranded in 185 of 200 (93%).
Round 1 took three Tunnels at one wall to do this. Decoy B spends the very spare that forgave the double tap.
And it is SILENT. The stuck flag comes after about 31 s, but the card waits until nothing can be given (S1, 1b), and a Dig can
always be given at decoy C. In 30 such games the card never came in 240 s. The player sits there, or digs C and is told then.

A FOURTH TUNNEL ends it (measured): 0 of 200 and 0 of 200 in the two cases above. The tapper wins 4.3% (1 a second) and 5.7%
(1 per 4 s), against 2.3% and 5.3% in the same 600-game runs with three. It makes nothing easier that should be hard.

## Item 7. My taps (all in taps2.log)
| # | tap | what happens | fair? |
|---|---|---|---|
| 1 | Dig at A, x 60, 2 s in | all ten end in the sealed room; card after 27 s | hard but fair, see 8 |
| 2 | Dig at A's far end, x 79 | the same, but card only after 55 s: some have walked past and must come back first | fair, slow to say so |
| 3 | Dig at x 81, just past A | refused, kept | fair |
| 4 | Slant at x 76, late on A's white | refused, kept | fair |
| 5 | Dig at C, x 141, just after landing from gap 2 | sealed room; card after 27 s | fair: the room shows |
| 6 | Dig at x 143, right of C | refused, kept | fair |
| 7 | Dig at C after wall 2 is open | the band is still lost to C; card after 27 s | fair |
| 8 | Tunnel facing left just after landing (x 150) | goes into B; ten can still get home | fair |
| 9 | Tunnel left again once B is open | refused, kept | fair |
| 10 | Tunnel from inside B, facing right | walks out and opens wall 2 | fair, kind |
| 11 | Dig at gap 1's last unit, x 395 | taken, opens | fair |
| 12 | Dig, Tunnel, Slant inside room A or C | all refused, kept | fair |
| 13 | second Tunnel at B while it is being cut | 87 of 197 end the level, silently | NOT fair with three Tunnels |

## Item 8. A first-time player, from sketch.png (my reading; no person played)
First try: decoy A. It is the first white, 30 units from the burrow, and the whole band walks over it in the first 15 s.
Then the far gap, then the white wall, then the next gap. In the second room they meet C, B and wall 2 together.
Fair lesson or cheap trick? A FAIR LESSON, just. For it: the room is in full view before the tap; its walls and floor are blue all
round and it has no door; nobody dies; it costs under 10 s of play; the next gap is in the same view. Against it: it ends the level
with one tap on exactly what the level teaches ("white gives way"), so most first games will end there. That is right for a level
meant to be a step harder than 11, and only if the picture is honest (below).
Can the dead ends be SEEN? A: yes. C: yes, the blue wall between its room and the door's room is plain, though it is the subtle one.
B: yes, one white wall and no other way out.
One fault in the flat picture: every room floor has a pale, nearly white strip along it, in A and C too. A child can take it for
snow and think A has a way on.
After falling in, is it plain? Yes: ten lemmings pace a closed blue box and every job is refused with "Ice and stone cannot be dug."
The card "No way on from here. / Start again" comes 26 to 28 s after the tap as a rule, 55 s at worst seen.
Simulated player who digs any white at random: 4% win; one who has learnt A: 7%; one who has learnt A and C: 100% (500 games each).
So it is won by looking, or on about the third game by learning. That is the level the table asks for.

## Changes
REQUIRED
1. Tunnel 3 -> 4 in `jobs` (blueprint.json, and level.json as built). Then run again sim, sweep, the one-stray search and the fuzz:
   with four Tunnels I measured only the tapper and the two dead-end cases.
REQUIRED OF THE PICTURE TO COME
2. Floors of all rooms blue right up to the walking surface, above all in the sealed rooms of A and C: no white strip.
3. The blue wall between C's room and the door's room (x 200 to 218) and the walls of A must read as ice at phone size.
NOT REQUIRED
- The designer's new words for the lost hint: hints are not shown anywhere (TAPS.md W2), so nothing turns on them.

## Limits
Simulated players only. No page or phone test, no solver run. "Card" times are from the rules and `whatif.js`, run as the page asks them.
