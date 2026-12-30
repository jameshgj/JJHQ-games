# Canyon rock: notes

Second pass, 29 December 2026.

**Kit.** `rock/kit.py`: every face a true plane, one normal each; worn bevels, corners off, big faces broken into two or three. 107 to 362 triangles near (were 466 to 861). a to f, l, r are the old blocks; g to j are great beds and fallen giants for the walls. `rock/feet.json` and `LITTER` in `game.js` hold the first kit's footing, so solid blocks stand where they stood.

**Skin.** `rock/skin.py`: grain, level flow streaks, a few cracks. Laid on at 31 m and 6.1 m.

**Black patches.** The old skin's broad relief tipped the surface past the Sun wherever it grazed a face, and almost no light filled the shadow. Proved by switching: relief off removes them, rock shadows off does not. Now the relief is weak and fades as the Sun grazes, and `bounced()` adds light from sunlit ground and the opposite wall.

**Light.** `rocky()`: broken faces mostly Lambert; dust keeps the lunar law. Each face has its own shade.

**Walls.** `dressWalls()`: 793 pieces, up to 43 m, own dice, `o.wall`. They cast shadows, and **nothing hits them**: below 62 m they stand a median 9 m, at most 36 m, proud of what is hit, over 9% of the strip. The autopilot stays 22 m away, scouts 9 m. A player hugging a wall can fly through them.

**Collision.** Against the first kit: at most 1.1 m outside the old shape. Drawn and hit agree within 0.9 m.

**Cost, Apple M2, 1170 by 2532.** Same within noise: 8.0 to 9.1 ms, before 8.0 to 9.2.

**Mock-up canyon.** `tests/rock_shots.mjs`, `SET=tall`; its Sun and camera are changed only in that script.

**Untested.** A phone; low and medium quality by eye; gates and enemies in the tall canyon.

**Against the painted target.** Walls far and low in today's canyon; faces cleaner than his worn, veined ones; the Sun lights the right wall flat.
