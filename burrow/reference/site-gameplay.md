# Gameplay specification: Lemmingfall and Critter Rescue

Source files (read only):
- `/home/claude/jjhq-games/lemmings/index.html` (Lemmingfall)
- `/home/claude/jjhq-games/critter-rescue/index.html` (Critter Rescue)

How facts were checked:
- Everything comes from reading the code. No browser was used, so visual and audio descriptions come from the drawing and sound code, not from seeing or hearing the game.
- Critter Rescue: the game's own scripted routes (`window.__critterTest`) were run headless in Node at base (phone) timings. All 35 levels met quota.
- Lemmingfall: physics was run headless with a stubbed page for a few behaviours (marked "confirmed headless"). The solvability of its 12 levels was NOT verified.
- All distances are world units (canvas pixels). "Feet point" means the creature's `x,y`.

---

# GAME A: LEMMINGFALL

## A1. What it is
Small blue-robed, green-haired creatures drop from a hatch and walk on their own across a single fixed screen of earth, steel and water.
The player picks a job and taps a creature, to get a quota through a stone exit before the clock ends.
Minute to minute: look at a paused preview, press Play, watch the march, pick a job in the bottom bar, tap the right creature at the right moment, tap a floating TAP badge to free blockers, optionally raise the release rate.

World: `W=430, H=852`. Terrain area is `BOT=752` tall. Terrain is a grid of `C=2` px cells, `GW=215` by `GH=376`. Cell values: 0 empty, 1 earth, 2 steel, 3 builder brick.

## A2. Jobs (`SK`, `assignTo`, `eligible`, `step`)

Order in the bar: Climb, Float, Bomb, Block, Build, Bash, Mine, Dig. Only jobs with a count above 0 on the level are shown (`buildBar`).

Who can receive a job (`eligible`):
- Climb, Float: any living creature that does not already have it.
- Bomb: any living creature not already counting down.
- Block, Build, Bash, Mine, Dig: only a creature in state `walk`. So a digger, basher, miner, builder, blocker, faller, climber or shrugging creature cannot be given one.

A job in progress cannot be cancelled or swapped. Only Climb, Float and Bomb can be added on top.

Work jobs act in ticks. The timer `a.dig` must exceed the tick, then resets to 0, so at 60 fps the real tick is a little longer than the nominal one.

### Climb
- Permanent flag `climb`. Triggers when a walker meets a wall too tall to step up.
- Rises 46 px/s, direction unchanged.
- Tops out when no solid at `(x+dir*5, y-16)`: moves 7 px forward and walks.
- Fails and falls if solid at `(x-dir*3, y-40)` (overhang behind the head), or if no solid at `(x+dir*5, y-4)`.
- Can climb steel. A failed climber does not turn round: it lands, walks into the same wall and climbs again, forever.

### Float
- Permanent flag `float`. Fall speed capped at 50 px/s instead of 270. Immune to fall death for the rest of the level.
- Can be given mid-fall, which slows the fall at once.
- Does not protect against water or falling off the bottom.

### Bomb
- 5 second fuse (`a.bomb=5`), number shown over the head.
- For the first 4 s the creature carries on as normal. In the last 1 s it freezes in place (even in mid-air), with a "dizzy" pose.
- Then `explode`: clears a 68 by 68 square (plus/minus 34) centred at `(x, y-8)`. Removes earth and bricks, not steel. Reaches 26 px below the feet.
- Only the bomber dies (counted as lost). Neighbours are unharmed.
- A bomber in its last second cannot exit or drown.
- A blocker given Bomb keeps blocking until it explodes.

### Block
- Creature becomes `block`, stands still and turns walkers who approach: `|dy|<22`, `|next x - blocker x|<13`, and only if walking toward it.
- Only walkers are turned. Climbers, builders, bashers, miners and fallers pass.
- Lasts until freed, bombed, or the ground under its feet goes (then it falls, lands and is an ordinary walker).
- A blocker cannot exit while blocking.
- Freeing, in `Fun` and `Tricky` tiers: tap the raised TAP badge. It walks toward the exit's side. Free of charge, no job refunded.
- Freeing, in `Taxing` and `Mayhem` tiers: the badge reads TOOL and tapping it only shows a hint. Use dig, build or bomb. No playable level is in these tiers yet.

### Build
- 14 bricks (`a.build=14`), one per tick of 0.26 s (about 3.7 s in total).
- Each brick is 7 cells (about 14 px long, 2 px thick), in a shallow step: `setG(x+dir*i, y+2-floor(i/5)*2, 3)` for i = 0..12.
- After each brick the builder moves 10 forward and 4 up. A full stair is 140 long and 56 high (slope 0.4).
- Never overwrites existing solid.
- Ends when bricks run out, or solid is at `(x+dir*8, y-20)`. Both show "Out of bricks!" and a 0.6 s `shrug`, then walking in the same direction.
- A builder ignores blockers. A second Build can be given after the shrug to extend the stair.

### Bash (sideways)
- Tick 0.12 s, moves 4 px per tick (about 30 px/s).
- Each tick clears a box centred `(x+dir*10, y-10)`, half-width 12, half-height 14, so from `y-24` to `y+4`.
- Probes `x+dir*18` at heights `y-8, y+8, y+22, y+36`. Stops if any probe is steel (before cutting), or if after cutting all four are empty.
- No check for ground under the feet: a basher can walk on air while anything is ahead within 36 below.
- Because two probes are below the feet, a basher on flat thick ground never "runs out" of wall. Confirmed headless on level 1: given on flat ground it ran 9.5 s and 284 px, shaving the surface, until the ground ahead ended.

