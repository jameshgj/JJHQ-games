# Independent check: Level 14

**First look** (not clean: the 34-line limit showed me the idea first)
1. Glider on #1, no plan, guard only after a death: **8 home, won.**
2. Guard on #1, glider on #2: lost. Glider on the guard himself, second guard behind: 10.
3. Glider #1, guard #2: 10.

**Claims**
- **1 CONFIRMED** (not broken). One job removed, 200 games each: 0 home without glider, stair or tunnel; at most 2 without guard. 15,379 random games, 8,238 with odd taps taken: no win skipped the idea.
- **2a CONFIRMED** from the picture; page not opened.
- **2b CONFIRMED**: 10.9 s and 14.1 s.
- **2c CONFIRMED**, every 2 units, x 87 to 285.
- **2d CONFIRMED, corrected**: 1,308 of 1,340. Misses reach a first guard at x 105 (19 units from the hole, not 10), if the second stands behind the hole before all are out. Answered later: 25 of 25.
- **2e NOT CONFIRMED.** With a guard at x 87 to 109 the others turn back into the burrow; a Build tapped on one there is taken, and then nobody can get home. Replay: `node check/burrow_build.mjs`. The rest holds: Build at x 295 to 377 going left brings ten, elsewhere it is refused and kept; Tunnel likewise. All 2,377 deaths were below the lip.
- **3 CONFIRMED** at 1/60 and 0.05 (2c, 2d, demo: ten, 66.7 s). 4x NOT CHECKED.
- **4 PARTLY**: finding 1 can be met (Tunnel on the ramp: refused, kept). 4, 5, 8 NOT CHECKED.

**Ten taps**

| Tap | Cost |
|---|---|
| Glider once #1 is falling | 1 lost, passes |
| At the lip: guard #1, glider #2 | 1 lost, passes |
| Glider on the holding guard, #1 gone without | 1 lost, passes |
| Scout made guard on the ramp, sent on | spare guard; ten |
| Same, in the crack or at the stair's end | spare guard; ten |
| Top guard sent during a high Build, second guard used | ten |
| Same, not put right | 1 lost, passes |
| Build, Tunnel on the scout in the crack | refused, kept; ten |
| Guard at the burrow, Build inside it | **level lost** |
| Guard at the burrow, second behind the hole too soon | **level lost** |

**Mend, in order**
1. The burrow Build. Moving the hole past the step (x 110, y 400) closed it in a trial in memory (taken 0 of 2,973 times). A guard within 7 units of it can still go wrong.
2. Build is refused in the last 11 units before the crack, where a child taps: "No room to build here." Kept, but confusing.
3. The run is 20 high, a lemming 32: heads are drawn over the ice roof (page shots).

**My view**
Fair, forgiving, a little easy for its place; blind tapping won 10 of 600.
It can be won without understanding it, as my first try shows.
The stair's help is hard to see: at the crack it shortens the drop only from 194 to 170; over 175 kills.

Scripts: `/home/claude/studio/burrow/levels11-tools/14/check/`. Beside the save command I ran `git status` and `git log`, reading only.

## Second look, after the mend

1. **CONFIRMED.** Standing room is x 86 to 102 (y 389), then the run. The bank's top is out of reach. Least x in about 700 games: 86.00.
2. **CONFIRMED.** One guard at every 0.1 unit, two at every unit, x 86 to 125: 2.08 million askings, none taken.
3. **NOT CONFIRMED: worse.** Below x 94 that answer always loses (1,072 of 1,072), now even after all are out; the open burrow allowed that. It also fails up to x 110 (39 of 480), when the second guard stands at exactly 86.00, the hole's own spot: later ones walk past him. Replay: `node check/second.mjs one 110 1.78 guard`. Way out: send the early guard walking first, then glider to the front one, guard to the next: ten in 14 of 15, nine once.
4. **CONFIRMED**, both. Every "TAKEN" in fine.txt lies below x 86; tap 11 releases its only guard.
