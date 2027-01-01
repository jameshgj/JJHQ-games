# Level 15, "The Waiting Pit": independent check (Opus helper, 1 Jan)
Everything below was run with my own scripts on `engine/rules.js` (harness `lib.mjs`); the builder's tools were only read at the end.
All commands: `cd /home/claude/work/out/L15/tools/check`. Places in level units, y down. How likely a player is to meet a fault is my estimate; all other numbers were measured.

## In short
The idea works and is strong: once the first one back digs, ten come home from every start of the first stair, every dig place and every moment for the Tunnel that I tried.
Three things should be mended before a family plays it: the gap in the cellar is a trap that takes one or more critters, or the whole level, without a clear mistake
(F1, F2); one unit of ice at the water lets the pit be skipped (F3); a stair over the shaft looks shut and is not (F4, here I am less sure).
Two small changes of the ground cure F1, F2 and F3. I tried them in memory; the level itself is untouched.

## The three tries of the first look (`node look3.mjs`, `out_look3.txt`)
1. First stair between the ramp's foot and the water, nothing else: three turn back and die in the shaft (20.9 to 31.2 s), the other seven cross and end in the cellar gap, alive.
   0 home; the game says "stuck" at about 48 s. Plain: the player sees that the three behind need holding and that there is a second gap.
   With "a stair at the left edge" as well: from x 90 nobody dies and all ten end in the gap; from x 75 or 60 the three die in a slot beside the far wall (F4).
2. The same, and the first one back digs: nobody dies, three walk in the pit, seven end in the gap. 0 home, "stuck" at 48.7 s. Alive and plain.
3. Dig, Tunnel to the right, second stair over the gap: ten home in 62 to 73 s, whether the Tunnel comes at once, 2 s or 10 s after the dig. Without the second stair all ten end in the gap.
   Its other third idea, "as late as possible, accept losing two": from x 370, 376 and 381 it gives 7 (lost), from 382.1 on it gives 8 and passes (F3).

