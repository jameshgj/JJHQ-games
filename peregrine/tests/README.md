# Staged scenes for filming

Small snippets for `toolkit/clip.mjs`, which films the playable frame by frame. `SETUP` runs once in the page after the level has been fast-forwarded to the start time; `EACH` runs before every frame and what it returns is printed beside the frame number.

- The flip move, one flipper against a ship that dodges and then shoots it down:
  `PAGE=peregrine/game/index.html OUT=<dir> W=584 H=1264 FPS=60 SETUP=peregrine/tests/flip_setup.js EACH=peregrine/tests/flip_each.js node toolkit/clip.mjs 1.0 4.7`
- The skull fight on the autopilot, printing phase, attack, jaw, strength and shield for each frame:
  `PAGE=peregrine/game/index.html OUT=<dir> W=584 H=1264 EACH=peregrine/tests/boss_each.js node toolkit/clip.mjs 65.5 15.5`

- A block being shot apart (gun level 2, the ship flown straight at the first block):
  `PAGE=peregrine/game/index.html OUT=<dir> W=584 H=1264 SETUP=peregrine/tests/rock_setup.js EACH=peregrine/tests/rock_each.js node toolkit/clip.mjs 3.9 4.6`

Then `ffmpeg -framerate 30 -i <dir>/f_%04d.jpg -c:v libx264 -pix_fmt yuv420p clip.mp4`. Film at 60 frames a second and play at 30 for slow motion.
- The solid ship in the chase view: eight attitudes, one a frame (`ship3d_sheet_*.js`, `clip.mjs 22.6 0.268`), and a weave, a full roll and a hold on its side (`ship3d_clip_*.js`, `clip.mjs 21.5 8`).

The playable chase view:

- `node peregrine/tests/chase_test.mjs`: real touches, staged contacts with rock, both narrow gaps, the HUD picture and the whole level on the autopilot. Exit code 1 on failure.
- `PAGE="<full path>/index.html#raised" node toolkit/touch_test.mjs`: the old raised view (`#raised` makes the main button start it).
- Clips: `clip.mjs 0 10.6` with `chase_play_setup.js` and `chase_play_each.js` (round a pillar, over one, on edge through a gap); `clip.mjs 0 7.8` with `chase_clip_*.js` (a wing clipped, then lost). `window.__fly(seconds, autopilot)` starts the chase flight for any other scene.
- `node peregrine/tests/rock_test.mjs`: the canyon's loose rock. Every block's drawn corners against the shape the ship hits, both ways; both gaps measured, flown on edge and refused wings level; the whole level on the autopilot; a group shot to pieces. Exit code 1 on failure.
- `OLD=<folder of an older game> node peregrine/tests/rock_same_test.mjs`: is the shape that is hit still where it was, block by block and on a 1 m grid?  And does anything that flies by itself come near the rock that only dresses the walls (never hit)?
- `OUT=<dir> node peregrine/tests/rock_shots.mjs`: stills at fixed places, to lay two versions side by side (`GAME=<folder>`); `SET=tall` is the deep canyon with the closer camera.
- Clip: `clip.mjs 0 6.3` with `rock_gap1_*.js` (past the leaning wedges, on edge through the first gap).
- Clip: `clip.mjs 0 10.2` with `rock_flight_*.js` (close past fallen blocks, along the right wall, on edge through the second gap). The older `chase_play_*.js` was written for the pillars and no longer fits the level.

The enemy flights of the chase view:

- `node peregrine/tests/enemy_test.mjs`: speed, bank against the path, clearance from rock with six different players, the order of the moves, the gun run against a steady, a drifting and a breaking player, a kill, the edge marks and the whole level. Exit code 1 on failure.
- `node peregrine/tests/aim_test.mjs`: the targeting computer's rules one by one (what is locked, what is not, how long it holds, what is shot at in ON LOCK), then both thumbs of `thumb_pilot.js` chasing one weaving scout for three seconds of fire, with the lock and without.
- `node peregrine/tests/level_test.mjs`: the whole level, three seeds (`SEEDS=1,2,3`), both gun modes, three thumbs: casual (a third of a second late, up to 8 degrees off, never on edge), skilled, and one that never turns toward a scout. Checks scouts brought down and that every flight finishes.
- `node peregrine/tests/table.mjs`: the same flights as a table, encounter by encounter: seconds in front, in the zone and locked, bolts, hits, scouts down, hits taken. `PAGE=` another build, `MODES=always,lock`, `WHO=casual,skilled,noaim`, `TRY="__foes.AIM.wide=30"` to try a number without editing the game.
- `node peregrine/tests/guns_test.mjs`: the guns switch on the pause screen, tapped at two phone sizes, kept over a reload, and with storage that throws. `OUT=<dir>` saves pictures. `#guns=lock` or `#guns=always` in the address sets it.
- Clip of the level's start, flown by the thumb: put `thumb_pilot.js` in front of `level_clip_setup.js` in one file, then `clip.mjs 0 21.5` with that as SETUP and `level_clip_each.js` as EACH (`#q=high` at the end of PAGE).
- Today's canyon beside the deep one, share of sky counted: `OUT=<dir> node peregrine/mocks/canyon_options.mjs`.
- Clip of the old timetable's two flights (needs a new start time): `clip.mjs 0 30.6` with `enemy_clip_setup.js` and `enemy_clip_each.js` (prints each change of move). Eight attitudes of the scout: `clip.mjs 0 0.3` with `scout_sheet_*.js` (skip the first frame).
- Rebuild the scout: `enemies/scout_mesh.py` (mesh, views, art). `enemies/scout_art_jobs.json` holds the picture jobs; its two reference paths under /tmp are the plain renders from `views` and a small crop of painted armour, used so that the generator copies the paint and not the pose.

