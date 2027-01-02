# Level 15, "The Waiting Pit": second look (the same checker, 1 Jan, `mask.bin` of 14:44)
My scripts now read the places from the blueprint; outputs are in `r2/`. Commands: `cd /home/claude/work/out/L15/tools/check`. Likelihoods are my estimates, all else was measured.
`LEVEL_DIR=<folder> node ...` points the scripts at another ground (round 1's is in git, commit 2bc399e).

## In short
F1, F2 and F3 are gone, and nothing new of weight came with the cure. Of F4 a small piece is left. I know of nothing that should keep a family from playing this ground.

## The faults
**N1 (what is left of F4). A stair towards the shaft begun on the ice just right of the patch ends in the air over the bank.** `node shaft3.mjs`, `node shaft2.mjs 60`
- Begun at x 141 to 158 it has all its twelve steps and still ends 10 to 26 units above the bank. The three drop on to the bank, safe; they turn at the wall, come back UNDER the
  stair and walk off the bank into the shaft, about 2 s after they looked saved.
- Likely: low (a wrong idea, begun in 18 of the 128 units between the lip and the burrow). How bad: small; such a level is lost anyway, as the second Build is spent, and the gap
  between the stair's end and the bank can be seen. But they die after being safe, which is not quite "plain".
- Cure: I found no small one. A higher or steeper bank would catch these stairs and shut out the ones begun nearer, which now hold. I would leave it.

**F5 and F6, as they were and as agreed.** `node odd2.mjs P4`, `node odd2.mjs P5`: both still 7 home. F5 only if the first one back was missed; F6 in one single step.

**Smaller things, no change asked**
- A second Build at the burrow's mouth or the top of the first chute, facing left (x 198 to 216, 222 to 232), costs three to five, not three: at work there it also turns back those
  just coming out. It was so before.
- With everybody in the pit facing the shaft the words are still "Ice and stone cannot be dug."

## The claims
**1. The idea cannot be skipped: PASS.**
- One Build to every lemming at every step to the water (`claim1_onebuild.mjs`, `r2/out_onebuild.txt`): 5,527 Builds at 1/120, 1/60, 1/30 and 1/20 s; none loses fewer than three.
- Late starts, finely spaced from x 370 to the water (`skip_last_unit.mjs`), at six time steps: 1,268 starts, all 7 home. The margin is still thin: lemming 3 is turned back 0.37 s
  before the builder is done (`margin.mjs`). After any change of the shore, the corner, the hole or `spawn.every`, scan to the last unit again.
- The second Build to everybody anywhere, without the pit (`nopit2.mjs 12`, `r2/out_nopit2.txt`): 4,079 plays from ten first stairs, 7 home at most, and that only for a stair over the wall.
- The new ways: a stair over the shaft does keep all ten alive, and they pace in the cellar for ever. In those 630 plays with eight or more alive and none home I tried a Tunnel and
  a Dig on everybody, 307,020 times: never taken. So that idea ends with the band held and stuck, which is what Levels 15 to 20 ask for.
- The wall (16 high, ice) is never passed without a stair laid in the cellar; the first stair leaves nothing there.
- 36,000 random and aimed plays without a dig on the patch (`skip_random.mjs`, seeds 11, 22, 33), the last unit included: none with 8.

**2. The cellar: PASS, without exception.** (`cellar.mjs`, `r2/out_cellar*.txt`)
- 14,558 Builds taken there, at 1/60, 1/30, 1/20 and 1/120 s: every one brings home all who are alive. Eight starts of the first stair, lemmings 0, 1 and 2 as first builder; the band as it
  comes down, all ten pacing early, all ten a minute later; alone, one beside another, somebody between the builder and the wall, others landing behind.
- Taken only by one facing left at x 314 to 343; 139,696 others refused and kept (facing right, at the wall, higher on the chute). Nobody is left behind once a stair stands.

**3. The shaft and its bank: PASS with advice (N1).** (`shaft2.mjs`, `r2/out_shaft60.txt`, `out_shaft20.txt`)
- No second stair, 26 starts of the first: 78 deaths, every one at the shaft's floor (y 650, x 69 to 70). Nobody is caught on the bank, nobody hangs.
- A second stair from x 70 to 140 (bare stone, patch, four units beyond) holds everybody behind its builder: 864 of 864 at 1/60 s, 287 of 287 at 1/20 s, by the first, second or third one
  back. All of them come round and down into the cellar; nobody stays on the bank.
- From 141 to 158: N1. From 159 to 197 it ends in the open over the shaft and the three die in plain view. From further right it ends on the stone, and they walk on.

**4. Point c, odd plays, one wrong tap: PASS, nothing new.**
- Point c (`grid_c.mjs 0 3 1 2`, `r2/out_grid0.txt`, 9,720 plays): first back 10 in all 3,240; second 9 in 3,183 and 8 in 57 (dig at x 96.7 to 101.7, as before); third 8 in all 3,240.
  Lemming 1 as first builder: 9, then 8.
- First stair, finely spaced starts (`stair1_fine.mjs`): 1,613 at 1/60 s, 537 at 1/20 s: all ten always get down the hole and out of the hollow on to it.
- Odd plays (`odd2.mjs`, `r2/out_odd2.txt`, 29 plays at three time steps, same result at all three): Build to the one behind now 10 (was 9); a late second Build 10 (was 8); no second
  Build for a minute 10 (was 6); a Build tried right at the wall, refused, then given to the next 10 (was 0); a stair over the shaft from 95 kills nobody (was three). All else as before.
- One wrong tap in the sensible play (`onewrong.mjs`, 3,190 taken, four starts): every extra Build in the cellar ten home; a second Build wasted anywhere else still ends with
  nobody home, as there is no spare; no wrong Dig or Tunnel costs anybody, but for F6 once.
- Fuzz (`inv.mjs 2500 7`): nobody hangs, walks in the ground or is boxed in; those left behind pace in the cellar with no Build left, or wait in the pit.
- Jobs on the new surfaces (`places.mjs`, `r2/out_places.txt`): Dig and Tunnel refused on the bank, the wall, the chute and the door's floor.
- Nobody gets into the hollow without the tunnel (`hollow.mjs`, 1,018 second Builds, two starts).

## Not checked
The page with real fingers, the picture, the stuck card (it will come up when the player lets everybody pace for 20 s); the repository's own sweep, solver and fuzz; steps longer than 1/15 s.
