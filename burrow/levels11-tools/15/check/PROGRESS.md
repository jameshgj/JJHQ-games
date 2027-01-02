# Progress of the independent check of Level 15 (Opus helper)
Own harness: `lib.mjs` (clone, tap, run on engine/rules.js). Ground in letters: `ascii.py x0 x1 y0 y1 [sx sy]`.
- FOUND, claim 1: a pass (8 home) with no pit. Build to the first lemming at x 382.1 to 383 (the last unit before the water, 3 frames), then the
  second Build over the gap. `node skip_last_unit.mjs`. Found by `claim1_onebuild.mjs` (every lemming, every frame, one Build).
- First look's three tries played: `look3.mjs`, output `out_look3.txt`. First: 3 lost in the shaft, 7 in the gap. Second: nobody lost, 3 in the pit, 7 in the gap. Third: 10 home.
  A stair over the shaft (wrong idea) closes it from some starts only: from 75 and 60 a slot of some units stays open at the far wall and the three die in it.
- Claim 3, jobs at every standing place (`places.mjs`, `out_places.txt`): Dig only on the patch x 96 to 136 (steps aside at its edges), Tunnel nowhere on the untouched
  ground a walker reaches. Build: refused right-facing from the burrow to the shore and in chute 2 above x 343; but TAKEN left-facing at the burrow (198 to 216), at the
  top of chute 1 (222 to 232), on the last 13 units of chute 2 (330 to 343), and inside the gap (right-facing 233 to 253, left-facing 249 to 268).
- Point c, coarse grid (`grid_c.mjs 0 3 4 12`): first back 10, second 9 (two plays 8), third 8, when the second Build is given to whoever leads in the cellar.
  Fine grid running: `grid_c.mjs 0 3 1 2 > out_grid0.txt`.
- Point c, fine grid done (10,480 plays, `out_grid0.txt`): first back 10 home in all 3,520; second 9 in 3,458, 8 in 62 (dig at x 96.7 to 101.7); third 8 in all 3,440. PASS.
- FOUND (gap 1): `leader.mjs`, `out_leader.txt`: in the cellar lemmings 0 and 4 walk 2 to 9 units apart for every first stair begun at x 318 to 350 (the demo's own among them);
  Build to the one behind: taken, the front one falls into the gap, 9 home, never 10.
- FOUND (gap 2): `gapbuild.mjs`: a Build given inside the gap is taken at 223 of 361 moments and never gets anyone out; the last Build is then gone.
- Tunnel at every moment (`tunnel_times.mjs X1 xstep framestep K`): first back digs (`out_tunnel345_coarse.txt`): 10 home from every right-facing moment; left-facing refused,
  but in the single frame in which the dig stops a left-facing Tunnel is TAKEN and wasted (7 home).
  Second back digs (`out_tunnel345_k2.txt`): a Tunnel to the third one while the second still digs is taken and leaves two (7 home, level lost) for most of 1.2 to 4.7 s
  after the Dig; after the dig has stopped always 9.
- No-pit pass pinned down (`skip_last_unit.mjs`, `out_skip_last_unit.txt`): every start at x 382.0 to 383.0 (the stair there has 6 pieces, not 7, and is done 0.85 s sooner), 8 home,
  at 1/120, 1/60, 1/50, 1/30, 1/20 and 1/15 s. From 370 to 382: 7 home, lemming 3 is turned back about a third of a second before the builder is done.
- First stair, finely spaced starts (`stair1_fine.mjs`, `out_stair1_fine.txt`): 1,748 at 1/60 s and 582 at 1/20 s, all ten get down the hole and out of the hollow on to it. PASS.
- One wrong tap put into the sensible play at every 0.1 s (`onewrong.mjs X1`, `out_onewrong*.txt`): a Build wasted anywhere (hill, chute-1 top, shore, on the stair) ends with 0 home, all alive.
  A Dig on the bridge (x 383 to 390, 455 to 459) is taken, walks a few units, is given back in 0.3 s (`digstair3.mjs`): harmless.
- Random search without a dig on the patch (`skip_random.mjs`, `out_skip_random.txt`): 36,000 plays with the last unit left out: none with 8. With it in (24,000 plays): 137 passes, all the last-unit one
  as far as listed.
- Hollow (`hollow.mjs X1 5`, `out_hollow.txt`, 3,969 second Builds from 5 starts of the first stair): nobody gets into the hollow without the tunnel, no second stair shuts the hole.
- Fuzz with invariants (`inv.mjs 2500 11`, `out_inv.txt`): nobody hangs, walks in ground or is boxed in; those left behind are in the gap or in the pit only.
- Odd taps and plays (`odd.mjs [T1..P15]`, `out_odd.txt`), each at 1/60, 1/30, 1/20 s: same result at all three. Losing ones: T11 (Build to the one behind: 9), T12 (a second late: 8),
  P4 (Tunnel while the second back digs: 7), P5 (Tunnel in the step the dig stops: 7), P10 (6), wasted second Builds P1 P2 P11 P12 P13 P14 (0, nobody dead but in P11 three, P13 one).
- FOUND (shaft): `shaftbridge.mjs`, `out_shaftbridge.txt`: a second stair over the shaft holds everybody from 32 of 138 starts at x 54 to 110; from the others it stops a sliver short of the
  far wall and three die in the slot.
- Next: cures tried in memory (`cure.mjs`), then REPORT.md.
- Cures tried in memory (`cure.mjs`, `cure_wedge.mjs`, `cure_shaft.mjs`; outputs `out_cure*.txt`): ice step at the water one unit shorter: no pass without the pit any more (193 starts, all 7).
  Gap moved under the chute's foot, 12 to 18 deep (wall at x 308 to 297): every second Build that is taken brings 10 home, all others refused and kept, nobody trapped; without a second stair 0 home.
  Gap floor as a ramp up to the right: also cures the pair, but then right-facing Builds on the cellar floor are taken and wasted.
- Slot at the shaft's far wall: 1 to 10 units (`slot.mjs`).
- To do: other time steps for the one-Build scan and the grid, builders 1 and 2, left-facing Tunnels, REPORT.md.
- Other builders and time steps done (lemming 1: 9 and 8; lemming 2: 8; 1/20 s the same). Left-facing Tunnels (`tunnel_left.mjs`): 46,225 tries, 40 taken, all in the step the dig stops.
- Both cures together (`GROUND=cured node claim1_onebuild.mjs`, `grid_c.mjs`, `inv.mjs`): hold. `REPORT.md` written. DONE.
## Round 2 (the mended ground; outputs in `r2/`)
- Scripts now read the places from the blueprint (`P` in `lib.mjs`); `LEVEL_DIR=<folder>` points them at round 1's ground (git 2bc399e).
- Cellar (`cellar.mjs`, `r2/out_cellar*.txt`): 14,558 Builds taken at 1/60, 1/30, 1/20, 1/120 s, three crowds, three builders: all bring home everybody alive. Taken only facing left, x 314 to 343.
- Shaft (`shaft2.mjs`, `shaft3.mjs`): no second stair: all die at y 650, nobody on the bank. Second stair: holds from x 70 to 140; from 141 to 157 it ends over the bank and the three die after being on it.
- Round 2 done: one-Build scan, late starts, second Build anywhere (`nopit2.mjs`), 36,000 random plays: no pass without the pit. Grid for point c, fine starts, odd plays (`odd2.mjs`), one wrong tap, fuzz,
  hollow, job map: nothing new. One leftover of F4: N1 in `REPORT2.md`. DONE.