Bad numbers and real graphics chips:

- `node peregrine/tests/nan_test.mjs`: forces NaN and infinity over the engine throats and checks they stay there, then scans the HDR scene at 15 moments and every quality: as it is, on a strict chip (`strict.js` makes undefined shader operations really give NaN), and strict with the guards off. Exit code 1 on failure.
- `index.html#gpucheck` on a real chip prints brightness of ship and ground, bad pixels, live paths and errors. Add `&q=high`, `&nan`, `&hdr=0`, or `&off=` with any of bloom, blur, msaa, mesh, rock, glow, rib, sprite, outline, guard, tsun, tfill, tspec, tenv, temit, tself.

Speed, pacing and the flight recorder:

- `node peregrine/tests/recorder_test.mjs`: the recorder with a fake store (shape, size, one write at a time, the thumb's path unpacked again) and with none, a silent, an empty, a broken and a refusing one; the graphics context taken away and given back; the pacer with made-up frame times. Exit code 1 on failure. `read_flights.md` explains the documents.
- What a frame costs on a real chip: `index.html#gpucheck&passes=3&bench=t27,s1.6;t27,s1.6,offground` prints, for each row, milliseconds by a real clock / by the chip's own timer > the least of the passes. The words a row may hold are listed in `index.html` above `__bench`. `rear` holds the rear view open. Rows with `hud` need a page each. The page's own clock stands still under Chrome's virtual time; these two do not.
- The true page on a real chip, at a phone's size: `tests/phone_frame.html#gpucheck&live=45` shows the game in a frame 390 by 844 (`?w=&h=` for another size), jumps to that second on the autopilot and lets the page run on, so a screenshot shows picture, HUD and mirror together. Headless Chrome on a Mac gives a page 508 by 820 whatever window is asked for, so without the frame a screenshot is only the left part of a wider page. `&shot=45` (the picture alone, copied out of the canvas) now draws every frame of its last 1.8 s, so the camera has caught up.
- `#q=high&mp=.84`: hold a level and a size (millions of pixels), pacing off.
How it feels in the hand:

- `node peregrine/tests/feel_test.mjs`: a human-like thumb (tremor, pauses, corrections, a lift) at 60 and 120 touches a second over regular and irregular frames; prints a table of how still the ship and the horizon are, how fast a flick arrives, and checks the cushion, PULL UP and the dust. Exit code 1 on failure; `REPORT=1` only prints.
- Clip: `clip.mjs 0 12` with `SETUP=peregrine/tests/feel_clip_setup.js EACH=peregrine/tests/thumb_each.js` (flown by a trembling thumb through real pointer events). `#view=A`, `B` or `C` in the address flies the older cameras (B: the one in the build until 30 December).
- `feel_test.mjs` also flies the whole level six ways (autopilot, human-like thumb, four wild players) at 60, 30 and 17 frames a second, in the deep canyon and in the older one (`ONLY=deep`), enemies on, and checks in every frame that the ship's whole outline is on the screen with 5% to spare, and that the camera never looks down more steeply than 16 degrees for longer than half a second (`window.__aimCam()` moves the camera without drawing). About ten minutes; `FAST=1` stops before that part.
- `thumb_pilot.js` flies at cruising height; `__pilot(seed,{high:1})` flies at 19 m as it did before.

The deep canyon is the game since round 4.  `CANYON=today` in front of aim, chase, enemy, level, rock, nan, table, deep_fly or deep_enemy_map flies the older, wider one (`#canyon=today` in the address, `window.__canyon('today')` before `__fly()`).  Its table of stretches is `DEEP.runs` in `game.js`, the enemies' timetable `ENC_DEEP`:

- `node peregrine/tests/rock_test.mjs`: every piece of the walls, drawn against hit, both ways; air under leaning or overhanging rock; both gaps.
- `node peregrine/tests/deep_fly.mjs`: enemies off, the autopilot once and the thumb six times (three at 6 m, three at 19 m).
- `node peregrine/tests/deep_enemy_map.mjs`: how near the enemy flights come to rock, how long they are above the walls, and the height of the rim.
- `OUT=<dir> node peregrine/tests/deep_shots.mjs`: stills with the mock-up's close camera, floor widths, wall heights, share of floor in shadow and share of sky. `deep_clip.mjs` films it, flown by the thumb.
- `rock_same_test.mjs` and `rock_shots.mjs` (without `SET=tall`) are about the older canyon and open it themselves; so does the first part of `feel_test.mjs`, whose fixed drags of the thumb need the room.

The messy player, judged against `../game/TOUCH.md` (written without reading the game's code):

- `node peregrine/tests/messy_test.mjs`: one or more checks for every item of the spec, real CDP touches and taps, the page's sim hooks for long stretches. `ONLY=F5,P6` runs some sections, `OUT=<dir>` keeps pictures, `PAGE=` another build; exit code 1 on failure. 30 to 45 minutes on two cores with software drawing (`messy_lib.mjs` draws small, `#q=low&mp=.06`; `FULL=1` for full size).
- `node peregrine/tests/messy_fuzz.mjs`: seeded random play (30 sessions of 400 actions by default), invariants checked after every action. `SEED=2001` or `SEED=1000,1001` replays, `SESSIONS=`, `ACTIONS=`, `BASE=` (first seed). 3 to 8 minutes a session on two cores.
- `OUT=<dir> node peregrine/tests/messy_clip.mjs`: about 20 s of messy real-touch play filmed as the screen shows it, fingers as dots; then `ffmpeg -framerate 15 -i <dir>/f_%04d.jpg -c:v libx264 -pix_fmt yuv420p clip.mp4`.
- `OUT=<dir> node peregrine/tests/sizes_test.mjs`: the game chat's own look before a hand-over. The true page at four phone sizes (375x667, 393x852, 430x932, 844x390) with real taps on pause, VIEW, GUNS and RESUME; fails on a page error or a tap that did not take, and saves a picture of a flight in each view and of the pause panel at every size. Takes `CHROME`, `ANGLE` and `NOSANDBOX` like the messy tests, so it runs on the Mac's real chip.
- On a machine with a real graphics chip add `ANGLE=metal NOSANDBOX=0` (and `FULL=1`); the defaults are software drawing without the sandbox. A full `messy_test` took under 8 minutes on an Apple M2 (the manager's run).


## The messy tests on James's Mac (a real chip, about five times faster)

Set up once on 2026-12-30 by the game chat through the desktop link: a scratch clone at `/tmp/peregrine-gpucheck/repo` (sparse: `peregrine/game`, `peregrine/tests`, `toolkit/post`) with `puppeteer-core` 26.3.0 installed by npm in `repo/toolkit/node_modules`. A candidate reaches it as a commit on the scratch branch `peregrine-gpucheck` (put on top, never forced), then `git fetch --depth 1 origin peregrine-gpucheck && git reset --hard FETCH_HEAD` there.

The scratch copy needs no editing: the tester added the options on 2026-12-30, so add `ANGLE=metal NOSANDBOX=0` to the run (before that the copy was edited with `sed` after each fetch).

Run with `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ANGLE=metal NOSANDBOX=0 FULL=1`, detached and under `caffeinate -i`: the whole of `messy_test.mjs` takes under 8 minutes (35 here), a random-play session about 40 s (200 here). `/tmp/peregrine-gpucheck/accept.sh` is the round-4 run: the messy test, random play with `BASE=5000`, the ten-moment scan and five phone-sized pictures, with `accept.log` ending in ALLDONE.

Known trap: a touch sent while the page is hidden is never answered on this Chrome, and the session waits out the 20-minute protocol limit. Stop a run with `pkill -9 -f messy_fuzz.mjs` and then `pkill -9 -f puppeteer_dev_chrome_profile`.
- Round 5 (aim mark and VIEW switch): `ONLY=F1` (F1 and F2), `F3`, `P7` (with `P7p`, the ship held at one place), `A3m` (both marks on screen). `__aim.px()` is CSS pixels of the picture; the marks are read from what is stroked on `#hud`.
