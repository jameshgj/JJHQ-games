# Independent check, round 2, of the mended Level 10, "Home Before Dark" (Claude Opus 5.6)

**Verdict: all four old faults are mended, and no pass without a Guard was found. One new fault is open: for many Build places, a single Dig tapped on the finished or growing stair cuts a hole in it, and up to nine drown with no second Build to mend it. Part of that comes from the new kerb.**

Scripts and tables are in `/home/claude/work/out/levels6/L10/check2/`, run on `engine/rules.js` at 30 frames a second unless said. "Home" is the count with the whole level played to the end by my own player (`full.mjs`). Lemmings are numbered from 0.

## 1. No pass without a Guard: CONFIRMED (not broken by these tries), but "at most 4 home" is wrong: it is 6
- **Build alone** (`p1a.mjs`, `p1a.json`): the Build to every lemming at every frame while fewer than 3 were lost; 465, 941 and 313 plays at 30, 60 and 20 frames a second. At most 4 home, as claimed.
- **Random plays** (`p1c.mjs`, seeds 101 and 202): 30,000 plays, every job but Guard, any walker, any time, cut only at the third loss. 0 passes.
- **Build plus Digs:** a Dig is accepted on the stair, and it delays a lemming long enough for the stair to be finished. Aimed search with random starts and hill climbing (`p1d.mjs`, `p1e.mjs`): 46,360 plays, at most 6 across the pool.
- **Case with 6 home:** Build to lemming 1 at x 238.1, t 4.67; Dig to lemming 5 on the stair at x 307.8, t 11.63; then the usual way down. 6 home, 4 lost. Replay: `node six.mjs p1d_11_3.json`.
- **Ceiling test** (`mash.mjs`, `mash2.mjs`): Dig tapped on every walker every frame, with Digs that never run out, for Build times 1/30 s apart, at 30 and 60 frames a second. Still at most 6.
- No Tunnel was taken left of x 300 (`p1b.mjs`, 605,278 offers over 232 Builds). The shaft stays deadly.

## 2. The far side of the pool: CONFIRMED
- **No further tap for 200 s** (`far0.mjs`): Build at every x 160 to 240, three ways of treating the guard, at 20, 30 and 60 frames a second. At 160 to 238 nobody is lost and everybody gets past the block; the longest stay in the dip is 0.8 s. At 239 and 240 the Build loses 8 or 9.
- **Extra Guard** (`g.mjs`, `g_*_near.log`): every walker right of x 225 at stair or floor height. Build 160, 196, 238 at every 3rd frame; 163, 176, 212, 226, 233 at every 6th. 17,792 plays: sent after 2 s, after 10 s, left standing until the game says stuck, or with the first Dig held back to 60 s. All 10 home.
- **Plain danger, for the record:** if the extra one stands and the player sends the SHAFT's guard walking first, up to 10 are lost to the shaft (4,448 plays of this order, 1,699 kept all ten).
- **First Dig held back** (`dl.mjs`, 16 to 40 s; 60 s in `g.mjs`): 10 home each time.
- **Extra Dig here: NOT CONFIRMED.** See "New fault".

## 3. c and d: CONFIRMED
- **c** (`cd.mjs`, `cs.txt`; every frame at Build 196, every 3rd at 160, 170, 182, 210, 225, 238): first, second, third, fourth coming back give 10 / 9 / 8 / 7 everywhere from the burrow to the lip, with 4.3 / 4.6 / 4.2 / 4.4 s of walk each. Same as the builder.
- **d, Guard on lemming 0** (`d.mjs`, `d_3_0.json`): 36 places from x 160.7 to 238.9, 1,728 plays. Sending the first walking and then building reaches 10 at all 36. In that order 817 of 864 answers save 8 or more; the worst saves 5. Build first fails below x 172, as the builder says.
- **d, Guard on one coming back right of the burrow** (`d2.mjs`, `d2.log`): 116 places, 1,392 plays. 10, 10, and 9 or 10 home when the first guard is sent within 5 s.

## 4. Point e: NOT CONFIRMED
**What holds**
- Extra or moved Dig and Tunnel on all floors (`e4.mjs`; Build 196 every 3rd frame, 160 and 238 every 6th): 4,734 plays, 0 lost. 48 "extra" rows show stuck only because my player then waits for a lemming at the old place; the same 48 taps, counted as the moved step, all win.
- Extra Guard everywhere (`g_*_all.log`; Build 196, 160, 238): 23,790 plays, 28 lose one lemming, none loses more.
- Spare Tunnel beside the first (`tt2.mjs`): 0 walls in 1,630 / 3,272 / 2,746 taps at 30 / 60 / 50 frames a second. Tunnels on the stair or far bank for 12 Build places (`sd_tun.log`): 738 taps, all 10 home.
- Two quick taps (`dbl.mjs`): 31,392 plays at Build 196 (30 fps) and 238 (60 fps). Dig, Tunnel, Dig on the upper steps always 10 home. Two quick Guards were covered only through the extra-Guard runs.