### Mine (diagonally down)
- Tick 0.12 s, moves 4 forward and 2 down per tick (about 30 px/s forward).
- Clears a box centred `(x+dir*8, y-2)`, half-width 11, half-height 13.
- Stops if steel at `(x+dir*20, y)`. Falls if no solid at `(x+dir*6, y+12)`.
- No screen-edge check.

### Dig (straight down)
- Tick 0.12 s, 4 px per tick (about 30 px/s).
- Clears a box centred `(x, y+2)`, half-width 20, half-height 8. The shaft is about 42 wide.
- Stops if steel at `(x, y+14)`. Falls if nothing solid at both `y+10` and `y+6`.

All digging jobs use `setGE`, which never removes steel.

## A3. Creature rules (`spawn`, `step`)

- Walking speed: 42 px/s. Frame step is capped at 0.05 s (`loop`).
- Walls: turn at screen edges `x<6` or `x>424`, and at walls too tall to step up.
- Step up: if solid at `y-6`, probe upward in 2 px steps to 16. Obstacles up to about 20 px above the feet are walked over. Taller ones turn the walker (or start a climb).
- Step down: ground within 12 px below is followed (about 2 px per frame). A bigger gap starts a fall.
- Falling: gravity 540 px/s2, top speed 270 px/s (float: 50). No sideways drift.
- Fatal fall: landing with `y - fallFrom > 170` and not a floater.
- `fallFrom` for a new spawn is the hatch y, although it appears 16 px below that. So the first drop is fatal at more than 154 px below the appearance point.
- Water: feet point inside a `water` rect kills at once, in any state.
- Falling below `y = 776` kills.
- Time: when the clock hits 0 everyone still out dies and the level ends.
- Entry: from one hatch at `(hatch.x, hatch.y+16)`, state `fall`. First one 0.7 s after Play.
- Spawn interval: `max(0.2, 1.65 - rate/62)` seconds. Rate 40 = 1.00 s, 45 = 0.92 s, 50 = 0.84 s, 99 = 0.20 s.
- Direction: the first walks right. On levels with `alt:1`, every second creature walks left. (`l.dir` is supported but no level sets it.)
- Exit: instant when `|x - exit.x|<25` and `exit.y-38 < y < exit.y+8`, in any state except blocking (a faller passing through is saved). No queue or exit animation.

Level end (`step`, `finish`):
1. Clock reaches 0.
2. All spawned and none alive.
3. Quota impossible (`saved + alive + unspawned < save`) and no bomb ticking: ends early.
4. Quota met and every living creature is a blocker (even if the hatch has not finished).
5. Quota met, all spawned and only one creature left alive: ends at once without waiting for it.

Win is `saved >= save`.

## A4. Levels (`const L`)

36 slots. Levels 1-12 are playable (`PLAYABLE=12`). Levels 13-36 are locked empty stubs named "Design stage" (tiers: 13-18 Tricky, 19-27 Taxing, 28-36 Mayhem). All terrain is hand-written polygons on one 430 by 752 screen. There are no generated layouts; only the textures are procedural.

| # | Name | Tier | Creatures / save | Rate (interval) | Time | Jobs |
|---|------|------|------------------|-----------------|------|------|
| 1 | Just dig! | Fun | 10 / 8 | 40 (1.00 s) | 120 | Dig 3 |
| 2 | Only floaters can survive this | Fun | 12 / 10 | 45 (0.92) | 120 | Float 12 |
| 3 | Tailor-made for blockers | Fun | 20 / 19 | 50 (0.84) | 150 | Block 2 |
| 4 | You need bashers this time | Fun | 20 / 16 | 50 | 150 | Bash 2 |
| 5 | Mine your way down | Fun | 20 / 16 | 50 | 150 | Mine 2 |
| 6 | Climbers only | Fun | 12 / 10 | 40 | 150 | Climb 12 |
| 7 | Builders will help you here | Fun | 20 / 16 | 50 | 150 | Build 2 |
| 8 | Bomb the floor | Fun | 20 / 17 | 45 | 150 | Bomb 1, Block 1 |
| 9 | Hold them, build the bridge | Fun | 24 / 20 | 50 | 180 | Block 1, Build 2 |
| 10 | Mind both ends | Tricky | 24 / 20 | 45 | 180 | Block 2, Build 1 |
| 11 | Steel won't budge | Tricky | 24 / 20 | 50 | 180 | Block 1, Mine 1 |
| 12 | Three tools, one road | Tricky | 24 / 20 | 50 | 210 | Block 1, Build 1, Bash 1 |

Layouts and intent (y grows downward; "intent" is inferred from the geometry and job list):

