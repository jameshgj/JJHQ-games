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
