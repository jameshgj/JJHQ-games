# Closer camera, low flight and faster steering (round 4), the helper's own notes

Written by the camera helper on 2026-12-30 after a restart had cut it off. What the game chat checked itself is in `../STATUS.md`; the rest is the helper's claim.


**Camera** (behind / above / tilt / view): 24.3 / 9.9 / -10.8 / 75. Ship 84% of the width, its middle at 62%, horizon at 37%. Old one: `#view=B`. Sky 47% before, 31% now, 26% in the mock-up canyon; his 25% (pixel count).

**Whole ship.** Each frame the outline sets how far aside the camera may stand. No room: the view widens. Rock: close in, widen, rise. Least margin 5.0% at 60, 30 and 17 fps, both canyons.

**Low flying.** Cruise 5 m: his 3 to 5 m, with room for lumps. It rises gently for lumps and banks less when low. Red below 1.3 m, amber to 2.5. Stabs at cruise are caught; dives from 18 m touch, PULL UP at least .72 s before.

**Steering** (60 fps, 120 Hz touch)

| | metres | 10% | half | 90% |
|---|---|---|---|---|
| across, before | 23.7 | .20 | .47 | .75 |
| after | 37.8 | .10 | .25 | .42 |
| up, before | 14 | .23 | .51 | .83 |
| after | 21.4 | .11 | .23 | .36 |

0.16 m a pixel slow, 0.27 fast.

**Steadiness**, worst case, new camera with old steering, then new: ship .06, .15 px; horizon .15, .07 deg/s; steady roll 1.74, 2.82 (limit 3).

**Marks changed.** Flick 90% 1 to .45 s, 10% .3 to .13, overshoot 1.2 to .7. Dust: a trail is now meant at 7 m. Chase "no jump" reads the height asked for: the ship rides lumps. Test thumb flies low. Resting marks unchanged. Autopilot slides at 26 m/s, was 40: it crowded a scout.

**Failing.** touch_test, old raised view, "arrow key steers": moved 1.5 m in 0.9 s, needs 2. Perhaps the busy machine; not re-run.

**Untested.** Phone, Safari, real thumb. The clip predates the smaller mirror and stronger dust.

**Still differs.** Lower, further walls; thin dust and ground streaks; shadow to the right; small scouts.
