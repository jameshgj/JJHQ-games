# Burrow: status

Last updated: 2026-12-28

## What it is

A phone-first puzzle game for the family site. A crowd of small upright lemmings, cute but with real fur and light, walks blindly through a snow-burrow world shown as a cutaway, and the player hands out jobs so that enough of them reach the exit. It is an original game. "Burrow" is the working title and James has not confirmed it yet.

## Decisions so far

- Look: the cutaway burrow (look A of the first three mock-ups), now in a snow and tundra setting.
- Cast: changed 2026-12-28. James found the lifelike four-legged lemming silly once it was doing the jobs, falling above all. The cast is now an upright storybook lemming of our own design, with the same path-traced fur and the Norway lemming's coat (`toolkit/blend/lemkin.py`). Three versions were sent (A closest to the real animal, B storybook, C full cartoon charm, mock-up 18). James picked C the same day and asked for work on its arms and mouth; both were rebuilt (mock-up 23). The lifelike four-legged lemming moves to the second game idea, `lemming-run/`. Other casts follow the same rule: real fur and light, upright and cute.
- Jobs, with our own names: Guard, Dig, Tunnel, Slant, Climb, Glide, Build. A timed-blast eighth job is proposed and not decided.
- V1: one playable level first, solver-checked levels with three medals, rewind, slow-time touch controls, a field-guide card per animal, original sound, offline play.
- V2: two-player co-op and the level editor. Daily level and replay races probably V2 as well.
- Nothing has been committed to `main`. James reviews mock-ups first.

## Where the work stands

- Upright lemming, version C (`CUTE=1`): nine job poses baked as sprites (`sprites/upright/`: walkA, walkM, walkB, guard, fall, float, dig, build, climb; 384 by 480, feet 86 percent of the way down the frame, 44 rig units across; one rig unit is 1.25 level units). Arms rebuilt 2026-12-28: shoulders set outside the chest, thicker, tawny against the cream front, bigger hands with three fingers and a thumb, body fur cropped where an arm rests. The mouth is built, not painted: whisker pads, a jaw that drops, a lip crease whose corners lift or drop with the pose, and when open a hollow with a tongue and two front teeth. Mock-up 23 is the close-up with three expressions; 24 to 27 show version C in the level and on the game screen. Mock-ups 19 to 22 used version B with the old arms and mouth. Nothing is animated between poses yet.
- Terrain rebuilt 2026-12-28 after James said it was not up to the lemming's standard. It is now a path-traced cutaway (`toolkit/blend/terrain.py`): a layered snowpack lying on tundra ground, with the level's tunnels carved through both. The lower gallery runs along the ground under the snow, as real lemming runs do. Blue refrozen ice is what cannot be dug in the snow; boulders and bedrock in the earth. Dead grass mat, roots, stones, a pool, the twig stair and the red door are real geometry. Mock-ups 14 to 17.
- The bare terrain renders, without lemmings, are in `plates/`: `level1-terrain-whole.jpg` is the whole level (480 by 1040 units at 1075 by 2329) and `level1-terrain-close.jpg` is the view rectangle x 60, y 129, 218 by 472.5 units at the same pixel size.
- Known weak spots in the terrain: the ice still looks a little soapy, the inside of the snow tunnels is smoother than the ground, the skyline is soft, and nothing is animated (no drifting snow, no water movement).
- For the game the plan is to bake this render as the level's starting picture and draw freshly dug holes live from two more baked plates (solid cut face and tunnel lining). Not built yet.
- Level renderer: working test harness with three worlds and several casts (`toolkit/photoreal`). It is now the layout and mask source for the path-traced terrain.
- Lemming: rebuilt on a skeleton (`toolkit/blend/rig.py`, `lemming2.py`). It has real legs and feet, a trot gait with planted feet, a coat matched to photos, and snow that carries its footprints. The first version (`lemming.py`) had no real legs and a coat pattern built from memory.
- Walk sprites are baked: twelve side-view frames with fur that holds still (`sprites/lemming-walk-sheet-12x384.png`, six columns by two rows, 384 by 246 each, feet on row 172). Re-baked 2026-12-28 with the terrain's sun (steep, from the upper left in front). Mock-ups 10 and 11 show the earlier set composited into the first snow level.
- Game-screen visual: mock-ups 26 and 27, version C in the rebuilt terrain (also on the design canvas "Burrow — look and feel mockups"): the whole level at phone size and a zoomed-in view, with the top bar, counters, hint line and seven-job tray. Earlier ones: 21 and 22 (version B), 16 and 17 (four-legged lemming), 12 and 13 (first terrain). Waiting on James's feedback before engine work.
- The rump was too long (hind legs too far forward, rear fur combed straight back). Fixed 2026-12-28: shorter rump, hips and hind feet further back, rear fur combed down. Mock-ups 05 to 11 predate the fix.
- Still to do on the upright lemming: the frames between the poses (walk cycle, dig and build loops), a mirrored-light set for walking left, a clearer climb pose (the arms cannot reach past the head, so it hugs the wall), and the other casts made upright the same way.
- Still to do on the game: the real-time engine for one playable level (sprites as textured quads, terrain that can be dug and built, touch controls), then the solver bot.
- Reference notes: `reference/norway-lemming.md`.
- Mock-ups shown so far: `mocks/`.

## Difficulty notes

Difficulty is James's main concern. From research on how the classic crowd-puzzle games build it:

- Difficulty comes from five dials: the obstacles, which jobs are available, the time limit, the release rate, and the share that must be saved.
- Early levels hand out plenty of every job. Later ones remove the slack until each job is needed exactly once.
- A strong trick is to reuse an earlier map with tighter limits, so the player has to find a second, harder solution.
- The best hard levels offer several plausible plans and one scarce builder. The hardest classic levels lean on pixel-exact placement, which is a poor fit for touch screens, so we avoid it.
- Target 3 to 6 minutes for a solved level. Every level is proven solvable by the solver bot before it ships.

## Open items (James's call)

- Do version C's new arms and mouth pass?
- Does the rebuilt terrain pass? He has not objected to the snow over tundra ground and called the standard of design good.
- Whole level on screen with pinch to zoom, or a closer camera that scrolls?
- Is "Burrow" the name?
- Add the timed-blast job?
- Go-ahead to build the playable level and push it to a `burrow/` folder on `main`.