**New fault: a Dig on the stair can drown the band**
- `stairdig.mjs` and `sd2.mjs`: one Dig to every walker with 160 < x < 372 on the top level, every 3rd frame, 35 Build places.
- **Bad Build places: x 208 to 216, and 226 to 237.** At those places 668 taps lost someone and 611 left fewer than 8 home. At the places tried in 160 to 206, in 218 to 225 and at 238, nobody was lost. Every place from 226 to 237 was run; between 208 and 216 only the even ones.
- At Build 208 it is 65 of 112 taps taken, on lemmings at x 223.7 to 232.4, t 5.2 to 21.9. At Build 226 to 237 it is over the near lip (x 239 to 247) and the kerb (x 276 to 280).
- **Cases:** `node rep.mjs 208 dig 2 5.2`, `node rep.mjs 231 dig 2 6.1`, `node rep.mjs 235 dig 4 9.1`. Each: 1 home, 9 lost, no Build left.
- **Cause, as far as I followed it:** where a stair piece lies over the level's ice, the rules let a Dig cut it (`why.mjs` counts those cells). The stair is holed and the rest walk into the pool. I did not trace the 208 to 216 case cell by cell.
- **The kerb's share** (`sd_nokerb.log`, kerb cells removed in memory): at Build 234 to 237 the losses go from 101 taps to 1. At 226 and 232 most remain, so those are the near lip's.
- **Why it was missed:** the builder's extra-Dig run used Build 196 only, which is clean. So "Dig: 0 lost" holds only for some Build places.
- **How bad:** a Dig on a bridge over water is not a sensible tap, and the standard excuses "a dig straight above open water". But the game refuses that tap on most of the stair, and here it takes it without warning.

**Small trap:** a Dig right at the left wall of the floor at 574 (x 100 to 101), or at the right wall of the floor at 440 (x 460 and up), is taken, hits ice and is wasted (`map.mjs`). One is harmless. Two quick ones at x 100 leave no Dig, and the level ends with 0 home: 12 of 31,392 double taps.

**The one Build misplaced**
- Feet at the water, x 239 and 240: 1 home. As claimed.
- After a wrong first Guard, given to one walking LEFT: taken, 160 of 160 tries end with 0 home (`b1.mjs`). As claimed.
- **Not in the builder's report:** after a wrong first Guard, given to one walking RIGHT at x 147 or less: taken, the stair ends over the pool, 0 home. From x 148 it crosses (`b1.mjs`, `early.mjs`).
- With a right first Guard neither can happen, because the Build comes before anyone walks left.

## 5. a, b, g, h, i
- **a CONFIRMED** (`a.mjs`, `mask2.mjs`): shaft open at x 14 to 53, y 300 to 559, floor 560; lining at least 14 of ice; top floor at least 15. Block as described: kerb top 290 (x 276 to 279), dip 300, step 291, tall part 282 (x 300 to 307), flat 300 from x 308 to 371; all ice.
- **b CONFIRMED** (`a.mjs`): first loss 3.67 s after the first comes out, by water.
- **e** see 4. **f** see 1.
- **g CONFIRMED:** `tests/sim.mjs` 10 home, 103.204 s. My own play (`own.mjs`): 10 home, 96.6 s.
- **h CONFIRMED** (`own.mjs`): longest fall survived 147.5; builder 148.
- **i CONFIRMED for time:** about 3.5 s for the Build, 4.3 s for the best Guard and about 9 s before the third one reaches the lip; the first Dig has no clock any more. I did not play Level 9.

## The four old faults
1. **Guard not needed: mended.** Both old replays now give 4 home.
2. **Pool kills from its far side: mended, with something new broken.** The kerb lets a Dig on the stair open a hole there for Builds at about x 226 to 237.
3. **Two Tunnels leave a wall: mended.** 0 of 7,648.
4. **Spare Build strands or drowns: mended** by taking it away. The price is that a wasted Build cannot be made good.

## My view
The Guard is truly needed as far as I can find: 6 is the ceiling without it, and 8 are needed. The level is fair by the standard for the shaft and for the far bank. I would close the Dig-on-the-stair hole before calling it ready, because it can end a well-played level with one slip. The cure may belong in the rules (refuse a Dig on stair pieces laid over ice); that is not tested.

## Not checked
- The page, real taps, pictures, and how the kerb looks beyond `sketch.png`.
- Extra Guards near the pool at all 79 Build places (8 done). Digs on the stair at every Build place (35 done) and with a wrong first Guard.
- Three or more wrong taps in one play. Two quick Guards as a run of their own.
- Whether any play can save the two-wasted-Digs case at x 100; I tried no rescue.
- Any cure. The builder's scripts, `sweep.mjs`, `solve.mjs` and the fuzz were not run.

## Housekeeping
A left-over run of the first checker, `node d.mjs 3 0` (process 21324, started 12:48), is still using one core. Its loop never ends. I did not start it, so I left it running.
