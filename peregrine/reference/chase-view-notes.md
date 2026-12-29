# Chase view mock: notes

## What changed
- `engine.js`: the camera has a sideways position (`cam.x`): `setCamera`, `project`, `unproject`, `frame` (sprites, shadows, scars, glows, ribbons, dust scroll) and the strip look-ups in both ground shaders (`uTrkX`). `S.baseY` keeps the dust still when the camera moves along. Ground settings exposed as `E.ground`.
- `game.js`: `VIEWS`, `aimCam()`, and trial-view branches in `draw()` for the ship card, exhaust and shield. Off by default; `G.view='chase'|'shoulder'`, or `#chase` / `#shoulder` in the address.
- `assets/hero_chase.png`: new ship picture, always loaded.

## Camera
| | behind | above | pitch | fov | fan half-width |
|---|---|---|---|---|---|
| chase | 32 m | 9 m | -5.5 | 80 | 38 |
| shoulder | 42 m | 19 m | -13 | 64 | 32 |

Chase: horizon about 44% down, ship centre about 61% down and 50% of the width. Follows with a short lag, leans 16% of the bank.

## What is wrong, or needs rebuilding
- **Ship (medium):** one flat card. The generated picture came out too high-angled, so it is squashed to 62% and recoloured. Needs a set of bank and pitch angles, or a real model.
- **Rocks (medium to large):** standing blocks are cards; up close they look like white slabs.
- **Terrain near the camera (large):** soft floor, stretched rock pictures and hard shadow seams on walls.
- **Sky (small):** the top 40% is empty black; no stars.
- **Controls (medium):** drag still aims at a flat plane, which now moves with the camera. Not tested in this view.
- **Collisions (large):** walls and rocks need the ship's true wing shape, clipping, and height.
- **Flight (large):** ship and shots stay at one height; gaps want climb, dive and roll.
- **Enemies (medium):** small and bunched near the horizon; approaches need restaging, and near passes need more angles.
- **Effects (small):** muzzle flashes and shield crowd the view.
- **Boss (medium to large):** not tried in this view.
- **HUD (medium):** filmed off; needs a new layout.
- **Phone speed (unknown):** not measured.
