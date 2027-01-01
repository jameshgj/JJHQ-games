# Independent check of Level 14, "The Scout"

**First look (not clean: the 34-line limit showed me the idea first).**
1. Glider on #1, no plan, guard only after seeing a death: **8 home, won.**
2. Guard on #1, glider on #2: lost. Glider on the guard himself, second guard behind him: 10.
3. Glider #1, guard #2: 10.

**Claims**
- **1 CONFIRMED** (not broken). One job removed, 200 games each: at most 0 home without glider, stair or tunnel, 2 without guard. 15,379 games with odd taps: no win skipped the idea.
- **2a CONFIRMED** from the picture; I did not open the page.
- **2b CONFIRMED.** First loss 10.9 s, lost for good 14.1 s.
- **2c CONFIRMED**, every 2 units from x 87 to 285.
- **2d CONFIRMED, one correction.** 1,308 of 1,340 ten home. The misses reach a first guard at x 105 (19 units from the hole, not 10), when the second guard stands behind the hole before all are out. Answered later: 25 of 25.
- **2e NOT CONFIRMED.** With a guard at x 87 to 109 the others walk back into the burrow, and a Build tapped on one there is taken. Nobody dies, nobody can get home. Replay: `node check/burrow_build.mjs`. The rest holds: Build on the ramp, x 295 to 377 going left, brings ten; elsewhere it is refused and kept. Tunnel likewise. All 2,377 deaths were at the foot of the lip.
- **3 CONFIRMED** at 1/60 and 0.05 (2c, 2d, demo: ten home, 66.7 s). Page's 4x NOT CHECKED.
- **4 PARTLY.** Finding 1 can be met (Tunnel on the ramp before the stair: refused, kept). 8b cannot (one Build). 4, 5 and 8a NOT CHECKED.

**Ten taps**

| Tap | Cost |
|---|---|
| Glider once #1 is in the air | 1 lost, passes |
| Mixed up at the lip: guard #1, glider #2 | 1 lost, passes |
| Glider on the holding guard, #1 gone without | 1 lost, passes |
| Scout made guard on the ramp, sent on | spare guard; ten |
| Same in the crack, or at the stair's end | spare guard; ten |
| Top guard sent 1 s into a high Build, second guard used | ten |
| Same, not put right | 1 lost, passes |
| Build, Tunnel on the scout in the crack or climbing | refused, kept; ten |
| Guard at the burrow, Build on one inside | **level lost** |
| Guard at the burrow, second guard behind the hole too soon | **level lost** |

**Mend, in order**
1. The burrow Build. Moving the hole past the step (x 110, y 400) closed it in a trial in memory: taken 0 of 2,973 times. A first guard within about 7 units of the hole can still go wrong.
2. Build is refused in the last 11 units before the crack, just where a child taps: "No room to build here." in an open shaft. Kept, but confusing.
3. The run is 20 high, a lemming 32: heads are drawn over the ice roof (seen in the builder's page shots).

**My view**
Fair and forgiving, a little easy for its place; blind tapping won 10 of 600 games.
But it can be won without the idea being understood, as my first try shows.
The stair's help is hard to see: built at the crack it shortens the drop only from 194 to 170, and over 175 kills.
