# Peregrine from above: spec for the battle version

James, 30 Dec 2026, 19:01: "focus more on a more traditional slipheed approach first with just more top down and no up and down flying and focus on the battles". He saw mock-up 18 and picked T1 (19:37). This file says what the build must do. `tests/top_test.mjs` and the messy checks are written against it. The chase game's own spec stays `TOUCH.md`. The reasons behind the choices: `../reference/top-down-shooter-study.md`.

In one line: the Moon level seen from above and behind, the ship at one height, the thumb moving the ship itself, the guns firing by themselves, and enemies coming down the picture.

## TM. Modes

- TM1. On the plain page START starts this version. With `chase` in the address (`index.html#chase`) START starts the parked chase game exactly as round 5 flew, with its VIEW and GUNS switches. `#raised` and `#dev` stay as they are.
- TM2. Every existing test hook that starts the chase game (`__fly`, `#gpucheck` and the rest) still starts the chase game, so no existing test changes. This version has its own: `__flyTop(...)`, and `top` in the address beside `gpucheck` (`#top&gpucheck&live=20`; the scan, `live` and `bench` forms all work with it).
- TM3. Nothing the chase game does changes. Its guards pass as they do today.

## TV. The view

- TV1. The camera is T1 of mock-up 18: it looks down 35 degrees with a 48 degree field of view (top to bottom of an upright phone), from 138 m above and 121 m behind the home point. The home point is on the canyon's centre line, about 25 m above the floor, and the ship flies at that one height.
- TV2. The home point runs down the canyon at the level's speed. The camera turns with the canyon's bends, eased so the picture never jerks. It does not move with the thumb and never rolls.
- TV3. Ground fills the picture: no sky, no hole, no undrawn ground and no rock missing inside the picture, at 375x667, 393x852, 430x932 and 844x390, from the first second of the level to the last.
- TV4. With the ship at home on a 390x844 picture, the ship is 18% of the width (give or take 2) and its centre is 77% of the way down (give or take 2).

## TF. Flight and touch

The thumb owns the ship's place on the picture. Where that place is in the world is worked out from the picture each frame (cast through the camera onto the plane the ship flies on), never the other way round. That is what kept round 5 steady in the bends.

- TF1. One finger, anywhere on the glass, drags the ship: its centre moves on the picture as the finger moves, 1 px for 1 px, sideways and up and down. While the finger moves the ship is never more than 12 px behind; 0.1 s after the finger stops it is within 0.5 px.
- TF2. A finger held still gives a ship that keeps its place on the picture: 0.5 px at most over 3 s, bends included. Only rock may push it (TO3), and then by the least needed.
- TF3. The box. The ship's centre stays between 38% of the picture's height and 112 px above the bottom (at 390 wide; scaled with the width). The whole ship stays at least 4% of the width inside each side.
- TF4. At a limit, of the box or of rock, the ship stops. Finger travel past a limit is thrown away at once: the first pixel back moves the ship.
- TF5. The ship never overlaps rock, walls or standing rocks, at any size, whatever the finger does. Judged with the true shapes, as the chase game judges it.
- TF6. Lifting the finger leaves the ship where it is. A new touch moves nothing until it moves. A second finger does nothing and never disturbs the first; if the first lifts while the second is down, the second takes over with no jump. Touches the phone loses are handled as `TOUCH.md` says.
- TF7. Pause, resume, restart, the end panels and every button behave as `TOUCH.md` P1 to P6 and E1 to E3 say. A finger that moves while the game is paused moves nothing, then or later.
- TF8. The ship shows its motion: it banks into a sideways move (to about 30 degrees, level again within 0.4 s of stopping), dips its nose a little when it moves up the picture, and its plumes lengthen. This is for the eye only: the shape that hits things stays level.
- TF9. The guns fire by themselves all through play: bolts in pairs from the wing guns, about 8 pairs a second, straight down the canyon, each one visible until it hits something or leaves the top of the picture. A faint line on the ground ahead of the ship shows where they go; it follows the perspective, so it leans toward the middle as it goes up the picture.

## TO. Rock, for a ship at one height

- TO1. Nothing needs height or roll. Nothing hangs down to the ship's height across the way. No gap is narrower than 33 m (two and a half ships).
- TO2. A rock standing in the channel either can be shot apart and stands on the centre third of the floor, or stands aside and leaves a way at least 33 m wide. It is in the picture for at least 2 s before it reaches the ship's home row.
- TO3. Touching rock. Driven sideways into rock by the thumb: the wing is damaged (one hull point, at most one a second, and the HUD says which part and why) and the ship is held off the rock. Carried nose-first into the face of a rock: the ship is lost, as today. A wall that only sweeps across a still ship in a bend pushes it aside and does no damage.
- TO4. The level keeps its length, speed and bends: 7,800 m at 125 m/s, about 63 s. A ship whose thumb never moves comes through the rock alive from start to end.

## TH. What is on the picture

- TH1. No height bar and no ALT line.
- TH2. The hull picture leaves the top centre, where enemies come in: it sits low and to one side, clear of the box (TF3).
- TH3. Between 20% and 86% of the way down, only these are drawn: rock and ground, the ship, enemies, shots, explosions, pick-ups, the aim line, and small numbers that never cover the ship. Banners use one band above 20%.
- TH4. The pause panel shows no VIEW or GUNS row in this version. The title and the help lines say how this version is flown, in a few plain words.

## TK. Hooks for the tests

- `__game.top` is true in this version.
- `__top()` gives `{x, y}` (the ship's centre in CSS px), `box: {x0, x1, y0, y1}` (its limits now, rock included), `cam` (the camera, as `__aimCam` gives it) and `floor: {l, r}` (the floor's edges at the ship's row, in CSS px).
- `__flyTop(seconds, thumb, seed)` flies it without a finger: `thumb` is `'still'`, `'weave'` or `'casual'`. It gives `{finished, t, hull, hits, lost, overlaps, shots}`.
- `__simSkip`, `__draw`, `__shipBox`, `__terrain` and `__layout` work as they do today.

## TB. The battles

Added by the main chat before TD2 starts.
