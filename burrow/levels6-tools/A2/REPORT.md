# Step 2c report (designer A2, 31 Dec, about 10:10): Levels 7 and 8. Claims to test, not facts.

LEVEL 8, two-ways-down
- Change: the ice under the first cave now starts at x 150, not 184 (right end unchanged); a crisp snow block beside it
  stops the rounding from moving that edge. 965 cells went from snow to ice.
- Trap 8.1: line8b (quick second Dig) lost the level in 2 to 5 of about 40 taps with the first Dig at x 163 to 178; now 0
  at every x from 145 to 181. line8c: was 3 of 219 and 1 of 163; now 0 everywhere. Columns a Dig can open through both
  floors: were x 163 to 182; now none.
- Sweep before -> after: all home 228 -> 211, stuck 539 -> 539, refused 297 -> 304, lost 24 -> 24. No stuck or lost row
  is without a spare. The 24 lost rows are still the first Dig above the deep cave.
- Cost: a second Dig at about x 150 to 181 is now refused or leaves a shallow step. The good stretch is about x 30 to 145.
- Solution unchanged: 10 home, 83.909 s; longest safe fall 144. solve.mjs finds no win with fewer than 4 jobs.
- Fuzz, seeds 13, 59, 17, 71: 0 failed.
- Seen, not changed (same before): a Dig at x 325 to 328 on the first cave floor leaves a pit that a second Dig cannot
  get out of.

LEVEL 7, hold-the-line
- Changes: the ice shelf is gone and the shaft is deadly again, narrower and further left (lip at x 56). Water moved to
  x 358 to 410 (same width), the door to x 443, the right wall to x 466. A lower roof by the door (y 406) and a new low
  roof over the shaft mouth. The band starts at x 210 (was 214), one every 1.0 s (was 1.5), so that a Guard on the third
  one coming back still passes. Jobs: Guard 2, Build 2. The ice lip and the burrow are kept.
- The round 1 faults: 7.1 time to act: the first drowns 6.7 s after the first one comes out (was 3.8), level lost at 9.5 s
  (was 7.1). 7.2: no shelf; late7 has 9 unrescued rows, all after 20 s or more with no Guard and lemmings already down the
  shaft. 7.3: every Build on the far side in its runs gives 9 or 10 home. Its copies of the round 1 scripts, moved to the
  new shape, are in `ck_after/`.
- a: the shaft and the water are both open and in full view.
- b: met: 6.7 s; the start is 154 units from the lip.
- c: met only left of the burrow. A Guard on the first one back gives 10 home from about x 210 to the lip (about 6.2 s of a
  9 to 12 s walk back); on the second 9; on the third 8; on the fourth 7, level lost. Right of the burrow (x above 210) a
  Guard also turns the newcomers towards the shaft: 1 to 9 home on its own; a second Guard then saves 10.
- d: met: after a wrong first Guard anywhere from x 214 to 350, the second Guard saves 10 if given left of about x 205. A
  too-early first Build is answered by a second Build given from on the steps.
- e: far side met, start not met: a first Build before x 282 ends short of the water and they drown unless a second Build
  is given. The good window for the first lemming is x 282 to 355, about 3 s. It says this cannot be mended by shape while
  keeping b (a stair reaches about 127 units; 6.5 s of walking puts the water at least 145 units from the start).
- Solution: Build at x 312 to 322, Guard the first one back, then release it: 10 home, 44.753 s; longest safe fall 22.
- Sweep before (helper A) -> after: all home 35 -> 47, pass 5 -> 4, stuck 103 -> 0, lost 0 -> 123. Of the 123 lost rows,
  106 are misplaced Guards (a second Guard brought 10 home in all 106) and 17 are early Builds (each has a second Build
  that brings 10 home). The sweep marks 52 of the 123 "spare 0"; its replays say they can be recovered.
- Can a win skip the Guard? Not with 10 home: 0 wins in 2,956 pairs of two Builds. With 8, rarely 9: yes, using the second
  Build as a stand-in guard, since a builder turns walkers (1 to 65 of about 600 to 700 second Builds, depending on the first).
- solve.mjs: no win with fewer than 2 jobs; the late-tap window on the Build is 1 s.
- Fuzz, seeds 13, 59, 17, 71: 0 failed.