1. **Just dig!** Hatch (72,222), exit (362,354). A full-width slab (top about y 228-246, bottom about 300-322) lies over a full-width lower ground (top about 344-362). Dig anywhere on the slab and drop a short, safe distance. Teaches selecting a job and tapping.
2. **Only floaters.** Hatch (70,176), exit (365,632). Three staggered ledges at about y 190-200, 406-420 and 626-640 going down and to the right, plus a small left pocket at 650+. Each drop is over 200, so every creature that will be saved needs Float. Teaches tapping each one, and timing.
3. **Blockers.** Hatch (235,258), exit (112,276). A floating island x 55-356, top about 270-290, far above a floor at about 610. Walking off either end is fatal. A blocker on the right turns the crowd back to the exit on the left. The second blocker is insurance. Saving 19 of 20 allows leaving one blocker behind.
4. **Bashers.** Hatch (72,280), exit (368,408). Left shelf at about y 300, a tall wall x 206-286 (top about 180, bottom about 430-470), a right ledge at about 402-414, and a floor near 650. Bash through the wall and drop about 110 to the right ledge.
5. **Mine your way down.** Hatch (70,240), exit (388,466). A thick slab x 0-340 (top 250-264) touching a lower block x 330-430 (top 462-472). Walking off the slab's right end is a fatal 200 drop. Mine a diagonal ramp down. Teaches where to start a diagonal.
6. **Climbers only.** Hatch (76,500), exit (368,298). Low left ledge at about y 515, and a tall mass x 214-430 (top 292-304): a wall of about 220. Every creature to be saved needs Climb.
7. **Builders.** Hatch (70,300), exit (372,318). Two pillars with tops about 312-330 and a gap x 182-285 (about 100) over water at x 150-340, y 690+. One stair (140 long) covers it; the second Build is spare.
8. **Bomb the floor.** Hatch (90,260), exit (82,382). A thin top platform x 30-366 (y 270-302), a middle floor x 70-216 (top about 376-386) with a low right-hand wall rising to y 352, a bottom floor at 700. Water at x 216-430 y 430 and x 0-70 y 376, so both ends of the top platform are deadly. Block to hold the crowd, bomb a hole, drop, walk left to the exit.
9. **Hold them, build the bridge.** Hatch (170,278), exit (392,250), alternating directions. Left island x 80-266 (top 290-302), right pillar x 350-430 (top about 250), water below. Block the left end, build up and right across an 88 gap that rises about 50. The build must start about 120-140 px short of the pillar.
10. **Mind both ends.** Hatch (225,298), exit (410,300), alternating. Island x 120-332, pillar x 388-430 slightly higher, water below. Two blockers and one builder: protect the left end and bridge the right.
11. **Steel won't budge.** Hatch (105,280), exit (388,406), alternating. Left shelf x 70-262 with an 80-high step at x 202, a steel block at x 258-325 y 170-308, and a lower ground x 255-430 at about y 404. Block the left end, mine down and right under the steel. Introduces steel.
12. **Three tools, one road.** Hatch (290,278), exit (18,250) on the far left, alternating. Right island x 210-376, a gap, a higher pillar x 70-134 (top 246-254), a thin tall wall x 30-74 (top about 146), and the exit ledge. Block the right end, build left onto the pillar, bash through the wall. First three-job sequence.

## A5. Difficulty

- Dials used: quota (80-95 percent), creature count (10 to 24), number of job types (1 up to 3), clock (120 to 210 s, generous), alternating directions from level 9, water from level 7, steel from level 11.
- The rate barely varies (40-50).
- Levels 1-7 each teach one job. Levels 8-12 combine two or three.
- Likely spikes: level 3 (save 19 of 20 while learning), level 8 (bomb fuse timing, deadly ends), level 9 onward (two directions, so losses start within about 2 s of release), level 12 (ordered sequence). Levels 9-12 allow 4 losses.
- A header comment in `L` says levels 1-12 are "built and proved" and 13-36 await approval.
- Confirmed headless: with no input, none of levels 1-12 saves anyone.

## A6. Controls and camera (phone)

- Fixed single screen. Stage is letterboxed to the ratio 430:852. No zoom, no pan, no scroll.
- Flow: title screen ("COMING SOON" badge, big Play) -> level preview (terrain visible, clock stopped, nobody spawning, big Play) -> game.
- Pick a job: tap its button in the bottom bar (acts on `pointerdown`). The bar also has a Pause tile. Then tap a creature.
- The first job with a count is preselected. When a job hits 0 the next available one is selected automatically.
- Tap targeting (`assign`, `nearestLem`): distance from the tap to `(x, y-16)`. A candidate must be within 60 and score below 48.
- For Dig, Bash, Mine, Build and Block, beyond 14 px the score is `distance - dir * x * 0.22`, meant to favour the leader of the crowd (see A9 for its flaw).
- If the nearest creature already has the permanent job and no eligible one is within 34, the game says so instead of redirecting.
- TAP badge: at `(x, max(64, y-118))`, hit area an ellipse of radius 44 by 32. Checked before any job, and costs nothing.
- Release rate: minus and plus buttons, step 5, from the level's own rate (floor) to 99.
- Pause: gear (top left) or the Pause tile. Menu: Keep rescuing, Restart level, Levels, Music on/off, Nuke, JJHQ home.
- Nuke: stops the hatch and gives everyone alive a fuse of `0.3 + i*0.07` s. They freeze at once and explode in turn.
- Home button (top right) leaves immediately with no confirmation.
- No fast forward, no undo, no rewind, no slow motion, no keyboard controls.
- Aiming help: the preview, a green ring on the creature under a moving pointer (`hoverLem`, mostly useful with a mouse), and a ring with arrow for 1.5 s on the creature tapped. You cannot assign while paused.
- `?level=N` (1-12) opens that level's preview directly.

## A7. Feedback and feel

