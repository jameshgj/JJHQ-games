# Staged scenes for filming

Small snippets for `toolkit/clip.mjs`, which films the playable frame by frame. `SETUP` runs once in the page after the level has been fast-forwarded to the start time; `EACH` runs before every frame and what it returns is printed beside the frame number.

- The flip move, one flipper against a ship that dodges and then shoots it down:
  `PAGE=peregrine/game/index.html OUT=<dir> W=584 H=1264 FPS=60 SETUP=peregrine/tests/flip_setup.js EACH=peregrine/tests/flip_each.js node toolkit/clip.mjs 1.0 4.7`
- The skull fight on the autopilot, printing phase, attack, jaw, strength and shield for each frame:
  `PAGE=peregrine/game/index.html OUT=<dir> W=584 H=1264 EACH=peregrine/tests/boss_each.js node toolkit/clip.mjs 65.5 15.5`

- A block being shot apart (gun level 2, the ship flown straight at the first block):
  `PAGE=peregrine/game/index.html OUT=<dir> W=584 H=1264 SETUP=peregrine/tests/rock_setup.js EACH=peregrine/tests/rock_each.js node toolkit/clip.mjs 3.9 4.6`

Then `ffmpeg -framerate 30 -i <dir>/f_%04d.jpg -c:v libx264 -pix_fmt yuv420p clip.mp4`. Film at 60 frames a second and play at 30 for slow motion.