## The faults, heaviest first
**F1. Two critters side by side in the cellar; the Build to the one behind loses the front one.** `node odd.mjs T11`, `node leader.mjs` (`out_leader.txt`)
- For every first stair begun at x 318 to 350 (about half the shore, the demo's own place too) lemmings 0 and 4 come down the second chute 2 to 9 units apart, some 2 to 7 pixels on a
  phone. The tap goes to the nearest. If that is the one behind, the front one walks on into the gap and is stuck for good: 9 home, never 10. From x 350 to 382 they are 12 to 37 apart.
- Likely: I guess one otherwise perfect play in four. How bad: one critter and "all ten", through no mistake; the level still passes.

**F2. The gap is a trap for the late and for the hopeful.** `node gapbuild.mjs`, `node odd.mjs T12`, `node odd.mjs P12`, `node windows.mjs`
- For ten home the second Build must come within about 3.3 s (the leader from x 343 to 270), one to seven seconds after the Dig. The second one falls in 0.1 to 1.3 s behind the first; the third
  about 2.2 s after that, and then the level is lost.
- The natural rescue, a Build given to one inside the gap, is TAKEN (223 of 361 moments) and never gets anyone out (0 of 223); it spends the last Build, so the level is lost: 0 home.
- Likely in the first tries. How bad: the whole try, after a tap that looks sensible ("stuck with no way back from a sensible-looking tap" in the standard).
- **Smallest cure for F1 and F2 together:** fill the gap (x 232 to 270) and let the second chute run on at its own slope to x 299, y 592, so that it ends at a wall 17 high under the
  door's floor. Tried in memory (`node cure_wedge.mjs 17`): every second Build that is taken, to anybody, at any time in 10 s, for five starts of the first stair, brings ten home
  (350 of 350); every other is refused and kept; nobody is trapped (they walk back up the chute and come again); without a second stair still 0 home.
  12 to 18 deep works; from 19 some Builds are wasted. A ramp inside the old gap also cures F1, but then a Build to one walking right on the cellar floor is taken and wasted.

**F3. The pit can be skipped from the last unit before the water.** `node skip_last_unit.mjs` (`out_skip_last_unit.txt`)
- First Build to lemming 0 at x 382.0 to 383.0 (on the ice step, y 402), second Build to whoever leads in the cellar: 8 home, 2 dead, no Dig, no Tunnel. At 1/120, 1/60, 1/50, 1/30,
  1/20 and 1/15 s a step, from every start in that unit that I tried (159 of 159). The stair there gets 6 pieces instead of 7 (the ice corner over the hole stops it), is done 0.85 s sooner, and lemming 3 gets by.
- The builder's `nopit.mjs` looks only as far as x 379 (`b.x < G.W1 + 1`); a critter can stand as far as 383.
- Likely: rare. The window is 0.045 s (3 frames). But "as late as possible" is a plan the first look named, and jobs can be given while paused.
- How bad: a pass without the idea; no critter suffers more than in any pass with 8.
- **Smallest cure:** end the ice step at x 382 (`[378,402,383,426]` becomes `[378,402,382,426]`). Tried in memory (`node cure.mjs step`): all 193 starts from x 370 on give 7.
  Elsewhere the margin is thin: from x 370 to 382 lemming 3 is turned back only 0.37 s before the builder is done (`node margin.mjs`). After any change of the shore, the corner, the
  hole or `spawn.every`, scan every frame up to the water again.

**F4. A second stair over the shaft looks shut and is not.** `node shaftbridge.mjs`, `node slot.mjs`
- It is the tempting wrong idea ("building at the left edge tempts me too"). Of 138 starts at x 54 to 110 it holds everybody from 32; from 106 it stops 1 to 10 units short of the far
  wall (a critter is about 15 wide) and the three walk over it and die in the slot.
- Likely: middling, as the second idea after three have died in the shaft. How bad: small; the level cannot be won from there anyway, as the gap has lost its Build. But for Levels 15
  to 20 the first wrong idea should fail plainly, "not killed by surprise". I am unsure whether this counts as plain danger.
- Cure: a lower cave roof over the shaft and the bare stone (x 14 to 96, down to y 304). Then every such stair ends in the open, over 12 units short (`node cure_shaft.mjs 304`): the
  three still die, but in plain view.

**F5. Tunnel while the second one back is still digging.** `node odd.mjs P4`, `node tunnel_times.mjs 345 6 3 2` (`out_tunnel345_k2.txt`)
- If the first one back was missed and the second digs, the third is in the pit 1.2 s later. A Tunnel given to it before the dig is done is taken too high up, and two stay in the pit:
  7 home, lost (sometimes 8). When the FIRST one back digs this cannot happen: nobody else comes in before the dig is done.
- Likely: low. How bad: the level. Plain haste, or a fault? I am unsure; I would leave it.

**F6. Tunnel in the one step in which the dig stops.** `node odd.mjs P5`, `node tunnel_left.mjs 345 60`
- In that single step (1/60 s) the digger, facing the shaft, takes a Tunnel, which cuts a few units and is spent: three stay in the pit, 7 home. One step later it is refused.
- Likely: very low (only for somebody tapping it again and again). How bad: the level. No small cure in the ground; it comes from the digger standing 2 units high for that step.

## The claims
**1. The idea cannot be skipped: MISS**, by one unit (F3). Everything else held:
- Nobody crosses the gap without a stair, and without the pit nothing but the two Builds is ever taken for good, so one Build is left for the rest. One Build to every lemming at
  every step (`claim1_onebuild.mjs`: 1,556 at 1/60, 3,110 at 1/120, 780 at 1/30, 518 at 1/20 s): fewer than three lost only in F3's unit.
- 36,000 random and aimed plays without a dig on the patch (`skip_random.mjs`, `out_skip_random.txt`; stairs as walls and bridges, two Builds anywhere, later builders, drowned ones, a Dig
  tapped again and again on the bridge, 1/60, 1/30, 1/20 s), F3's unit left out: none with 8. With that unit in, 137 of 24,000 passed; those I looked at were all F3.

**2. Points a to e**
- a PASS: the shaft's columns x 16 to 53 are free from y 262 to 650, the lip at x 54 open to the cave; 320 deep.
- b PASS: with no taps the first one dies at 8.93 s, 8.33 s after it came out, in the water at x 383.
- c PASS (`grid_c.mjs 0 3 1 2`, `out_grid0.txt`, 10,480 plays, second Build to the leader): first back 10 in all 3,520; second 9 in 3,458 and 8 in 62 (dig at x 96.7 to 101.7: the third
  one walks over the pit while it is shallow); third 8 in all 3,440. Lemming 1 as first builder: 9, then 8. Lemming 2: 8. The same at 1/20 s (240 plays).
- d PASS with advice: before the first stair every wrong tap is refused and kept. A SECOND Build wasted anywhere (hill, shore, on the first stair) cannot be answered: 0 home, all alive.
  There is no spare, and a spare Build would let the pit be skipped.
- e: first stair, Dig and Tunnel PASS. Second Build MISS (F1, F2): one body's width behind is 9, a second late is 8, in the gap is 0.

**3. The ground does what it says: PASS with advice** (`places.mjs`, `out_places.txt`, both ways, every 0.04 units)
- Dig: only the patch x 96 to 136, refused everywhere else. On the bridge over the water (x 383 to 390, 455 to 459, late first stairs) it is taken, walks a few units and is given back
  within 0.3 s: harmless.
- Build, not as claimed: TAKEN by one facing left at the burrow (x 198 to 216), at the top of the first chute (222 to 232), both wasted; on the last 13 units of the second chute
  (330 to 343: fine, it crosses); and inside the gap (F2). Facing right it is refused from the burrow to the shore, and in the second chute above x 343 both ways.
- Tunnel facing the shaft: 46,225 tries in 49 pits, 40 taken, all in the step the dig stops (F6). Facing right: always taken.
- Every first stair leaves the hole open, and all ten get out of the hollow, on to it and down: 1,748 starts at 1/60 s, 582 at 1/20 s (`stair1_fine.mjs`).
- Nobody gets into the hollow without the tunnel: 3,969 plays with a second stair laid anywhere (`hollow.mjs`, `out_hollow.txt`). No second stair shut the hole either.
- The second stair crosses the gap from every place right of it where it is taken (x 343 to 270). The gap holds everyone who falls in: that is F1 and F2.

**4. Taps and odd plays of my own: run** (`node odd.mjs`, `out_odd.txt`; 14 taps, 15 plays, each at 1/60, 1/30, 1/20 s, with the same result at all three)
- Ten home: first stair at 318, 381, 382.1; Build too early on the chute, then again; Dig early on the ice, then again; Dig at 134, 99 and 96 to 97; second stair on the chute, then at
  341; second stair at 271 to 272.5; Tunnel in mid-turn; Tunnel to one just landed (refused), then again; Tunnel one step after the dig; Tunnel and second Build in one frame; everything
  as late as it goes.
- Nine: Dig too late on the stone, then to the second back; Build to the one behind (F1); lemming 1 begins the first stair.
- Eight: second Build a moment late (F2); pit dug by the third back; lemming 2 begins the first stair.
- Lost: F5 and F6 (7); no second stair until the whole band is out (6); second stair beside, on or at the top of the first, over the shaft, towards the chute, or in the gap (0).
- One extra tap put into the sensible play at every 0.1 s on everyone everywhere (`onewrong.mjs`, 3,372 taken, four starts): no wrong Dig or Tunnel costs anybody, but for F6 (once).
- The Tunnel at every moment for 14 s after the Dig, four starts (`tunnel_times.mjs`): ten home from every one facing right.

**5. Nobody stuck for good through no clear mistake: MISS**, in the gap only (F1, F2).
- 2,500 fuzz games with odd taps, some two in a frame (`inv.mjs`, `out_inv.txt`): nobody hangs, walks in the ground, is boxed in or leaves the level; those left behind are in the gap or
  in the pit, nowhere else.

## Both cures together (`GROUND=cured node ...`, in memory)
No pass without the pit at four time steps (5,877 Builds); point c as before (450 plays: 10, then 9 with two 8s, then 8); 500 fuzz games with nothing odd. The full proofs must be run again.

## Advice
- With a Tunnel in hand and everybody in the pit facing the shaft (half the time with one in there, about a fifth with three) the game says "Ice and stone cannot be dug." The job is
  kept, but the words talk a player out of the right idea. Nothing in the ground can change that.

## Not checked
The page itself (real fingers, critters drawn over each other, the stuck card), the picture, sound; the repository's own sweep, solver and fuzz (another helper has them); steps longer than
1/15 s; two or more wrong taps in every combination; whether F4's lower roof looks right. The level's own demo gives ten home in 85.7 s in my harness.
