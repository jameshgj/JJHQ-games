# Critter Escape (folder `burrow`): status

The one-page version is `BRIEF.md` in this folder. Read that first.

Last updated: 2026-12-29

## What it is

A phone-first puzzle game for the family site. A crowd of small upright lemmings, cute but with real fur and light, walks blindly through a snow-burrow world shown as a cutaway, and the player hands out jobs so that enough of them reach the exit. It is an original game. James named it Critter Escape on 2026-12-29; "Burrow" was the working title.

## Decisions so far

- Look: the cutaway burrow (look A of the first three mock-ups), now in a snow and tundra setting.
- Cast: changed 2026-12-28. James found the lifelike four-legged lemming silly once it was doing the jobs, falling above all. The cast is now an upright storybook lemming of our own design, with the same path-traced fur and the Norway lemming's coat (`toolkit/blend/lemkin.py`). Three versions were sent (A closest to the real animal, B storybook, C full cartoon charm, mock-up 18). James picked C the same day and asked for work on its arms and mouth; both were rebuilt (mock-up 23). He then asked for cuter eyes and teeth that look like animation, not cartoon; the first try only added highlights ("you've just put more glare on it"), so the eye was rebuilt the way feature animation builds eyes (mock-up 28, method in the README). He has not yet said whether the rebuilt eyes pass. The lifelike four-legged lemming moves to the second game idea, `lemming-run/`. Other casts follow the same rule: real fur and light, upright and cute.
- Jobs, with our own names: Guard, Dig, Tunnel, Slant, Climb, Glide, Build. A timed-blast eighth job is proposed and not decided.
- V1: one playable level first, solver-checked levels with three medals, rewind, slow-time touch controls, a field-guide card per animal, original sound, offline play.
- V2: two-player co-op and the level editor. Daily level and replay races probably V2 as well.
- Losing a lemming (decided 2026-12-28, approved 2026-12-29: "Death animations look good"): gentle, a poof, and the cloud matches the cause: powder on snow, dust on dry earth, a splash and mist at the pool. In the demo; mock-up 40.
- Shape of the whole game (2026-12-29; the count is now about twenty levels a season, see Seasons, so this pacing needs redoing): about ten levels in a world, then a new theme, each harder than the last. Inside a world: three levels that teach one job each, three that mix them, two that bring in that world's hunters, two with no spare jobs. Each new world brings its own animal, real hunters, ground and a job or two, and starts a notch harder than the last began. Suggested order: Snow, Pond, Desert. James asked for the ten-levels-then-a-new-theme shape; the detail is a proposal he has not answered.
- Direction for later (2026-12-28): other places, such as water with ducks and desert with snakes; real hunters that really prey on the hero, with their real tactics, so the kids learn prey and predator, plants and habitat. Research notes for the lemming's own world are in `reference/hunters-and-habitat.md`. Nothing of this is designed yet: research, then mock-ups he agrees, then build.
- Seasons (James, 2026-12-29): the game is released in seasons. Season 1 is lemmings and snow. He wants agreement on what later seasons would be, without much time spent designing them yet. Sketch put to him the same day, not answered: 2 Pond (ducklings), 3 Desert (a kangaroo rat or jerboa, with snakes), 4 Meadow (rabbits and their warren), 5 Savanna (meerkats). Seasons 2 onward are placeholders from general knowledge; each gets real research before anything is designed. A season is one world with its own animal, real hunters and ground. Levels a season: he said later the same day "we'd also want like 20 levels per season, but we can deal with that later"; this replaces the earlier ten.
- Name: Critter Escape (James, 2026-12-29, after seeing other ideas). "Critter Escape!" was also a 2012 phone game from Kiz Studios and Chillingo, which only matters if this is ever published; he was told. The demo page and the chat carry the new name.
- Nothing has been committed to `main`. James reviews mock-ups and demos first.

## The level-one demo (2026-12-28)

