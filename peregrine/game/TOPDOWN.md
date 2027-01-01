# Peregrine from above: spec for the battle version

James, 30 Dec 2026, 19:01: "focus more on a more traditional slipheed approach first with just more top down and no up and down flying and focus on the battles". He saw mock-up 18 and picked T1 (19:37). This file says what the build must do. `tests/top_test.mjs` and the messy checks are written against it. The chase game's own spec stays `TOUCH.md`. The reasons behind the choices: `../reference/top-down-shooter-study.md`.

In one line: the Moon level seen from above and behind, the ship at one height, the thumb moving the ship itself, the guns firing by themselves, and enemies coming down the picture.

## TM. Modes

- TM1. On the plain page START starts this version. With `chase` in the address (`index.html#chase`) START starts the parked chase game exactly as round 5 flew, with its VIEW and GUNS switches. `#raised` and `#dev` stay as they are.
- TM2. Every existing test hook that starts the chase game (`__fly`, `#gpucheck` and the rest) still starts the chase game, so those tests do not change. The few old tests that tap START on the plain page (chase, recorder, guns, the messy library) take `#chase` in their page address: that is the only change to them. This version has its own: `__flyTop(...)`, and `top` in the address beside `gpucheck` (`#top&gpucheck&live=20`; the scan, `live` and `bench` forms all work with it).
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
- TF3. The box. The ship's centre stays between 38% of the picture's height and 112 px above the bottom (at 390 wide; scaled with the width). The whole ship stays at least 4% of the width inside each side. The limit is made for the place the ship ends the step on, its row and its side, so that it holds in the first frame after a jump too (31 Dec: random play at real speed on a real graphics chip saw 3.38 to 3.72% for a frame or two after a jump sideways; the tester showed that the limit was made with the ship's width at the place it had left, 2.7 px late, and that in software the roll of that frame hid it. A page fault, mended in the same round as the row after a fast drag down.) After the picture changes size the ship is put inside the new box at once, sides and rows, before the paused picture is drawn; in the frame of RESUME it moves no more than the still-finger rule allows, 12 px (added 31 Dec: found by random play; at a side the limit settles by 5 to 7 px in that frame).
- TF4. At a limit, of the box or of rock, the ship stops. Finger travel past a limit is thrown away at once: the first pixel back moves the ship.
- TF5. The ship never overlaps rock, walls or standing rocks, at any size, whatever the finger does. Judged with the true shapes, as the chase game judges it.
- TF6. Lifting the finger leaves the ship where it is. A new touch moves nothing until it moves. A second finger does nothing and never disturbs the first; if the first lifts while the second is down, the second takes over with no jump. Touches the phone loses are handled as `TOUCH.md` says.
- TF7. Pause, resume, restart, the end panels and every button behave as `TOUCH.md` P1 to P6 and E1 to E3 say. A finger that moves while the game is paused moves nothing, then or later.
- TF8. The ship shows its motion: it banks into a sideways move (to about 30 degrees, level again within 0.4 s of stopping), dips its nose a little when it moves up the picture, and its plumes lengthen. This is for the eye only: the shape that hits things stays level.
- TF9. The guns fire by themselves all through play: bolts in pairs from the wing guns, about 8 pairs a second, straight down the canyon, each one visible until it hits something or leaves the top of the picture. A faint line on the ground ahead of the ship shows where they go; it follows the perspective, so it leans toward the middle as it goes up the picture.

## TO. Rock, for a ship at one height

- TO1. Nothing needs height or roll. Nothing hangs down to the ship's height across the way. No gap is narrower than 33 m (two and a half ships).
- TO2. A rock standing in the channel either can be shot apart and stands on the centre third of the floor, or stands aside and leaves a way at least 33 m wide. It is in the picture for at least 2 s before it reaches the ship's home row.
- TO3. Touching rock. Driven sideways into rock by the thumb: the wing is damaged (one hull point, at most one a second, and the HUD says which part and why) and the ship is held off the rock. Carried nose-first into the face of a rock: the ship is lost, as today. A wall that only sweeps across a still ship in a bend pushes it aside and does no damage. Walls never take the ship: the edge of the wall that limits the ship is taken far enough ahead that a jag in it slides the ship aside in time, so a thumb held against a wall for the whole level never loses the ship (added 31 Dec: the first build lost it to a jag met nose-first in 2 holds of 6). Only rock standing in the channel can take the ship nose-first.
- TO4. The level keeps its length, speed and bends: 7,800 m at 125 m/s, about 63 s. A ship whose thumb never moves comes through the rock alive from start to end, wherever in its box it is parked (a wing may be damaged; added 31 Dec: the first build was safe only at home, because a rock shot from elsewhere did not break).

## TH. What is on the picture

- TH1. No height bar and no ALT line.
- TH2. The hull picture leaves the top centre, where enemies come in: it sits low and to one side, clear of the box (TF3).
- TH3. Between 20% and 86% of the way down, only these are drawn: rock and ground, the ship, enemies, shots, explosions, pick-ups, the aim line, small numbers that never cover the ship, and on a hit a red rim at the picture's edges that fades in well under a second (the page's `#hurt`; listed 31 Dec after the flight tester found it unlisted). There is one banner at a time (what broke, a call, or what a capsule gave), in one short box at the very top between the score and the pause button, above 9% of the height, and clear enough to see through; a banner never hides a craft or a bolt (amended 31 Dec: the first battle build's banners hid craft).
- TH4. The pause panel shows no VIEW or GUNS row in this version. The title and the help lines say how this version is flown, in a few plain words.

## TK. Hooks for the tests

- `__game.top` is true in this version.
- `__top()` gives `{x, y}` (the ship's centre in CSS px), `box: {x0, x1, y0, y1}` (its limits now, rock included), `cam` (the camera, as `__aimCam` gives it) and `floor: {l, r}` (the floor's edges at the ship's row, in CSS px).
- `__flyTop(seconds, thumb, seed)` flies it without a finger: `thumb` is `'still'`, `'weave'` or `'casual'`. It gives `{finished, t, hull, hits, lost, overlaps, shots}`.
- `__simSkip`, `__draw`, `__terrain` and `__layout` work as they do today. (`__shipBox` was listed here by mistake: it is not a page hook. The chase game's test library `peregrine/tests/messy_lib.mjs` defines it for itself. Struck 31 Dec.)
- For the battles (TB): `__peace(true)` stops the level script; `__send(o)` sends one flight or the heavy by hand instead of the script; `__cam(x, y, h)` gives where a spot shows on the picture; `__topSee()` gives what a test's thumb may look at; `__tally()` gives the flight's counts. `#at=<seconds>` in the address makes START begin there. (Not with `gpucheck`, where `at=` and `live=` name the moments to look at: there the thumb is the casual one of `tests/top_thumbs.js` with the hull kept whole, also with `&thumb=casual`, which `bench=` takes too; `&thumb=game` asks for the page's own.)

## TB. The battles

The idea of level one: break a formation before it fires. A whole flight downed pays a chain, and its leader drops a capsule.

True of every enemy:

- TB1. Nose first. An enemy always points the way it is moving over the ground. Nothing slides backwards or sideways, and nothing hangs in the picture while the ground runs away under it. A craft may hover over one spot, facing up the canyon toward the ship: it then comes down the picture at the speed of the ground. (James on the 28 Dec build: enemies that "linger or move backwards" looked strange.)
- TB2. Seen coming. An enemy from ahead is in the picture from the top edge. An enemy from behind or from the side is announced by a mark on that edge for a second before it comes in. Nothing appears in the middle of the picture.
- TB3. It moves like a craft: it banks into turns, shows its underside in a pull-up or a flip, and takes at least 0.4 s to change direction. The 3D scout is used in four roles: drone (small, pale, no guns), scout, leader (a little larger, red trim) and heavy (nearly twice the size, dark, red lights). Every craft carries lights, so that it reads in the shadow of the wall, and one that can be shot is at least 24 px wide on a 390 px picture.
- TB4. It arrives, acts and leaves. None stays more than 8 s. One that leaves does so by turning away over a wall or by passing the ship, never by fading.
- TB5. Hit shapes are generous: a bolt that passes within the craft's outline widened by a third counts. A hit flashes the craft. A kill is an explosion whose pieces fall behind with the ground.

Their fire:

- TB6. Bolts are bright green, drawn over everything else, and slow: no bolt reaches the ship's row less than 1.5 s after it was fired, judged against the row the ship was on when it was fired (a ship flown up into a bolt meets it sooner: 1.38 s was measured; the full check's reading, 31 Dec). Each is aimed at where the ship was when it was fired.
- TB7. Every volley leaves a lane at least 26 m wide (two ships) inside the ship's box. In level one no more than 10 enemy bolts are in the picture at once.
- TB8. A craft does not fire in its first 0.6 s in the picture, nor from nearer than 90 m.

The moves. Each is a named pattern whose numbers the level script sets:

- TB9. Every flight is spaced so that no two craft look joined when they first come into the picture: abreast in a line 22 m apart, and in a V, an echelon or a file in ranks 42 m or more apart.
  - `ambush`: a flight hovering over the floor in a V or a line. It comes down the picture with the ground and fires one volley on the way.
  - `pass`: a flight flying at the ship at 30 to 60 m/s over the ground, in a V, a line abreast or an echelon. It fires, and about 150 m from the ship's row half break left and half right, banking away over the walls.
  - `snake`: five in line astern, weaving from wall to wall as they come.
  - `diver`: one craft that flies at where the ship is, announced by a mark on the lane it will take.
  - `overtake`: a craft comes in from the bottom edge beside the ship (announced), passes it, pulls a half loop with a roll about 220 m ahead (near enough that the flip is seen: at least 36 px wide at the top of it on a 390 px picture, underside showing), and then charges, without firing, down the lane that a new mark at the top edge shows from the foot of the loop, which is where the ship was then. The player shoots it or steps aside. If it touches the ship it is destroyed and the ship takes one hit (the HUD says RAMMED). This is the move James asked for on 28 Dec ("zoom past me then do a flip to come shoot me"). (Amended 31 Dec: the first build put the loop 335 m ahead so that it could fire, and the flip was too small to see. From 220 m a bolt could not take 1.5 s to arrive, TB6, so it does not fire.)
  - `heavy`: the half-way enemy. Two announced passes: down one side with two scouts beside it, then an overtake and flip, firing a volley as it comes back down. If it is still flying after the second it leaves, and the flight counts as not downed. (Amended 31 Dec from three passes. The Opus check found that the third was never reached in any build that was flown or tuned, and that with it the heavy lasts 15.8 s, well over the level's 10 s for it and into the combinations. Two is what was judged and measured.) Its loop is placed from the ship's own row, as far ahead as the picture allows, so that its volley can be fired within TB6 wherever the ship sits in its box; its bolts leave from its nose, the way it is flying.
  - On the way up from behind (the first leg of an `overtake`, for a scout, a leader or the heavy) a craft never costs the player anything: it flies up beside the ship where there is room and over it where the canyon is too narrow, and it cannot strike the ship or be rammed until it has flipped. (Added 31 Dec: the Opus check measured 19 strikes from behind in 12 casual flights, from the side the player is not looking at.)

What the player gets:

- TB10. Shield first, then parts: enemy hits take shield cells, then hull points, as the 28 Dec game does, and the HUD says what was hit. The shield shows when it takes a hit.
- TB11. A whole flight downed pays a chain bonus, shown small, and the leader's capsule. Capsules in level one: POWER UP, RAPID FIRE, SHIELD CELLS and REPAIR only. A capsule falls behind with the ground slowly enough to reach (it takes at least 2.5 s to cross the box), is taken by flying over it, and the HUD names it.
- TB12. The level, in order:
  1. 0 to 4 s: a quiet start, with one rock on the line of fire to show that the guns fire by themselves.
  2. 4 to 12 s, the opener: three flights of drones in ambush. They do not fire.
  3. 12 to 24 s, the build: passes that fire, a snake, and the first diver.
  4. 24 to 34 s: the heavy.
  5. 34 to 36 s: a rest, in a bend.
  6. 36 to 50 s, combinations: flights that overlap, two overtakes, a pincer of two passes from the walls, and single-file snakes in the narrow part.
  7. 50 to 55 s: a breather, with a REPAIR.
  8. Then the skull, with the camera easing down to face it, in its three phases as built. The level ends when the skull breaks or the ship is lost. The skull lives in the 28 Dec plane game (its own small world and sprite ships), which this version is not built on, so the level hands over to that game's skull fight through a cut that reads as flying out of the canyon; score, hull, shield, power and the tally carry over, and both endings come back to this version's cards. How: `briefs/skull.md`, a job of its own (queued 31 Dec, 13:45). Until it is joined in, the level runs out and ends at 63 s with an end card.

How hard, measured with the scripted thumbs over six seeds, as round 5 was:

- TB13. A casual thumb downs 60 to 85% of the enemies before the skull, is hit 2 to 5 times, and reaches the skull in at least 5 flights of 6. A thumb that never moves is lost before the heavy. A skilled thumb downs 85% or more and is hit at most once on average (amended 31 Dec from 90%: the level is not tuned to a scripted thumb's last few craft). The heavy is downed in at least 4 skilled flights of 6 and at least 2 casual flights of 6 (added 31 Dec: a half-way enemy that always gets away, or never does, is no fight; only its hull points are tuned for this). If the level's speed makes this impossible, the builder says so with the numbers and the main chat decides: the speed is not changed without that.

Noted for James, not built: more kinds of enemy need new models (mock-up 16 is parked with the chase game); the other capsules (thrusters, barrier, escort, overdrive, full repair) are kept for later levels.
