# Round 2 for the independent checker: your faults were mended; try to break it again
Your report of round 1 was taken as it stands. What changed (`gen18.py`, its first lines; look at `look_round3.png`):
- Fault 3, second half (the Build wasted on the pit's step): an ice rim, 16 high, stands at the crevasse's foot (x 158 to 166). The left scout
  can no longer walk into the pit: he paces on the slope until he is given the Build, however long that takes. Every stair the slope
  allows is meant to pass over the rim.
- Faults 1 and 2 (a left Guard too early, or on the wrong one): one spare Guard, so the tray is Guard 3, Glide 2, Tunnel 1, Build 1. The claim
  is that every Guard slip now has a way back: a Guard too early, the third one at the left edge; a Guard on a scout, put another
  Guard behind him and send him walking: he turns at it and goes on over his edge; both Guards before the left scout has gone, send the
  left one walking as the next comes, Glide to that one, the third Guard to the one after.
- The left drop is 180 (was 177); all below the shelf is 3 lower: crevasse's foot y 510, pit's step 556, pit's floor 618, hall and door 610,
  ledge 538.
- Fault 3, first half (the right scout passes the plug once): no shape was found that turns him back and lets the band through, since both
  walk the same way on the same floor. He can be given the Tunnel for 7.8 s. Say whether you accept that, and why or why not.

Your job, in this order, on the live files as they are now, with your own scripts (adapt those in `check/`; one heavy process at a time):
1. Your faults 1, 2 and 3 replayed on the new ground: what happens, and do YOUR OWN ways back work (play them as a player would, not with the
   builder's timings: early, late, sloppy)? Over how many seconds?
2. The rim: a Build at every place and on any pass; can anybody be trapped between rim and slope, on the stair, on the rim or under it; does
   anybody die on the way down; at 20, 30, 60 and 120 steps a second.
3. Does the third Guard open a way round the idea (fewer than two gliders, no stair, no tunnel)? Think, then search again with the new tray.
4. Play it once more as a first-time player with the new tray: the three things most likely tried first, what happens, can it still be won?
5. Anything the changes broke: strays of every job everywhere, and your ten taps again.
Report in under 450 words: PASS or MISS first; each old fault: cured, answered (a way back) or open; new faults with replays; numbers; what
you did not run. Stop past about 90,000 more tokens.