- On assignment: ring on the target, a short square-wave beep pitched per job (climb 660, float 990, bomb 440, block 550, build 740, bash 330, mine 390, dig 300 Hz), and a one-line hint such as "Digging down!".
- Refusal: low 220 Hz beep and a reason in the hint strip.
- Working: dirt particles (max 240), swinging sprites with squash.
- Loss: a fall splat leaves a squashed sprite fading over 0.85 s (180 Hz). Water gives a particle burst (160 Hz). A bomb gives debris and a 90 Hz sawtooth.
- Home: the creature vanishes with a 990 Hz beep.
- Art: photo-style sprites (four walk frames plus one per state), embedded as data. Shadows that shrink with height, tilt on slopes, grass-capped earth, riveted steel, animated water, torch flicker at the exit, textures varied per level.
- Win or lose: card after 0.5 s, "Saved!" or "Oh no!", with "You saved X of N - needed Y". Buttons ignore taps for 0.7 s. Next level only on a win below level 12. No win or lose sound, no confetti.
- No stars, medals, score or completion record. `localStorage` holds only `lemfallLevel` (last level loaded) and `lemfallMute`. All 12 are selectable from the start.
- Level select: a 4-column grid of 36; 13-36 greyed and disabled.
- HUD: level name, tier, "n of 36", "Save x of y"; stats OUT, IN saved/quota, TIME m-ss, RATE.
- Tutorials: none beyond the job hint line and the preview.
- Music (`TUNES`, `music`): four looping tunes in an oom-pah band style, chosen by level number mod 4: an original, London Bridge, Rondo alla Turca, another original. Harmony added on alternate loops. Silent while paused.

## A8. Hazards and other creatures
Only water, steel (a barrier, harmless), long falls and the bottom edge. No traps, enemies or moving objects.

## A9. Unfinished, broken or contradictory

1. **Long falls can be survived by accident** (confirmed headless). On landing, if `|x - airX| > 35` the code resets `fallFrom` to the landing point. `airX` is only updated when walking off a ledge, so it goes stale. A creature that falls after digging, mining, bashing or losing its footing far from its last walk-off can survive any height. A 500 px fall was survived.
2. **Falls pass through thin bridges** (confirmed headless). Landing checks one point per frame. At 270 px/s (4.5 px per frame at 60 fps) a 2 px brick floor was passed through in 24 of 30 trial drops.
3. **Tap bias depends on screen position.** For directional jobs the score adds or subtracts `x*0.22`. For a left-walking creature, beyond 14 px it must satisfy `distance + 0.22x < 48`, so on the right half only near-exact taps work. For right-walkers on the right, a creature up to 60 px away can beat one tapped almost directly.
4. **Bash on flat ground runs on** (see Bash). It can also walk on air.
5. Climber under an overhang loops forever.
6. `shrug` (after building) does not check for ground, so a creature can hang in the air for 0.6 s.
7. Early finish rules 4 and 5 can end a level while more creatures could still be saved or released.
8. The title screen and share metadata say "Coming soon" while 12 levels play.
9. HUD counts "of 36" although 24 are empty.
10. `Taxing`/`Mayhem` blocker rules exist with no level using them. No sound on win or loss.

---

# GAME B: CRITTER RESCUE

## B1. What it is
Cute critters (panda, robot, dragon, owl, each with a name and often a Santa hat) drop from one or two hatches onto a tall portrait screen of ledges and march by themselves.
The player picks a job and taps a critter, to get a quota into a gingerbread home, using ledges, pools, brambles, candy gates, buttons, belts and magic doorways.
Minute to minute: read a lesson card, press Play, pick a job from a floating rail, tap the right critter at the right spot, optionally run at 2x, press Done once the quota is met or keep going for stars.

World: `W=480, H=960`, grid `CELL=6` (80 by 160). Cell types: `EMPTY 0, DIRT 1, STEEL 2, BRICK 4, GATE 8`. Off the left or right of the grid counts as steel.

## B2. Jobs (`SKILLS`, `assignSkill`, step functions)

Order: Blocker, Digger, Builder, Basher, Miner, Climber, Floater. Only jobs the level provides appear. A refused assignment never consumes a job and shows the reason in a speech bubble on the critter.

| Job | Can be given to | Extra conditions |
|-----|-----------------|------------------|
| Floater | walker, faller, blocker | not already floaty |
| Climber | walker, blocker | not already a climber |
| Blocker | walker | |
| Digger | walker, blocker | ground present; not steel or gate at `y+3` |
| Miner | walker, blocker | ground present; not steel or gate at `(x+10*dir, y+3)` |
| Builder | walker, blocker | |
| Basher | walker, blocker | a solid within 8-44 px ahead at `y-12`, else "No wall here!" |

A digger, miner, basher, builder or climber cannot be given anything until it returns to walking (not even Floater).
Action timers reset to a fixed value after each swing, so real intervals round up to whole frames.

### Blocker
- Stands still. Turns any walker with `|dy|<26` and `|dx|<21`, from either side. Each walker has a 0.8 s cooldown between turns.
- Only walkers are turned.
- Has no ground, water or hazard check: it stays put even if the floor under it is removed.
- Shows a red X badge. Tapping it with no job selected releases it (`releaseBlocker`): it follows a walker within 60 px height, else heads toward the exit. Free.
- Can be turned into a Digger, Miner, Builder or Basher.
- Auto-release: once all have spawned and only blockers remain, they all set off home ("my turn!").

