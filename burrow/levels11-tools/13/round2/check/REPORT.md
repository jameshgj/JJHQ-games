# Level 13 "Step by Step": the second independent check, on the mended ground (1 Jan 2027)
Checked: `level.json` 60eb011e, `mask.bin` 218314f3, `rules.js` 23017fda (`level.md5`; unchanged at the end). Own scripts here; the first checker's where
named. `#3` = third lemming out, R / L = walking right / left. "roof487" = the passage's roof 2 lower, tried in memory only (`EDIT=roof487`).

| item | verdict |
|---|---|
| 1 first tries | PASS: ten home at the first try, but weak evidence: I was not blind |
| 2 what changed: lump, brink, spur | PASS, PASS, PASS |
| 2 what changed: no stair over a Guard | **MISS: the new slope opens a new way over him, nine die (N1, N2)**; 2 units of roof close it |
| 3 the hollow | PASS, apart from that same fault |
| 4 fair now | PASS with advice |

## 1. First tries (`guess.txt`, written from `start.jpg` and `text.start`; `k1-tries.mjs`)
NOT blind: the brief itself names the brink at x 238 as the place to begin, and `BRIEF-check.md` (no blank lines, so I saw all of it) names the idea.
So this shows that the sensible tries work, not that a child would think of them.
- Guard x 400, first stair at the corner where the snow goes down (x 238), when too low a second near its top (x 128): nine home, the Guard after: ten.
- From x 250, second at 129: nine, the Guard still standing. From the bottom (x 190, a stair's length from the rock): second refused at the rock and
  kept; then from 250 and its top: nine, the Guard still standing. No Guard: all die, plainly. With him nobody died in these.

## 2. What changed
- **Lump: does its work.** Every frame of #1's way to the hole (`s1-bridge`): gap 13 to 25, all ten die. 30,000 random games without the Guard: nobody home,
  ever. 4,000 more with all three Builds near the hole, played to the end: nobody alive (`r1h-end.mjs`). R1 and R2 now lose nine.
- No taps: first death at 10.58 s, as before. **Spur gone**, mouth a clean edge at x 248. **Brink at 238:** plain in the picture, and safe (item 4);
  whether a child picks it I cannot say (item 1).
- **Replays:** R3 to R7, R9, R10 as written; R1, R2, R8 no longer happen (wanted); in R4 the second is now refused, so that game can be saved.
- **MISS: over the Guard.** From the level floor a stair's highest step under the roof is y 505, 15 above the Guard's feet: he stops them (16 is free).
  The slope gives feet heights the flat floor never had: from y 522, 525, 528, 531 ... a step comes at 504, from 521, 524 ... at 503: over his head.
  - Guard at x 291 to 308 (#1, 2.4 to 3.2 s), ONE Build to one walking RIGHT on the slope, x 200 to 236: at Guard 300, 18 of 46 places lose 3 to 9.
  - **N1** Guard #1 x 300.2 R (2.83 s), Build #3 x 224.2 y 525 R (21.38 s): home 0, lost 9. The same at 20, 30, 50, 120, 240 steps a second (`k4`).
  - **N2** the finger's slip: Guard #1 x 291.3 R (2.43 s), Build #6 x 230.8 y 522 R (44.02 s), meant for one at the brink: home 0, lost 7.
  - How likely: a Build meant for the brink lands on one coming up the slope within 15 units: 20 of 135 such slips (Guard 286 to 312) lose three or
    more (`k5-realslip.mjs`). At random 25 of 5,000 games, Guard 255 to 305, up to three Builds (first check: 0 of 4,000).
  - New with the hollow: with it filled in memory, 0 (`over1.mjs`). Guard at 310, 330, 360, 400: 0 with one Build; the demo's Guard (370 to 400) is clear of it.
    (`gen13.py` says at `burrow` that no stair can lead over his head: not true of stairs begun on the slope.)
  - **Remedy: the passage's roof two lower (air from y 487, not 485): `roof` 35 to 33 in `gen13.py`.** Then 0 at 18 Guard places from 250 to 400, 0 of the
    135 slips, 0 of the same 5,000 games (wins 339 against 338); item 4 the same to the unit, all ten replays and every bridge the same. One lower
    (486) is NOT enough. Stairs from the level floor do not change (505 stays, 502 was refused before). Not looked at: the badge under it.
- R6 (a builder walking right goes through the Guard, one lost) is still there, and the slope adds places to it for Guards up to x 300. Known; in `build()`.
- Random with the Guard, 10,000: 5,000 with three Builds to anybody (`c5b`): caught for good 0 (also counting anyone who kept within 100 units for 35 s),
  inside ground 0. 5,000 with no Build on a stair: nobody home, so the idea cannot be skipped.

## 3. The hollow (`h1-hollow.mjs`: one Build each way at every unit x 72 to 250, Guard 400 and 300)
- Under, on and off the stairs every walker makes the whole round; nobody pinned. Builds are refused only at x 72 to 86, going left.
- Falls off a stair into it: 58 at most (175 kills). Guard 400: nobody lost either way. Guard 300: going left nobody, going right the fault above.
- One stair never reaches the foothold (needs feet at y 482): best 484 from the level floor, 497 from the slope at the rock. Nobody home with one Build.

## 4. Fair now? (Guard 330; `m9-two.mjs`, `k3-brink.mjs`, `m10-third.mjs`)
| first stair begun at | second near its top |
|---|---|
| x 228 to 298 | always home with two Builds (second within 26 of the top; the room shrinks from x 289 on, to 12 at x 298) |
| x 217 to 227 | luck: 4 to 11 of 15 places; where it fails a third wins at 35 to 67 % of the places |
| x 88 to 216 | never with two. 46 tries: 17 refused and kept, all home by beginning again at the brink; **29 taken, and no third Build wins** (20 to 35 places tried for each) |
| x 76 to 86 | the first is refused and kept |
The brink is safe on both sides: 60 units before it, 10 after it (0.4 s of walking; a fingertip is 15). From 22 after it there is no way
once the second is taken. So the hint ("Begin it before the hollow") is always right.

## Advice, smallest first
1. The roof 2 lower (above). 2. `start.jpg` is still the flat stand-in (same file as `start_flat.jpg`); the lump is easy to overlook in it, which is harmless.
3. Leave the slope as it is: with its foot at x 150 or 120 instead of 178 the safe zone begins at x 225 or 224 instead of 228, no more (tried in memory).
Not checked: the page (fingers, badge, sound), the final picture, a real child, the roof change in the file itself (only in memory).
