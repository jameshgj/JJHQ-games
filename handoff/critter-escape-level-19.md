# Critter Escape: Level 19, "The Long Winter" (`long-winter`)
READY (ten home in 108.6 s; the idea cannot be skipped; checked twice by helpers who built none of it, and the whole proof run again on the final ground. Two things differ from the table: read the first section)

## Read first: two things differ from the table
1. **Tunnel 2, not 1 (one spare).** Tray: Guard 1, Dig 2 (spare 1), Tunnel 2 (spare 1), Slant 1, Glide 1, Build 2 (spare 1). With one Tunnel two natural
   slips ended the level: Dig tapped twice on the snow (it stays in hand, rule J5) makes two pits, and each needs its own way out; and the first
   lemming digs before a scout is ahead, so that all ten are penned. With the spare both have a way back. It opens no way round: on the untouched
   ground a Tunnel is refused everywhere (`results/accept.txt`); it can only be used out of a pit.
2. **"A stair on a stair" is not in it.** It needs both Builds, so there is no spare, and Level 13 measured that a first stair begun nearer than 149 to
   its ledge fails: no shape can refuse that Build, so one tap in a likely place would have ended the level. The second Build is the spare. The three
   rooms ask for: hold the band with a pit (15), break a fall with the scout's stair (14), and read the ice (12) to where the one Guard must stand.
Also: Level 20's last room is built on the same thought as this one's (a pocket nobody gets out of, the door the other way). Look at the two together.

## Done
**The idea, as a player could be told after winning.** There is one Guard, and two places that want it: the lip at the top and the last room. Down there
the floor is stone and the roof is low, so nothing but a Guard can turn the band away from the hollow. At the top there is snow over stone: a pit dug
there holds the band just as well, so the Guard can go down with the scout.

**The solution** (`demo.js`; ten home in 108.6 s, `node tests/sim.mjs long-winter`; longest fall without a glider 133):
Glide to the first one on the upper run (7.0 s); Dig to the next one in the snow (7.5): a pit down to the stone, and the other nine fall in and wait; the
scout floats down, turns at the rock, and on the way back Builds off the slope of stone (24.1): the stair crosses the notch and will catch the band;
Slant (or Dig) through the thin snow in the gallery's floor (40.1); he comes out below walking right, and is the Guard (51.8); Tunnel to the right out of
the pit (52.2): the band comes out in the hollow under the chute, falls on to the stair, follows, and is turned to the door; the guard is sent walking last (97.8).

