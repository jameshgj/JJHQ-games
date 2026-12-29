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
- Clip: `clip.mjs 0 10.2` with `rock_flight_*.js` (close past fallen blocks, along the right wall, on edge through the second gap). The older `chase_play_*.js` was written for the pillars and no longer fits the level.
