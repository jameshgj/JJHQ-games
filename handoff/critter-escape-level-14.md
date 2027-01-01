# Critter Escape: Level 14, "The Scout" (`the-scout`), queue job L14
NOT READY yet (1 Jan, 15:10 Pacific: the burrow end was made simpler after the checker's second look; every proof is running again on that ground, and the numbers below are still those of the ground before it)

## Changed from the table's row (read first)
- **Guard 2, not 1** (one spare). With one Guard, point d of the standard cannot hold: a Guard tapped on the FIRST lemming, the likeliest first try
  of all, lets nobody go ahead, and the level has to be started again. With the spare it can be answered, with ten home. The solution uses one. Glide 1, Tunnel 1 and Build 1 are as in the table.
  If you want the table's one Guard: `bash burrow/levels11-tools/14/build.sh guard=1`. Nothing else changes; only that answer is gone.
- **The stair is two things at once.** It catches the band under the lip, as in the table, and it is the scout's own way over a crack into the cave. So a stair
  that gets the scout home is always one that saves the band: there is no stair that looks right and kills.

## For Levels 18, 19 and 20, which reuse this idea (all in `burrow/levels11-tools/14/gen14.py`)
- The fall at the lip is 194 (deadly over 175). A stair under it catches the band after 95 to 170, by where it was begun.
- What makes ONE Build fair from everywhere: the scout lands at the foot of a slope of STONE that climbs away from the lip (0.62 up per unit along, 95 wide, its first 12
  units steep: 30 up). Going up it, every Build is refused, because the slope is in the way; coming down, every Build crosses. In the last 12 units before the cave's edge it is refused again.
- The cave's edge stands 42 above the slope's foot and is ice: nobody gets in without the stair, and a Tunnel given too early is refused and kept.
- On the run above, the roof is 20 over the floor (a lemming needs 17, the first twig 21), so every Build there is refused and kept. That roof must be ICE: a tunnel is 21 tall and clips a snow
  roof by one row, and a Tunnel tapped near the run's end wall was then taken and wasted.
- Give a turned-back band no room behind the burrow hole: a Build tapped there was taken. A bank right behind the hole (the burrow's own picture hides it) closes that.

## The idea, to tell a player after winning
It was too far for all of them to fall, but one could float down alone.
That one laid steps right under the edge, so the others had a much shorter way to fall, and it opened the way through to the door.
The guard kept everyone back until all was ready.

## The solution (`demo.js`): ten home in 66.95 s
1. Glide to the first lemming, on the run (x 200, 5.8 s). 2. Guard to the second, before the lip (x 240, 8.5 s). 3. Build to the scout as it comes back down the slope (x 345, 19.3 s).
4. Tunnel to it on the cave floor (x 218, 30 s). 5. The guard sent walking (33 s): all land on the steps. Tray: Guard 2, Tunnel 1, Glide 1, Build 1; eight of ten pass.

## Done
- `burrow/game/levels/the-scout/`: `blueprint.json` (from `gen14.py`), `demo.js`, and what the tool builds. `start.jpg` is the flat picture, the same file as `start_flat.jpg`.
- `burrow/levels11-tools/14/`: the generator, the measuring scripts, `proofs.sh` (runs every proof again, under an hour), `tables/`, `check/` (the independent checker's scripts and report), `page_shots.jpg`.

## Not done
- No path-traced picture: that is queue job X14. The level is in no list and no pack: that is yours.

## Checked (what, how, by whom, the numbers)
Every number in this part is from the final ground (`mask.bin`, md5 `bea4cac5...`) unless it says otherwise. B = this chat's scripts; C = the independent checker's own scripts (Opus, built
nothing of it), which I ran again after mending what it found.
- **Sweep** (`node tests/sweep.mjs --level the-scout --all --spare`), rows by outcome:

  | tap | all home | pass | refused | not reached | stuck | lost |
  |---|---|---|---|---|---|---|
  | Glide | 42 | 0 | 0 | 0 | 0 | 0 |
  | Guard | 5 | 15 | 0 | 0 | 43 | 12 |
  | Build | 20 | 0 | 113 | 6 | 0 | 0 |
  | Tunnel | 14 | 0 | 205 | 23 | 0 | 0 |

  Every row still stuck or lost is the Guard on the wrong one:
  - 43 stuck (x 87 to 285): the Guard given to the FIRST lemming, the scout itself, so nobody can go ahead. Nobody is lost. Most say "spare 0" only because the sweep sends BOTH guards
    walking at once when the game is stuck. A player sends the first one: see d, ten home.
  - 3 lost (x 87 to 100): the Guard given by the burrow after the first three are past it: those three walk over the lip. Too late, in plain view; "spare demo".
  - 9 lost (x 286 to 305, y 594 to 567): the Guard given to the scout down below while nobody holds the band above, and it walks over the lip. With the other Guard above in time it costs nothing (C's taps 4 to 6: ten home).
- **a.** One open drop, its lip in view, no water anywhere. From the map: the run's floor 400, the next floor under the lip 594.
- **b.** No taps: the first loss comes 10.3 s after the first one is out; the level is lost at 14.1 s. The first tap that is needed is at about 9 s.
- **c.** Guard on the second lemming, anywhere from the burrow to the lip (x 87 to 285, 8 s of walking): ten home. On the third: nine. On the fourth: eight. On the fifth: lost. The Glider on the first: ten,
  on the second nine, the third eight, the fourth lost. (B every 3rd frame; C every 2 units.)
- **d.** The Guard wrongly on the first. The answer: the Glider to it (a guard can take one), the other Guard to the one nearest behind it, the first sent walking: it turns at the second and floats down. Ten home in
  384 of 396 tries (B) and 1280 of 1340 (C). Every miss is a first Guard within 8 units of the burrow hole, that is in the first third of a second the first lemming is out: the others then stand on one and the same
  spot, and the second Guard holds nobody. Nobody is lost by it until a guard is sent walking, and "Start again" costs a second of play.
- **e.** A Build on every walker at every frame: taken only on the way down the slope (x 377 to 295), ten home every time (459 games); refused and kept everywhere else ("No room to build here."). A Tunnel on every walker at
  every 3rd frame: taken only on the cave floor going left, ten home every time; refused and kept everywhere else. One extra tap of any job on every walker every half second (C, 2694 taken): under eight home
  14 times, 11 of them the Glider given to the fourth or fifth after the first had gone without, 3 the Guard of d's first third of a second. Random odd taps, one to four a game (C, 28,572 games): what loses is a guard sent
  walking over an open drop, the Glider or both Guards on odd ones; no Build and no Tunnel was ever wasted.
- **Slow play** (B): Build, Tunnel or the guard's release held back by up to a minute: ten home. The Guard 1 s late ten, 2 s late nine. The guard sent walking before the steps stand loses those who reach the lip too early (nine at once, none from 12 s on).
- **Frame steps**: the Builds at every frame, c, d and the demo again at 1/60 and at 0.05 s a step: the same answers (`tables/frames.txt`).
- **Can the idea be skipped?** No way found. By the ground: nobody but the one glider survives the lip without the steps; nobody gets into the cave without them (42 of ice) or to the door without the Tunnel.
  @@HUNT@@ One job taken out, C's player (200 games each): at most 0 home without Glide, Build or Tunnel, 2 without a Guard.
- **Solver**: `node tests/solve.mjs the-scout report --sims 20000 --seed 1`: the designer's solution passes, no other win among 20,000 plans, at most 1 home. Its plans never send a guard walking, so it cannot win this level by itself; that is why there is a search of our own. Every tap 1 s late: ten home; 200 sloppy runs up to 2 s late: 76% pass; tightest tap the Guard, 1 s.
- **Fuzz**, 1000 games each on seeds 13, 59, 17 and 71: 0 failed. (Seed 71: the game's "stuck" withdrawn without help in one game, the known kind that does not count.)
- **Soft spots**: no Tunnel is needed on a stair; the longest stair ends 14 short of the plug; no ice behind a thin skin of snow; nothing within 30 of the picture's side; one Build and one Tunnel, so no two workers on one ground.
- **The page**: packed in a scratch copy of the game, in Level 10's place: `check_packed` plays it to ten home at 1x and at 4x (`tables/check_packed_scout.txt`; its two FAIL lines are only the place and name it stands in for). Phone pictures of that page: `page_shots.jpg`.
- **The independent check** (`check/REPORT.md`; made on the ground before the last mend): claim 1, a, b, c and the other frame steps CONFIRMED; d CONFIRMED with a correction; the soft spots only partly checked; e NOT CONFIRMED: with a guard by the burrow, a lemming
  turned back behind the hole could be given the Build, which was spent on a stub. MENDED by the bank behind the hole: its replay (`check/burrow_build.mjs`) now says "taken 0" on all 20 lines. Its first ten taps now end with nine or ten home. (On the
  mended ground two things in its output are only the scripts': `fine.mjs` sets lemmings down by hand at x 40 to 85, which is solid bank now; tap 11 waits for one behind the hole, where nobody can be, and then sends the only guard
  walking.) Its other remarks are points 1 to 3 below.

## Not checked
- The checker did not see the mended ground itself: I ran its scripts again. No real phone and no real taps in the page (only its demo, in headless Chrome). `rules_fair` was run at setup (788); no rule, test or tool was touched.

## A first-time player
Most likely the Guard first, on the first one near the edge: all are held, nobody is lost, and nobody can go down. Then the answer of d, or "Start again". Or the Glider first and a moment of watching: the next one falls, then the Guard: eight or nine
home, a pass. The checker did that from the picture and won with eight. A Build at the edge and a Tunnel too early are refused and kept. Tapping blindly wins 14 of 600 games (C).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge: `burrow/game/levels/the-scout/`, `burrow/levels11-tools/14/`, this note. By eye: `burrow/game/levels/the-scout/sketch.png`, `burrow/levels11-tools/14/page_shots.jpg`.
1. **A little easy for its place**, says the checker: fair and forgiving, and a player can pass with eight by reacting to the first fall. I left it: every cure I could think of (the band closer together) makes the two first taps harder to hit, not the idea harder to have.
2. **Build is refused in the last 12 units before the crack**, just where a bridge looks natural. It is kept, and the scout is back on the slope within 5 seconds. A stair begun there could not reach the cave, so "taken" would be worse.
3. **The run is as low as a dug tunnel** (20; a lemming is drawn about 30), so the waiting band's heads stand before the ice above it, as in any tunnel they dig. In the page it reads well to me. A higher roof would let Builds be wasted up there.
4. **For the picture (X14):** the foot of this drop is where the scout works. `--deep` as on Levels 7 to 10 would bury the slope, the crack and the cave's edge in black: only a little of it, or none. The ice face at x 79 to 86, y 364 to 389 is hidden by the burrow's own picture.
5. No pull request was opened: the lead fetches the branch, and one on the public repository would send James a notice (as the Level 10 chat decided). The `add_repo` tool was not in this session; the repository was already attached.
6. Budget: the whole job went past 300,000 tokens (this chat, 96,000 of its Sonnet helper, 186,000 of the checker). After the checker's report I did only the mend and the proofs again.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