**The shape** (`gen19.py`, every number with its reason). Top: a run in ice 20 high (no stair, slant or tunnel fits), a patch of snow x 180 to 230 on a stone
bed that falls away to the right by 1.06 a unit (Level 15's trick: a Tunnel back to the left is refused), a chute of ice with the hollow under it, a
ledge, the lip (196 to fall; 175 kills). Middle: Level 14's slope of stone and notch, the gallery in a shell of ice, its floor of snow 10 thick.
Bottom: a low way whose mouth drops 28 into a low passage; the hollow (60 deep, sheer) to the right, the door in its niche to the left.

**What a first-time player tries, and what happens.** The first checker played from the plain picture: Glide on the first, Guard on the second, as in The
Scout. Every step works, and then all ten walk into the last hollow: 0 home, 0 lost, the stuck card at about 85 s, and plain why. His second try, the pit
with the Guard kept, brought ten home.

## Not done
- No path-traced picture: `start.jpg` is the flat picture, the same bytes as `start_flat.jpg`. Row X19 makes it.
- The level is not in the list of levels: the lead puts it in.

## Checked (what, how, by whom, the numbers)
On the final ground (`mask.bin` sha256 9500384bf7ad747c...), by the worker chat; tables in `burrow/levels11-tools/19/results/`, scripts beside them.
- **Sweep** (`--all --spare`): 1,029 rows.

  | job | all home | refused | not reached | stuck | lost |
  |---|---|---|---|---|---|
  | glide | 63 | | | 13 | |
  | dig | 4 | 64 | | 11 | |
  | build | 19 | 117 | | 1 | |
  | slant | 24 | 225 | | 10 | 7 |
  | guard | 24 | | | 211 | |
  | tunnel | 4 | 175 | 46 | 5 | 6 |

  Every row that is stuck or lost, and why (`wayback.mjs` plays the same wrong tap and then what the tray still allows):
  - Guard, 211 stuck, nobody lost in any of them: the one Guard used anywhere but in the last passage. That is the level, and with one Guard it has no way
    back. One of them is in the passage itself, in the very step he lands (see "For the lead", 1).
  - Glide, 13 stuck: the first one walked off the lip without it and it was then given to somebody in the pit. Way back: 9 home in 13 of 13.
  - Dig, 11 stuck: the FIRST lemming digs and all ten are penned. Way back: 10 home in 11 of 11. (One tunnels wearing the glider; while it bores, one behind it
    digs in the tunnel's floor, and that pit pens the rest; the second Tunnel lets them out.) It is narrow: the second Dig comes about 1.75 to 3.75 s after the
    Tunnel, and most players will start again. Nobody is lost and it is half a minute in.
  - Build 1, Slant 10, Tunnel 5 stuck (given in the pit, or while it was being dug): 10 home in 16 of 16; the spare Dig opens the gallery when the Slant is gone.
  - Slant 7 and Tunnel 6 lost: the pit opened to the right 1 to 3 s after it was begun, before any stair stands: they walk over the lip, which is in full view. Plain.
- **Points a to e** (`windows.mjs`, `guards.mjs`, `lead.mjs`, `late.mjs`):
  - a. The lip is in view over an open cleft.
  - b. No taps: the first loss comes 13.8 s after the first is out. No tap at all for 8.1 s, then Glide and Dig: still ten home (for 9.9 s: nine; 10.9 s: eight).
  - c. The Dig anywhere on the snow (x 180 to 229), to the next one: 10 home; to the one after: 9 (8 on the last 3 units); to the third: 8; to the fourth: lost. The
    Guard below at every unit of the last passage, x 217 to 339: 10 home; if the scout is already in the hollow and the first of the band gets it: 9.
  - d. A wrong first Guard cannot be answered: there is one, and that is the thought of the level. At 64 places at the top, given to the next one, the one after or the
    scout himself, nobody dies while he stands; the scout has always gone on past him. Sent walking before the stair stands, he opens the lip and 6 to 9 are lost: plain.
  - e. Build: every one taken on the slope crosses and catches (82 of 82), every one going up is refused. Gallery: every Slant (120) and Dig (140) taken, walking either
    way, brings 10 home. Everything else is ice, stone or a low roof.
- **Frame rates**: the solution brings ten home at 15, 20, 30, 60 and 120 frames a second.
- **One tap too many** (`extra.mjs`, 300 random moments a job). Harmless but for: the pit opened before the stair, or before the Guard below, stands; the first lemming
  digging; the spare Dig in the tunnel's floor while the band walks out (a second pit: the spare Tunnel empties it); a Build in the door's niche after the guard was
  sent walking (he turns those behind him: 8 or 9 home).
- **Fuzz**: 1,000 games each on seeds 13, 59, 17 and 71: 0 failed.
- **Solver** (`node tests/solve.mjs long-winter report --sims 20000`): 20,000 games, 2,474 winning plays in 14 sets of jobs, at most 9 home (it sends no guard walking).
  No win skips the idea: in every one the lemming behind the scout digs the pit and the Guard is made in the last passage. None has fewer jobs than the solution's six.
- **Aimed search for a way round** (`skip.mjs`, `results/skip.txt`), 2,500 games each: the Guard at the top and no pit; the pit and no Guard below; no hold at the top. Nobody
  got home in any of the 7,500, though in 903 of them eight or more came down to the last room.
- **First Opus checker** (built none of it, own scripts; `check/REPORT.md`): a, b, e, h PASS (27,395 games: no way round); c and d MISS in corners; f PASS for two
  pits, narrow for the first slip. Two faults led to changes: a sheer step where the floating scout was overtaken, so that a Guard at the lip locked him in and
  sending the guard on killed nine (now the chute: the scout leads all the way, by 2.8 units at the least, at 15 to 60 frames); and a 0.2 s crouch where they
  land in the last passage, in which a Guard let others land behind him (now a drop under 30: no crouch).
- **Second Opus checker**, on the mended ground (`check2/REPORT.md`): A, B PASS, a, e, f, g, h PASS (6,000 more games: no way round; 1,000 under the chute: nobody trapped).
  c MISS: the last drop was 32, not 28, because a slab lay over the low way's floor. Mended after that check (one line in `gen19.py`): its own replay now brings 9 home
  instead of 6, and a Guard for the first of the band holds from the step after landing on (`results/lead.txt`). That line, and all the numbers above, were checked by the
  worker chat, not by a third checker.

- **The page** (the twenty-level page of `studio` at d8d3a15, this level put into a scratch copy, packed with `--allow-flat`): `check_packed`: "The Long Winter: home 10 of
  10, lost 0" at 1x and at 4x, no errors. Its one FAIL says that two levels are not the whole list: only Dig Down and this one were packed. Everything that matters
  stands clear of the menus and the tray at 390 by 845: `burrow/levels11-tools/19/page_in_play.jpg` (the pit full and the scout building; the guard below, the band coming down).

## Not checked
- Real touches, a phone, the small screen (360 by 640). Which lemming a tap picks in a pit 13 wide with nine in it (the rules refuse those facing left, so the tap
  should go to one facing right: rule L1). The way back of the first slip needs the one WEARING the glider to tunnel, when the scout himself dug.
- The painted picture. Three or more slips in one game beyond the random ones.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge: `burrow/game/levels/long-winter/` (all eight files) and `burrow/levels11-tools/19/`.
1. **For the rules' list, not mended:** a lemming that lands within half a unit beyond a guard walks on. A Guard made in the very step somebody lands lets about half
   of those after him pass. It needs the tap in one frame of 60; every level with a drop has it. "Whoever lands on a guard is turned" would cure it.
2. The runs, the ledge and the last passage are 20 high, lower than a critter is drawn (32), as in Levels 14 and 15: heads overlap the roof. It is what refuses a stray Build.
3. By eye: `sketch.png`, `page_in_play.jpg`; the chute and its hollow; the glaze of ice (3 thick) beside the snow patch; the thin snow in the gallery's floor. Those last two carry the
   puzzle: the picture must keep them plain.
4. For picture X19: caves in ice, in rock and, at the door, half in earth (`--fine`); an open cleft (Level 10's `--pit`, if its back wall shows false snow); the door's niche
   is 46 wide and 53 high, the door 20 from its right wall.
5. The solver's "late taps" line looks tight because the demo gives each job once at a fixed place: a Tunnel half a second late meets a lemming that has turned left, is
   refused and is not tried again. The real windows are under c and e.
6. No tools, tests, rules or other levels were touched. No pull request was opened (the lead fetches the branch). The building and the long runs were done by the worker chat
   itself, not by Sonnet helpers: the shape changed after nearly every measurement. This chat cannot read its token use; with the two checkers it went well past the
   brief's 300,000.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
