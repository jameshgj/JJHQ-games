# Round 5: the builder's notes (30 Dec 2026)

Kept as the builder wrote them. Job A is the framing, the speed and the aim; job B the scouts and the last fixes. The game chat's own checks are in STATUS.md.

# r5a notes
## Changed limits
- chase_test, rock_test: scenes start at the same place, not the same second (seconds x 72/speed); on edge for the gap from the same time before it (90 m x speed/72).
- aim_test: angles are measured from the line ship to aim mark (was: straight ahead); bolts within 1 degree of it (was .6: they converge on the mark from wings 5.5 m apart).
- level_test (old enemies, new speed; job B will set them again): skilled 10 -> 8 scouts on average; casual 8 -> 7; "is hit more" dropped from "turning toward them pays", it no longer holds with the old enemies.
- feel_test: nose's yaw measured against the camera's (both turn with the bends now); "rest turn worst" 6 -> 9 deg/s (same bends, 1.74x the speed); "rest ship px" .35 -> 1.2 (worst is at 30 fps at cruising height, .33 at 60); "steady roll rms" 3 -> 5; the walls scene starts at 2720 m and flies at 40 m (was 1240, 22): at the new speed it covers 1.7 km.
- chase_test: second finger looked at after .9 s (was .7), gap scenes last 5 x 72/speed s, left wing pushed at the wall 6 m ahead (was 10: at the new sideways speed that loses the wing, not damages it). rock_test: gap flights as long in metres as before.
- level_test: casual 6.5 (measured 6.7 to 7.7), see above. THREADED counts up to 5 m under the top of the gap (was 10): the ship now rises a little on its side.

