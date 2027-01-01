start 17:23:18: reading
17:3x: snap/ = copy of game with after_B rules; v/ rule versions r0 (before all) r3 (1-3) rA rB; fuzz.sh running detached -> logs/fuzz_*; next: lib.mjs + p1 (own solutions) p2 tunnel p3 brink p4 wave p5 ice
p1 done: own solutions identical r0..rB save waver (logs/p1.txt)
p4 done: PASS (4000 random arrivals, 0 bad; p4b.mjs). p2 (world.mjs random worlds) in hand; slant r0=r3 no diffs in 1659; writing p2o oracle (r3 on thin floor = r0 on thickened floor)
p2, p2o done: tunnel on thin floor/stair = thick floor in 1105 of 1108 (3 rightly refused); slant r0=r3 in 6788. next: px.mjs extra taps on L7 9 10
p3.mjs (brink) written; px.sh (extra taps, r0 and rB) detached -> logs/px.txt, px.done; it stops/continues my fuzz. j.mjs replays a fuzz seed under both rules.
Found: fuzz fails "removed no ground" = two workers on one ground, same on old rules (dig-down 3, stand-guard 34)
p3.mjs 400 worlds: holes filled (309 -> 0 save one thin-roof case seed 168 same on old rules); p3s.mjs: good window L7 355.95->357.95, L9/L10 238.95->240.95; x 241.0+ only by teleport (open column). p3n.mjs = natural walkers
p5.mjs 500 worlds: 0 ice cut, equals oracle always; slant at stair end spent for nothing (seed 317) = old fault on all versions (c317.mjs)
px done (logs/px.txt): L9, L10 no extra tap loses anybody on rB (r0: L9 1, L10 20), ice cut 0 (r0 15-73 a run); taken tunnels same number. L7 dig/slant losses same old/new (jobs not on that level).
words: Tunnel refused on a stair says 'nothing' more often than before; TAPS 2.7 'R1, R3' wants noWall -> advice.
mut.mjs (change 1 broken-rules runs) running -> long-way-round done: new catches 59, old 49 (tenthSliver)
fuzz.sh restarted with the judge copy fuzz_j.mjs (same checks, prints each failing seed + whether others cut there) -> logs/fj_*; afterwards replay failing seeds with j.mjs
p3r.mjs real levels (4974 places): old hole 655 -> new 0, no answer changed; "loses more" 10 on L9 and 10 on L10 being looked at. p3b 1200 worlds: 926 -> 0, 2 taken->noRoom (both right: low roof). fuzz fj_ running
gb.mjs: change 5 ADVICE: Dig on a stair near ice is taken, walks aside (clearSpot finds a spot with only stair pieces) and is handed back "It never reached the spot": rB L9 28/28, L10 60/60, L7 14/104 (r0 1, 15, 14). Cost nothing. Cure: clearSpot should ask bite()==='cut' at the spot.
sl9.mjs: ice cut 0 on rB on real stairs. Remaining: wait fuzz fj_, replay failures old/new (j.mjs), mutation aloneCuts2, REPORT.md, DONE
17:58 resumed after a restart; fuzz.sh survived, seed 101 nearly done
fuzz done; replaying failures old/new -> logs/replay.txt
243 failing games of 20000; all 'others cut there' but level1 21100059 (Build laid no piece) and 21100581 (stair pieces no ground). 30 pass on old rules -> judging
Judged 10100401 two-ways-down: real small side effect of change 2: on a thin floor being dug through by another, the Tunnel now starts at once (old: walked to wall, given back on fall) -> spent, nothing cut. 28ish new-only of 243; level1 21100059 (Build) being traced; j0 totals for two-ways-down/home-before-dark seed 101+211 -> logs/old_*
21100059 judged: Build taken, neighbour's tunnel cuts ground beneath before 1st piece, new roomAtFoot refuses -> Build spent, no piece (build() never hands back at q 0; old laid a piece in the air)
REPORT written