`demo/` is a running level: `index.html` plus six files in `assets/`. James has it as a private page in his Claude artifacts ("Burrow level one demo") and as clips sent in chat. It plays its own solution with a ghost finger until a job button is tapped; then the player plays.

His first reaction: "Looking good for initial with lots of room to improve animations especially exit". He asked what it looks like when one dies, whether he can zoom in and out as the demo camera does, and what the "guide" button is (he had misread Glide).

- Level "First Snow", 480 by 1040 units. Ten lemmings come in at the top left; four must reach the red door at (412, 842). Jobs on hand: Guard 2, Dig 3, Tunnel 2, Slant 1, Climb 0, Glide 4, Build 2.
- Rules: walk 24 units a second (each lemming a little faster or slower, so a crowd strings out), fall 150, glide 44, a drop of more than 175 units is too far without a seed, step up or down 9, dig 11 a second in a hole 13 wide, tunnel and slant 9 a second and 21 tall, a stair is twelve twig steps (run 10, rise 3), one lemming every 1.5 seconds. Guards and builders turn walkers back. Ice, stone and the sides of the level cannot be dug. One tap on a job serves one lemming, and time runs at about a third speed for up to five seconds while a job is waiting to be handed out. The level ends when four are home, or when four no longer can be.
- Layout: surface at y 172; entrance shaft at x 78 to 114; upper snow gallery with its floor at y 286 to 311 between walls at x 35 and 350; a refrozen ice lens under its left half (x 40 to 172) and small ones at x 226 to 244 and 328 to 365; lower gallery on the ground under the snow (ceiling near y 460, floor 504 to 520), open at its left end into a long drop to the earth chamber (floor near y 850); a pool from x 192 to 324; the door on the right bank. Stones in the soil at x 25 to 80, near 300, and 350 to 425.
- The solution the demo plays: Glide to the first four in the upper gallery, Guard on the fifth past x 190 to hold the rest, Dig with the first glider at x 262, float down the long drop, Build across the pool starting at x 172 to 204, walk to the door. Four home, none lost, game time about 79 seconds.
- A second solution turned up in testing and was not planned: Dig in the upper gallery, then Dig again from the lower gallery's floor at x 328 to 350, between the stones. That shaft comes out beside the door with a drop of only 71 units, and the hole catches the followers before they reach the long drop. No Glide, Guard or Build needed; those who land facing left walk into the pool. James was asked whether levels should stay open like this (suggested: yes early, tighter later). Not answered yet.
- Traps that work as intended: digging over the ice lens leaves an 18-deep pit that holds the whole crowd (Tunnel gets them out); a stair started too early ends over the pool.
- Controls: the magnifier zooms on the chosen lemming, pinch zooms from 1 to 3.2 times, a finger drags the view when zoomed, the wheel zooms on a computer. While the demo plays, the camera follows the action; the magnifier switches it to the whole level, and pinching or dragging moves it for five seconds without taking over play. A round arrow starts the level again. "Tap here to watch the demo" hands play back.
- Drawing: the level picture is the path-traced render. The shaft at x 262 and the stair over the pool are revealed from a second path-traced plate as they are dug and built. Holes and stairs made anywhere else are drawn by the page (see the README) and are plainer.
- Animation, first pass (2026-12-28, after James's comment; clip `Burrow-level-one-animation-pass.mp4` sent in chat): the door swings open for anyone near it, on a warm-lit way in, and shuts after the last one; a leaving lemming turns its back, walks up to the sill getting smaller and goes through the doorway; the one who completes the level turns and waves first; digging down, tunnelling and building are four-frame cycles (slanting uses the tunnelling frames tilted); a walker faces us for an instant when it turns round; a crouch after a drop; two falling poses in turn. Frames are in `sprites/upright/anim/`; mock-ups 34 to 36.
- Still placeholders: gliding is one pose that sways; the guard does not blink or shift; walking left is the right-facing set mirrored, so its light is mirrored too. Climb has no use on this level.
- Job buttons now show the lemming doing the job, with a small arrow on Dig, Tunnel and Slant.
- Checks run in a headless phone-sized browser (see `toolkit/demos/`): the self-playing solution ends with four home; every job by rule in the upper gallery and on the surface; the losing path to its end card; start again, watch the demo, faster; real taps on a job and a lemming; pinch out, pinch in, drag and the magnifier with real two-finger events. Not tested on a real phone or inside the artifact viewer.
- `assets/mask.png` is the collision map the rules read (red solid, green cannot be dug, blue water, one cell per unit). It came from the level's exported mask with the two mock-up shafts filled in and the stair removed, and is now the source of truth for this level's ground.

## Where the work stands

- Upright lemming, version C (`CUTE=1`): nine job poses re-baked with the rebuilt eyes (`sprites/upright/`: walkA, walkM, walkB, guard, fall, float, dig, build, climb; 384 by 480, feet 86 percent of the way down the frame, 44 rig units across; one rig unit is 1.25 level units) and an eight-frame walk (`sprites/upright/walk/w_0.png` to `w_7.png`). The demo's sheet (`demo/assets/lem.webp`) packs the walk and six poses at 256 by 320 a frame. Arms rebuilt 2026-12-28: shoulders set outside the chest, thicker, tawny against the cream front, bigger hands with three fingers and a thumb, body fur cropped where an arm rests. The mouth is built, not painted. Mock-up 28 is the close-up with the rebuilt eyes and three expressions; 29 and 30 show these sprites in the level; 23 to 27 have the earlier eyes; 19 to 22 used version B.
- Terrain rebuilt 2026-12-28 after James said it was not up to the lemming's standard. It is now a path-traced cutaway (`toolkit/blend/terrain.py`): a layered snowpack lying on tundra ground, with the level's tunnels carved through both. The lower gallery runs along the ground under the snow, as real lemming runs do. Blue refrozen ice is what cannot be dug in the snow; boulders and bedrock in the earth. Dead grass mat, roots, stones, a pool, the twig stair and the red door are real geometry. Mock-ups 14 to 17.
- The bare terrain renders, without lemmings, are in `plates/`: `level1-terrain-whole.jpg` is the whole level (480 by 1040 units at 1075 by 2329) and `level1-terrain-close.jpg` is the view rectangle x 60, y 129, 218 by 472.5 units at the same pixel size. The demo's `assets/start.jpg` is the same level before anything is dug or built: the two mock-up shafts cloned shut and the chamber re-rendered without the stair. It has faint clone seams in the snow.
- Known weak spots in the terrain: the ice still looks a little soapy, the inside of the snow tunnels is smoother than the ground, the skyline is soft, and nothing is animated (no drifting snow, no water movement).
- Level renderer: working test harness with three worlds and several casts (`toolkit/photoreal`). It is the layout and mask source for the path-traced terrain.
- The four-legged lemming (`toolkit/blend/rig.py`, `lemming2.py`) and its twelve-frame walk sheet (`sprites/lemming-walk-sheet-12x384.png`) now belong to `lemming-run/`. Mock-ups 05 to 17 show it in this game.
- Game-screen visuals on the design canvas "Burrow — look and feel mockups" show version C with the rebuilt eyes in the rebuilt terrain: the whole level at phone size and a zoomed-in view, with the top bar, counters, hint line and seven-job tray.
- Reference notes: `reference/norway-lemming.md`.
- Mock-ups and demo stills shown so far: `mocks/` (31 and 32 are stills of the demo playing; 33 shows holes and a stair a player made; 34 is leaving by the door, frame by frame; 35 the new animation frames; 36 the job buttons).

## In hand (2026-12-29)

- The live site's own crowd-puzzle games, `lemmings/` (now titled Lemmingfall) and `critter-rescue/`, were read in depth by a helper on a lighter model, at James's request ("make sure that you looked at all that gameplay deeply", without letting it taint the look). Its write-up is `reference/site-gameplay.md`: every job, rule and level of both, with the code names to find each fact again. A second helper then checked it against the code (`reference/site-gameplay-check.md`): every number in its closing checklist is right, and 18 of its 19 reported faults are confirmed with line numbers, several reproduced in Node (three of them look deliberate); one, B8, is partly wrong. The faults are in the live games on `main`; James has been told and nothing there has been changed.
- Done 2026-12-29: the demo is split into an engine and level files, in `game/` (workspace folder `critter/`). `engine/rules.js` holds every rule and no drawing and runs in Node; `engine/view.js` draws and takes input; `levels/level1/` holds the level's numbers, pictures, collision map (`mask.bin`, made from `mask.png` by `tools/mask_to_bin.py`) and its self-playing solution. Checked twice: the helper ran every check script on the old page and the new one and got the same results; the manager re-ran the Node sim (4 home, 0 lost, the same twice) and the self-playing browser run on both pages (identical output). The one console error on both pages is the web font, which the workspace cannot reach. Left as found: the Climb job has no rule; a lemming lost in water is still tested against the door in the same step; the job tips in `rules.js` are worded for level 1; the page uses modules, so it must be served and `pack_burrow.py` does not apply to it.
- Now with helpers: a solver and scoring tool in `tests/`; a blueprint tool (a short level description in, a sketch and a plain playable level out) with drafts of three teaching levels; a check of the bugs reported in the live games. Then the three sketches go to James for his yes before anything is rendered.

## Next

1. Mock-ups for James to agree before anything more is built. The least weasel: he chose B, cute with the same real fur (`CUTE=0.85`), on 2026-12-29, because its eyes read when zoomed out and it matches the lemming (mock-ups 38 and 39; renders in `sprites/weasel/`). All hunters follow B. Still to mock: its four-legged run, the fox above the snow, the owl at the openings, and a fact card. Notes on how the fox, owl, stoat and skua look came back from a lighter model and are in `reference/unchecked/snow-hunters-look.md`: sourced, but its photograph links are unopened and it could not read the Wikipedia articles, so open the pictures before modelling. It points out that the long-tailed skua spends the winter at sea, so it belongs to summer levels only. Research for the pond and desert worlds was handed to a second helper, which was still waiting for James to allow it to read web pages.
2. Only after his yes: build what was agreed. Smaller gaps in movement he has already asked about can go on: glide frames, a guard that blinks, a set lit for walking left.
3. Sound. Then the engine work proper: levels as data, the solver bot, more levels.

## Difficulty notes

Difficulty is James's main concern. From research on how the classic crowd-puzzle games build it:

- Difficulty comes from five dials: the obstacles, which jobs are available, the time limit, the release rate, and the share that must be saved.
- Early levels hand out plenty of every job. Later ones remove the slack until each job is needed exactly once.
- A strong trick is to reuse an earlier map with tighter limits, so the player has to find a second, harder solution.
- The best hard levels offer several plausible plans and one scarce builder. The hardest classic levels lean on pixel-exact placement, which is a poor fit for touch screens, so we avoid it.
- Target 3 to 6 minutes for a solved level. Every level is proven solvable by the solver bot before it ships. The bot should also list every solution it finds: testing by hand already found one nobody designed.

## Open items (James's call)

- The chase-view game: James is sad to drop it but worried about token cost. Proposal put to him: keep it as a short run between worlds (the band travels to the next place) instead of a second full game. Not answered.
- Seasons: is the list and order right (Snow, then Pond, Desert, Meadow, Savanna)? Levels a season: he leans to about twenty, to settle later.
- Keep levels open to unplanned second solutions, or one answer only?
- Do version C's rebuilt eyes and teeth pass?
- Add the timed-blast job?
- Go-ahead to put anything on `main`. Not asked for yet; the demo is private.