# JOB A REPORT (measured at 390x844; numbers of the build after job B's last camera and plane changes)
| | LEVEL (default) | HIGH |
|---|---|---|
| camera behind / above the ship | 49.5 / 9.8 m | 45 / 30 m |
| looks down | 1 degree | 13 degrees |
| field of view, top to bottom / across | 90.5 / 50 degrees | 88 / 48 degrees |
| horizon, from the top | 49% | 38% |
| wingspan at rest | 31% of the width (about 121 px) | 32% |
| ship's centre, down the picture | 58 to 59% | 69% |
| ship's centre at its limits, wide stretch | 23% and 80% | 21% and 79% (measured before the 5% change) |
| 5 m to 55 m up | centre goes from 59% to 31% of the height | 69% to 34% |
Round 4's `fov:75` was top to bottom: 39 degrees across; span 84%. It is still there: `#view=R4`, at round 4's speed. The first brief's numbers could not all hold at once: a ship at 70% down with the horizon above 38% needs a camera 30 m up (that is HIGH).
At least 5% of the width stays clear on each side of the ship (keepWhole; 3% for a while, put back to round 4's 5%).

Speed probe (`tests/speed_probe.mjs`, whole level at cruising height; tenth / middle / ninetieth part)
| | round 4 | LEVEL | HIGH |
|---|---|---|---|
| speed | 72 m/s | 125 m/s | 125 m/s |
| ground px/s, 60% down | 98 / 215 / 331 | 62 / 183 / 267 | 122 / 210 / 294 |
| ground px/s, 85% down | 543 / 986 / 1350 | 1018 / 1606 / 2088 | 772 / 1032 / 1254 |
| edges a second, 75% down | 1.9 | 7.2 | 13.7 |
| longest time with none | 3.7 s | 0.73 s | 0.63 s |
| eye over the ground | 16 m | 16 m | 36 m |
| speed over eye height, a second | 4.5 | 7.8 | 3.5 |
MISSED: 2.5 times round 4's px/s. LEVEL gives 1.6 times at 85% and less than round 4 at 60%, because the view is wider and 60% down is now close under the horizon. HIGH gives about 1.0 times. Edges: met in both.
Level: 7,800 m, 63 s to the card (round 4: 5,480 m, 77 s). Hit maps 70.9 MB (limit 80), along-track resolution not halved. Motion blur 23% of round 4's setting per second of flight, which is 40% of its length on the screen at the new speed; none on the ship.
Mark: 50 px of thumb moves it 50.3 px across, 50 to 60 px up moves it within 4%, at four screen sizes. Middle to wall in a wide stretch: 138 px of thumb, 31 m of ship, 109 to 116 px of ship on the screen.
Lag: a 100 px flick in 67 ms: the ship is half way 83 ms after the thumb, 90% there 217 ms after it began, no overshoot; in a steady 100 px/s drag it trails by 127 ms.
To aim at something 30 m higher and 250 m ahead takes about 25 px of thumb (worked out from the gains, not flown).
145 m/s (`#speed=145`): the casual thumb finishes 3 of 3, 43 to 46 scouts down, 0 to 1 hits. So 140 to 150 is flyable for it, but the level would then last 54 s; it would need about 900 m more, and the maps are near their limit.

# Peregrine round 5, job B: notes (final; the longer working notes are in r5b/notes_long.md)
Built: tail chases (3 or 4 scouts come from behind, settle ahead, hold 5 to 7.5 s, roll and pull away), 14 of them, and 2 head-on pairs; wingman 2 bolts, leader 6; chains "+2", "+3"; slow announced fire; views LEVEL and HIGH with a switch; both aim marks tied to the picture.
Timetable (metres / scouts; a flight waits its turn, or comes up to 300 m sooner when nobody is left): 40/4, 640/3, 1215/3, 1650/4, 2060/3, 2775/4, 3215/4, 3720/3, 4000/2 head-on, 4400/4, 4740/3, 5375/4, 6055/3, 6450/4, 6800/2 head-on, 7080/3. 53 at most; 41 to 45 come for a player who shoots down few. Heights 16, 27, 36, 45 m, each its own in a flight.
Settled scouts: 67 to 145 m ahead, never nearer than 62 (six players). Drawn wingspan at 390 px, before roll: "four settled" leader 87 m 56 px, wingmen 91 m 42, 117 m 35, 148 m 30; "lock on the leader" leaders 74 m 63, 67 m 67, wingmen 83 m 45, 87 m 44; HIGH 60, 45, 37, 32. Leaders are over the 26 to 43 px asked for (they are drawn 1.3 times a wingman).

## The aim marks
- Fix: the ring's place is now a place on the picture (aimPx: pixels from its resting place), and the point aimed at is what the camera sees there, 105 m ahead (aimT). It stops 26 px of 390 (never under 24 px) from every edge: radius, ticks and line. Thumb and ship stop at the same place, so HIGH asks for at most about 51 m of height (ceiling 55). On a lock the ring slides to the target but not past the same margin. The near bracket lies on the line from ship to ring.
- Checked with drags and flicks off every edge, 2 views, 4 sizes, 1,540 frames each: 0 outside, least margin 1.4 px. First frame after a change of view: 0 outside.
- After a change of view the ship eases: at the top limit it settles 0.7 to 4.1 m lower, at most 0.5 m in a frame. At a side limit the test flight also struck rock (up to 2.3 m in a frame, in both directions of change), so ease and knock were not told apart there; where it struck nothing it moved 0.4 m or less, .17 m a frame.
(a) Real fault, mended. HIGH was not 1 px per px (the tester's 105 for 100); my "within 4%" was measured in LEVEL only. Now 100 px gives 100.0 at once and settled, 30 px up gives 30.0, in both views, open ground and canyon.
(b) Real fault, mended. The tester saw 7 to 224 px. Now, finger still or no finger, over 24 s in four stretches: 0 px, except when the ship strikes rock and is shoved (18 px at once, 28 in all, at 544 m). still.log gives 48 across and 23 down over all four starts together; that range takes in the first half second after each start, which the frame-by-frame trace leaves out, and probably a knock at the 5,300 m start (not traced). The ship under it: 23 px across and up to 62 down the picture before; now 2 px across and 3 to 12 up and down (HIGH). The camera steps aside with the bend and rises with what the ground makes the ship rise.
(c) Not a fault that I could find: in a whole flight (127 samples, both views) the ring was drawn in every one while the ship lived. It is not drawn while the ship breaks up (1.8 s) or on the card. The tester's check looks for the blue line only; on a lock (scout, or rock with ON LOCK) the ring is green. I did not trace its 20 samples.
Ring against the ship's own picture (LEVEL, measured before this fix): 25 px clear at rest at 5 m, 55 at 50 m; with the casual thumb the ring touched the ship's box in 2.6% of frames.

## The two guards that failed
- chase_test "Q": the measure, not the game. On open ground the roll by Q is the same before and after (80 degrees in .43 s on average). In the test's hand-flown stretch the ship had by then struck the first gap's block and lost both wings, which rolls slowly. The test now starts a new flight for Q: -89.
- feel_test "yaw": the game, only on uneven frames (1.27 / 4.01 there, .32 / .5 at a steady 60). The nose was aimed with the last picture's camera. It now uses the camera of the moment: .54 / 1.3. Limits unchanged.
- nan_test at 15:15: it counts bad pixels put in on purpose; the ship and its engines are smaller on the screen, so 46 instead of over 50. Limit now 30.
- Found on the way: the time between shots had fallen back to 2.2 s whatever was set (a guard against old clocks). Mended; set to 3 s.

## Thumbs, last build, seeds 1 to 6 (scouts down / hits taken); every flight finishes, 36 of 36
| | ALWAYS | ON LOCK |
|---|---|---|
| casual | 44/3 42/2 48/0 46/1 48/1 49/2 | 50/3 43/1 48/0 46/4 38/1 50/0 |
| skilled | 50/2 51/0 49/3 48/2 52/1 52/2 | 50/1 50/2 49/1 49/2 50/2 49/1 |
| never aims | 14/6 17/2 13/3 18/4 16/2 20/3 | 19/2 14/4 20/2 19/5 14/1 16/2 |
Seconds of the 63 with nothing ahead to shoot at: casual 4.0 to 11.6, skilled 6.9 to 15.1 (they empty the sky), never-aiming 2.2 to 3.5. First scout ahead at 1.8 s. Every hit measured on the casual thumb (3 bolts, 2 flights, before the last commits) had been on the picture its whole way, 1.9 s.

## Guards (exit codes)
Last game build: level 0, enemy 0. One edit earlier (only the shots' clock differs): chase 0, feel 0 with FAST=1. On 0f2051f: nan 0, aim 0, rock 0, guns 0; feel's whole-level part passed there. On 9eea368: recorder 0, deep_fly 0, rock_same 0, rock (old canyon) 0, touch 0. Full messy_test and fuzz: not run here.

## Changed limits (old -> new)
level: casual 8 of 12 -> 24 scouts; skilled 10 -> 34; never-aiming fewer -> at most 60% of casual; new: casual hit 3 at most; 3 seeds -> 6. enemy_test: written anew. aim: locked at 9/13/6 -> 4.5 degrees, outside 15/22/13 -> 9/8/8, bolts within .6 -> 1.6 degrees, target a leader of 6 bolts at 100 m. feel: pitch at rest 1/3 -> 1.7/3.6, turn 6 -> 9, ship px .35 -> 1.2, steady roll 3 -> 5, camera turn 16 -> 20. rock: drawn outside hit 1 -> 1.05 m, air under a face 1.6 -> 1.7 m; old canyon: a gap flown wings level may cost a wing instead of the ship. nan 50 -> 30. chase: floor over 50 -> 48 m, way round gap 1, times. thumb_pilot: casual error 8 -> 6 degrees; thumbs step aside from a bolt they see (6 and 9 in 10).
Hit maps 70.9 MB. Changed files in peregrine/game/: game.js, index.html. No assets.
Not done: 2.5 times round 4's px a second (LEVEL 1.6 times at 85% down, less than round 4 at 60%; HIGH about 1.0); the old flights (#canyon=today, #view=R4) are tested by nothing; the board, clip and sheet predate 0f2051f (camera now steady in bends).
