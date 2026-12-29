# Canyon rock: notes

**Kit.** `rock/kit.py`: six blocks (thick, slab, wedge, two beds, boulder, outcrop) and a giant block split in two. 466 to 861 triangles near, about 100 middle, 40 far. Ship mesh format, part 3, last slot = baked occlusion.

**Texture and light.** `rock/skin.py` makes `rock_skin.jpg` (780 KB) in code. Mapped from three sides at 19 m and 4.7 m, on blocks and steep ground alike. Own shader program, not a branch of the ship's, because blocks are drawn many at a time (instanced). Same Sun, dust law and surroundings as the ground; dusty tops, lighter broken faces.

**Shadows.** One depth picture (2048 square; 1024 at low) redrawn every 28 m of flight; beyond it, shadows baked in the strip. Dark contact line from height above ground and the sky map.

**Collision.** Each block over 1.25 m is read into its own height map (0.25 to 0.42 m cells); `trkH` takes the higher of ground and block. 5,220 blocks, 3,438 solid. Worst: drawn 0.88 m outside hit, hit 1.26 m outside drawn. Smaller stones cannot be hit.

**Counts.** Busy frame: about 1,000 blocks, 77,000 triangles, 20 draws, plus the shadow redraw. Frame ms at high, software renderer, mean of four places: before 831, after 822.

**Walls.** Rubble slope 32 to 35 degrees, two ledges, 75 to 78 m high within 85 m of the floor's edge. `cliff.jpg` is no longer loaded.

**Outside my files.** `rockName` wording; `botFly` avoids rock above 10 m, was 14; mesh list and `window.__engine` at boot. Three groups moved 25 to 50 m; gates did not.

**Raised view.** Works; its walls use the new rock texture too.

**Untested.** A phone; load time and memory there; low and medium quality by eye; merging with the enemy code.

**Still different from the real pictures**
- Ledges look jointed, like masonry; the real beds are massive.
- Patchy black spots where the Sun grazes a face.
- Rock faces soft close up.

**From the painted target**
- Its boulders crowd both sides of a narrower path; ours is wider and emptier.
- No dust behind the engines.