### Digger
- First swing after 0.05 s, then every 0.32 s: 6 px down per swing (about 18 px/s).
- Removes one row, `x-9..x+8` (3-4 cells, 18-24 px).
- Stops with a clang on steel at `y+3`. Falls when the ground is gone. Removes bricks as well as dirt.

### Basher
- Every 0.34 s: removes `x+4..x+27` ahead, `y-23..y-1`, then moves 7 px (about 20 px/s).
- Stops after 2 empty swings once it has hit something, or 12 empty swings if it never did.
- If a swing finds steel and removes nothing: stops and turns round.
- Falls if the ground goes (snaps down drops under about 24 px first).
- Cannot remove steel or gate. Ignores blockers, pools, brambles and the exit while working.

### Miner
- Every 0.34 s: clears a diagonal band (eight 16 by 16 squares from `(x+2*dir, y-16)` to `(x+26*dir, y+10)`), then moves 9 forward and 6 down (slope 2:3).
- Same stop rules as Basher, but 14 empty swings if it never hit anything. Falls if the ground goes.

### Builder
- 12 bricks. First after 0.08 s, then every 0.26 s (about 3.2 s).
- Each brick is one row, 3-4 cells wide, placed 12 forward and 6 up. A full stair is about 144 long and 72 high (slope 1:2).
- If the way ahead is blocked and there is head room, it stacks bricks under itself and climbs straight up. If there is no head room (solid at `y-30`), it stops and turns round.
- Warns at 3 bricks ("Nearly out of bricks!"), says "All built!" at the end, then walks on the same way.
- Can reach home while building. Passes over brambles and pools.

### Climber
- Permanent. When a walker meets a wall it cannot step over, it climbs at 40 px/s.
- Cannot climb candy gates ("Too slippery").
- Ceiling at `y-32`: "Bonk", turns round, falls, and will not climb again for 2.5 s.
- Tops out when clear ahead and there is ground 12 px forward. Also gives up at `y<34`. Climbs steel.

### Floater
- One brolly for one big drop. Opens only once the fall exceeds 215 px.
- Open: fall capped at 56 px/s, drifting 10 px/s in the walking direction.
- Folds and is used up on landing. A short fall does not use it.
- Given mid-fall beyond 215, it opens at once.
- If the fall passes 460 px (`BROLLY_MAX`) the brolly flips inside out and the critter will land dizzy.

## B3. Creature rules (`stepWalker`, `stepFaller`, `spawnCritter`, `stepGame`)

- Walking speed `WALK_SPEED=44` px/s. On a belt: the belt's direction is forced and its speed added (about 110-130 px/s).
- Walls: turn at `x<16` or `x>464`, and at anything too tall.
- Body check (`bodyBlocked`) at 8 px ahead, heights `y-9` and `y-19`. Bricks block only at head height, so stairs never trap anyone from below.
- Step up: tries lifts of 6, 12, 18. Step down: snaps to ground up to about 24 px below; otherwise falls.
- Falling: gravity 920 px/s2, top 440 px/s. The path is scanned every 3 px, so floors cannot be tunnelled.
- Fatal fall: more than `SAFE_FALL=215` px without an open brolly. The critter is "dizzy" (lost).
- Water: walker or faller with `x` in the pool and `y` in `[pool.y+4, pool.y+h+30)`.
- Brambles: walker or faller with `x` in the patch and `y` in `(hz.y-12, hz.y+6]`.
- Falling below `y=984`: lost.
- Entry: first at 0.45 s, then every `spawnEvery` s, falling from the hatch. With two hatches they alternate (left walks right, right walks left), so each hatch releases at half the pace. The release rate cannot be changed by the player.
- Exit: walker, builder or climber with `|dx|<24` and `|dy|<38`. A faller must land first. A 0.65 s cheer, confetti, then gone.
- Buttons (`switches`): a walker within 20 by 30 opens its gate permanently.
- Doorways (`portals`): a walker within 17 by 32 teleports to the twin, works both ways, optional forced direction, 2.5 s cooldown.

Level end:
1. Time limit (levels 11-35). Passing still counts if the quota is already met.
2. Nobody left.
3. Quota impossible for more than 2.2 s.
4. Only ex-blockers left and nobody has reached home for 30 s.
5. The player presses Done (appears once the quota is met).

## B4. Levels (`LEVELS`)

35 levels, all hand-written rectangles (`R(x,y,w,h,type)`) on one 480 by 960 screen. Nothing is generated (only the menu thumbnails and textures are drawn from the data).
Chapters (`LEVEL_CHAPTERS`): 1-10 Sunny Meadows, 11-20 Candy Factory, 21-30 Twilight Peaks, 31-35 EXTREME.
Typical building blocks: ledges 34 tall spaced about 145 (safe drops), thick blocks 110 tall (need Miner), walls 42 to 54 wide and 108 tall (bash, climb or gate), a bottom floor at y 900, a raised home step `R(336,852,144,108)` (needs a Builder).

Abbreviations: Bl blocker, Dg digger, Bu builder, Ba basher, Mi miner, Cl climber, Fl floater. "-" time means no limit (the clock counts up). "Every" is seconds between releases.

