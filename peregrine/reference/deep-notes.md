# The deep canyon

The game's canyon since round 4 (30 December); `#canyon=today` or `window.__canyon('today')` flies the older one. What follows was measured before the enemies and the camera were fitted; the enemies' timetable is now `ENC_DEEP` in `game.js`, and the trouble with `pass` and `rear` below is cured.

**Stretches** (`DEEP.runs`; metres along: floor). Mouth 880-985: 60. Wide, 80: 1020-1420, 1665-2085, 2385-2885, 3205-3705, 3985-4485, 4725-5480 (82). Squeezes, 50: 1465-1625, 2125-2345, 2925-3165, 3745-3945, 4525-4685. Measured medians: wide 82-84, squeezes 53-55, mouth 68. Narrowest beside a block: 30 (3985-4485). Rim 139-176 m, median about 155.

**Solid.** Every wall piece is in the hit map, 0.6 m cells (1 m out of reach). Drawn against hit: at most 0.97 and 1.37 m. Where a block overhung, the ground is raised to its foot; 3 square metres with hidden air remain, about 60 m up. Stones under 1.25 m are not hit, as today. Ceiling 55 m.

**Sun** 42 degrees up, 25 off the canyon's line: at 12 to 18 too little of the floor was shaded. Floor in shadow: wide 22-43%, average 32%; squeezes 17-64%, so none wholly.

**Sky.** Game camera: 47% to 36%. Close camera: 33% to 22%.

**Cost, M2, phone size, ms.** 27 s: 3.73 both. 47 s: 3.91 to 4.09. An early run read 5.33 against 4.27; two later ones did not. Hit maps 50 MB (today 17). Building it takes up to a quarter longer here.

**Enemies.** No path meets rock (three flights); nearest 10.5 m (`low`, 1,912 m). But `pass` holds back wherever the half-width is under 40 m, so it lasts 27 to 39 s, and `rear` never comes. Lowering that limit to 34 did not cure it. Map: `deep_enemy_map.txt`.

**Tests.** Today's: all pass; `recorder_test` failed once on the busy machine, passed on rerun. Deep: rock, nan and seven flights pass. At 6 m the thumb finishes 3 of 3 with 3 or 4 knocks each; today's canyon, same thumb, 2 of 3. The thumb was taught to look along bends (`opt.bend`), and the autopilot has its own deep line.

**Untested.** A phone; its memory; play with enemies; low and medium quality by eye.

**Invented.** The narrowness, steepness, cliff mouth, squeezes and split blocks. Borrowed from Hadley Rille: layered beds, house-sized fallen blocks.

**Differs from his picture.** Clean faces, no veins; one tight steep wall, not stepped boulders with sand between; Earth low and small.