| # | Name | Total / save | Every | Time | Jobs |
|---|------|--------------|-------|------|------|
| 1 | Walk Home | 8/6 | 1.8 | - | none |
| 2 | Block the Drop | 8/6 | 1.8 | - | Bl2 |
| 3 | Dig Down | 8/6 | 1.8 | - | Dg6 |
| 4 | Build Up | 8/6 | 1.8 | - | Bu4 |
| 5 | Bash Through | 8/6 | 1.8 | - | Ba3 |
| 6 | Climb | 8/6 | 2.2 | - | Cl10 |
| 7 | Float Down | 8/6 | 2.2 | - | Fl20 |
| 8 | Two Jobs | 10/7 | 1.9 | - | Dg3 Bu3 |
| 9 | Steel & Water | 10/7 | 1.9 | - | Bl2 Dg3 |
| 10 | Grand Rescue | 12/8 | 2.0 | - | Ba2 Fl14 Bu3 |
| 11 | Mine Diagonal | 10/9 | 1.65 | 80 | Mi1 |
| 12 | Candy Gate | 10/9 | 1.65 | 85 | Bu1 |
| 13 | Magic Doorways | 12/11 | 1.65 | 85 | Bu1 |
| 14 | Beltway | 12/11 | 1.65 | 90 | Bu1 |
| 15 | Two Hatches | 14/13 | 1.15 | 100 | Ba1 Bu1 |
| 16 | Scout Ahead | 12/11 | 1.6 | 80 | Cl1 Bu2 Bl1 |
| 17 | Bramble Patch | 12/11 | 1.6 | 80 | Bu2 |
| 18 | Deep Down | 14/13 | 1.55 | 70 | Mi1 Ba1 Bu2 |
| 19 | Factory Floor | 14/13 | 1.55 | 75 | Bu1 Bl1 |
| 20 | Rescue HQ | 16/15 | 1.0 | 85 | Mi1 Cl1 Bu2 |
| 21 | Dig Bash Build | 14/13 | 1.5 | 85 | Dg1 Ba1 Bu3 Bl1 |
| 22 | Scout & Mine | 14/13 | 1.5 | 80 | Cl1 Mi1 Bu2 Bl1 |
| 23 | Belt Gate Pools | 16/15 | 1.5 | 75 | Bu1 Bl1 |
| 24 | Twin Trouble | 18/17 | 1.0 | 95 | Ba1 Bu3 |
| 25 | Float & Gate | 16/15 | 1.5 | 80 | Fl16 Bu2 Bl1 |
| 26 | Steel Maze | 16/15 | 1.5 | 80 | Bu4 Mi1 |
| 27 | Portal Panic | 16/15 | 1.5 | 85 | Dg1 Bu3 |
| 28 | Clockwork Factory | 18/17 | 1.45 | 80 | Bl1 Bu1 Mi1 |
| 29 | Twin Rescue Rush | 20/19 | 0.95 | 85 | Mi1 Cl1 Bu3 Bl1 |
| 30 | Grand Master HQ | 20/19 | 1.4 | 85 | Dg1 Ba1 Bu4 Bl1 |
| 31 | No Spares! (EXTREME) | 22/22 | 1.05 | 118, par 108 | Dg3 Ba1 Bu4 Bl1 |
| 32 | Gate Keeper (EXTREME) | 20/20 | 0.95 | 122, par 112 | Cl1 Bu3 Ba1 Bl1 Dg3 |
| 33 | Brolly Panic (EXTREME) | 16/16 | 1.0 | 64, par 56 | Fl46 Bu3 Bl1 Dg1 |
| 34 | Steel Prison (EXTREME) | 22/22 | 0.9 | 90, par 81 | Cl1 Mi1 Bu4 Ba1 |
| 35 | Twin Extreme (EXTREME) | 26/26 | 0.8 | 92, par 86 | Cl1 Mi1 Bl1 Bu3 Dg1 |

Tablets (window width 700 or more), non-EXTREME only (`startLevel`): time limit times 1.3 and release interval times 1.15.

Layouts and intent:

1. Six ledges zig-zag down to a bottom floor, exit (400,900). No jobs. Teaches watching and tapping to say hello.
2. Five ledges, pool to the right of the second-lowest drop and a pool across the whole bottom, exit (70,770). Block before the pools.
3. Four floors, each half sand and half steel, alternating sides, then a solid base. Dig each sandy half.
4. Level 1's ledges with home on a raised step (405,852). Build up at the end.
5. A dirt wall (54 wide) on the second ledge. Bash it.
6. The same wall in steel. Give each critter Climber before it.
7. Three platforms with two 310-430 px drops. Float before each drop (20 umbrellas for 8 critters).
8. Sand-and-steel top floor, ledges, raised home. Dig then build.
9. Dirt-and-steel middle floor and a side pool. Dig the dirt half, block above the pool.
10. Steel-free recap: a wall to bash, one huge drop to float (320 px), a step to build. Quota 8 of 12.
11. A 360 by 110 sand block. One miner. First time limit and first "one loss allowed".
12. A candy gate blocks the far drop; a button on the same ledge opens it on the return pass. One stair at the end.
13. A doorway from (405,315) to (200,605). One stair.
14. Two left-moving belts (speed 78 and 66), a split ledge, a bramble patch at x 180-280 on the lowest ledge. Build over the brambles.
15. Two hatches over split top ledges, teams meet in the middle, one wall to bash, one step to build.
16. Gate blocks the drop, its button is behind a steel wall: one climber scout fetches it. Then block at a pool, build over another, build home.
17. A pool on one ledge and brambles lower down. Two stairs, each started just before the trap.
18. Mine a thick block, bash a wall, bridge a pool, take a doorway near the bottom, build home. 70 s.
19. Belt, button-and-gate, blocker at a pool drop, stair over a second pool.
20. Two hatches. Scout over steel for the gate, mine a full-width thick floor, ride a belt, bridge a pool, build home.
21. Dig, bash, stair over a pool, block, stair over another pool.
22. Scout for the gate, mine down-left through a thick block, block, bridge, build home. Exactly one scout.
23. Level 19's shape with a faster belt (82) and harsher clock.
24. Two teams, one basher, a pool and brambles to bridge and a home step. Release every 1.0 s.
25. One umbrella per critter for the big drop, then button, gate, blocker, stair. 16 floaters for 16 critters.
26. Build over a steel stub, mine down-left, bridge two bramble patches, build home. Four builders for four uses.
27. Dig beside the steel to land past a button, open the gate, take a doorway to the far right, bridge pool and brambles, build home.
28. Level 19-style with faster belt (86): ride, mine, block, bridge. One of each.
29. Two hatches at 0.95 s: scout, mine, belt, brambles, home.
30. Dig, bash, bridge a pool, a long belt (440 wide, 78) pushes everyone back left, bridge brambles and a last pool.
31. Nine exact jobs: dig, bash, build over pool, block, build, dig, build over brambles, dig, build home.
32. Two gates and two buttons, a steel-walled button for the scout, then bash, dig, block, bridge, dig, brambles, dig.
33. Float three big drops per critter (46 brollies), bridge, dig, build over brambles, block, build home. 64 s clock.
34. Home on the LEFT (70,900). Scout, mine, bridge brambles and pool, bash, build over a steel stub, last brambles.
35. Two hatches, home on the left. Scout, bridge before the gate drop, mine, belt with brambles, block, dig, final stair.

Each level also has a lesson card (`teach`: icon, title, paragraph) and an in-game one-line `hint`.

## B5. Difficulty

- Quota: about 70-80 percent (levels 1-10), then exactly one loss allowed (11-30), then zero losses (31-35).
- Time: none (1-10), 70-100 s (11-30), 64-122 s (31-35) with a par for the third star.
- Release interval: 1.8-2.2 s, then 1.0-1.65 s, then 0.8-1.05 s.
- Critters: 8, up to 20, up to 26. Two hatches on 15, 20, 24, 29, 35.
- Jobs: generous early (spares), exact later (header comment and `toolAudit` say no spare builders that could bypass a gate or trap).
- New things one at a time: pool (2), steel (3), gate (12), doorway (13), belt and brambles (14), two hatches (15).
- Spikes: level 11 (timer plus one-loss quota arrive together), 16 (first multi-stage scout route), 20-22 (four to six ordered stages), 31 (zero losses, seven to nine stages).

## B6. Controls and camera (phone)

- Portrait, whole level always visible. No zoom or pan (pinch does nothing; `view.zoom` stays 1). Scale fits width, with a top band of 92 px (112 on tablet) for the HUD.
- Screens: title -> level lesson card ("Got it - Play") -> game. There is no frozen preview: the clock starts at once.
- Jobs: a vertical floating rail on the left, 44 px buttons (66 on tablet, with names), draggable by a grip, position remembered (`critter_blob_pos`).
- No job is preselected. Tap a job (hint line shows its description), tap a critter. The job stays selected until used up; tap it again to deselect.
- Tap radius: `clamp(78/scale, 58, 132)` world px, about 78 screen px on a phone. The nearest critter to `(x, y-15)` is chosen, whether or not it is eligible. A tap counts on release within 600 ms with under 11 px movement.
- With no job selected: tapping a blocker releases it; tapping a critter makes it say its name and a phrase; tapping empty space makes confetti.
- HUD: pause, speed (1x/2x toggle), saved/quota, time (red under 30 s), sound, home. "Out" and "lost" counters are hidden under 560 px width, level name under 760.
- Pause menu: Keep going, Restart, Levels, Sound, Home. The game auto-pauses when the tab is hidden.
- The in-game Home button asks "Leave the rescue?" first.
- Done button (flag) ends the level once the quota is met.
- No nuke, no undo or rewind, no release-rate control, no aiming slow-down, cannot assign while paused. Escape only closes the home dialog.

## B7. Feedback and feel

- On assignment: the critter says a bubble ("Dig dig dig!", "Building!", "Up we go!"), a synthetic species chirp (plus a bell in Christmas mode), 14 ms vibration.
- While selecting: name label over the targeted critter.
- Every action has its own synthesized sound (`playEvent`): spawn, dig, bash, build, clang on steel, land thud, splash, dizzy groan, home chime, gate and doorway jingles, win fanfare, lose sigh.
- Loss is gentle: "Oof... dizzy", "Splash!", "Ouch! Prickles!", stays 1.25 s, no gore.
- Home: "Home! Yay!", confetti from the door.
- Occasional random chatter (at most one every 4.5 s).
- Finish card: stars, title ("Super rescue!", "Great rescuing!", "You did it!", or "So close!"), counts, a 5-row leaderboard, Next / Play again / Levels. Buttons ignore taps for 1.2 s; early taps make confetti. Nothing auto-advances.
- Stars (`starsFor`): 0 below quota. Normal: 2 stars at `ceil((quota+total)/2)`, 3 at `max(two+1, total-1)`. EXTREME: 3 if time is at or under par, else 2.
- Progress (`critter_progress_v4`): unlocked level, best stars, best saved count per level. Passing unlocks the next. Reset in Settings (tap twice).
- Level grid: scene thumbnails, stars, NEXT/DONE/LOCKED tags, chapter headers.
- Online: a leaderboard of total critters rescued and a daily visit ping go to a Google Apps Script URL (`LB_ENDPOINT`), with a device id and the stored player name.
- Settings: sound, sound test, calm mode (less wiggle), Christmas mode (on by default), reset.
- Music: shared `../music.js`, theme "critter", a 3/4 marimba-and-pluck tune at 168 bpm.

## B8. Hazards and moving things
Pools (`water`), bramble patches (`hazards`), candy gates (`gates`, solid and unclimbable until opened), red buttons (`switches`), belts (`conveyors`, affect walkers only), magic doorways (`portals`), steel. No enemies. Exact rules are in B2 and B3.

## B9. Unfinished, broken or contradictory

1. **Three stars is impossible on levels 11-30.** Quota is total minus 1, so `two = total` and `three = total+1`. Saving everyone gives only 2 stars.
2. **Level 33 has a candy gate with no button** (`switches:[]`), so it never opens; the text says to build over it. Its gate record (y 562, height 108) also differs from its solid shape (y 610, height 60).
3. The lesson card shows the base time limit, but tablets get 30 percent more.
4. A blocker hangs in the air if its floor is removed and is immune to water and brambles.
5. The level-end rule for blockers releases them automatically, so a blocker never has to be sacrificed. This softens the classic trade-off.
6. Diggers only check for steel, not gate, while digging, so a gate below is not treated as a stop.
7. Basher and Miner ignore hazards, pools and the exit while working.
8. Code has pinch, drag and hover variables for zoom and pan that do nothing. Many stacked CSS override blocks move the job rail several times over; the last one wins.
9. Levels 1-7 jobs are very generous (10 climbers or 20 floaters for 8 critters), unlike the exact counts later.

---

## Differences between the two games

| Topic | Lemmingfall | Critter Rescue |
|---|---|---|
| Jobs | 8 (includes Bomb) | 7 (no Bomb) |
| Playable levels | 12 (+24 locked stubs) | 35 |
| World and cell | 430x752, 2 px, polygons | 480x960, 6 px, rectangles |
| Walk speed | 42 | 44 |
| Gravity / top speed | 540 / 270 | 920 / 440 |
| Fatal fall | more than 170 | more than 215 |
| Float | permanent, 50 px/s | one big drop, 56 px/s, flips past 460 |
| Build | 14 bricks, 140 x 56 | 12 bricks, 144 x 72 |
| Basher start | any walker | needs a wall ahead |
| Blocker release | TAP badge (tool-only in later tiers) | tap the critter; also auto-released |
| Blocker loses ground | falls | stays put |
| Release rate | player adjusts 40-99 | fixed per level |
| Nuke | yes | no |
| Speed-up | no | 2x |
| Early finish | automatic | automatic plus Done button |
| Preview before start | yes, frozen | lesson card only |
| Blasting/altering terrain | Bomb | none |
| Extras | water, steel | water, steel, brambles, gates, buttons, belts, doorways, two hatches |
| Stars / progress / unlock | none | stars, unlocks, bests, leaderboard |
| Tone | earthy cavern, retro band music | bright, cute, Christmas, speech bubbles |
| Tap targeting | about 48-60 px, leader bias | about 78 screen px, nearest only |

## What a new version must keep to play the same

Shared core:
- [ ] Creatures walk on their own, turn at walls, and never stop unless given a job.
- [ ] One tap picks a job, one tap on a creature gives it. Limited counts per level.
- [ ] A quota to save, not necessarily everyone.
- [ ] Falls have a clear fatal height; water kills.
- [ ] Digging, bashing and mining cut real terrain; steel cannot be cut; stairs are real terrain.
- [ ] One fixed portrait screen with the whole level visible. No scrolling.
- [ ] Generous tap targets for phones.
- [ ] Instant restart and level select.

For Lemmingfall feel:
- [ ] Walk 42 px/s; gravity 540; fall cap 270; float 50; fatal over 170.
- [ ] Step up about 20; step down about 12.
- [ ] Release interval `1.65 - rate/62` (min 0.2), rate adjustable from the level minimum to 99.
- [ ] 8 jobs; Dig/Bash/Mine about 30 px/s; Build 14 bricks of 10 forward 4 up every 0.26 s; Bomb 5 s fuse, last 1 s frozen, 68 px square.
- [ ] Frozen preview before Play.
- [ ] TAP badge above blockers.
- [ ] Alternating spawn directions on harder levels.
- [ ] Early finish when the result is decided.
- [ ] Decide on the accidental behaviours (A9 items 1-4): some solutions may depend on them.

For Critter Rescue feel:
- [ ] Walk 44 px/s; gravity 920; fall cap 440; safe fall 215; brolly for one drop, limit 460.
- [ ] Step up 18; step down about 24; blockers turn from both sides within 21 px.
- [ ] Fixed release interval (0.8-2.2 s), 2x button, Done button.
- [ ] Refusals cost nothing and explain why on the critter.
- [ ] Gentle losses, names, chatter, confetti, distinct sound per action.
- [ ] Stars, unlock chain, lesson card per level.
- [ ] One new idea at a time; exact job counts in later levels.
- [ ] Blockers can come home.
