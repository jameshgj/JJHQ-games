# Camera round (round 3), the helper's own notes

Written by the camera helper on 2026-12-29. What the game chat checked itself is in `../STATUS.md` (round 3); the rest is the helper's claim.


**Yaw.** `S.cam.yaw`, degrees, + right. `setCamera` turns R, U, F, so every pass follows. The ground fan opens round the heading, in whole columns so it does not shimmer. Shadows stay in world axes. Blur covers travel, not turning. Yaw 0: bit-identical at six moments.

**Turning.** Canyon's middle 35 to 165 m ahead, times .95, plus 4 degrees for a full slide; 12 at most (9.4 reached); critically damped, 1.5 rad/s.

**Rock.** Line of sight now and .2 s on. Close in from 34 m (8 rad/s in, 1.7 out, held .35 s), then up to 6 m aside, then rise. Limit 14 m on edge, about 18 wings level; the view opens to fit.

**Rear view.** Shown while a scout is behind within 600 m, .25 s in, .4 out. 236 by 126. Follows one scout, zooms, craft brightened, thin line for its path. M2 at 1.6: +.27 to .34 ms of chip time on 2.9 (9 to 11%), wall +.35 to .53 on 3.6 (10 to 15%). No ground drawn when only sky shows.

**Also.** `glowCol` reaches the nozzles; `E.setCuts` and `o.hide` replace the buffer swap.

**Tests.** All seven pass. Horizon roll at rest .15 rms, .74 worst, as before. Ship to screen edge: 4 px at the worst (20 before); 1.5 s after a crash is not measured. The "hidden by rock" check reads 0 for the old camera too, so it proves nothing new.

**Untested.** A phone, Safari, a real thumb.

**Still wrong.** Sky still fills the top 40%. Bends are gentle, so the turn is mild. Closing in brings a wing to 4 px from the edge. Far scouts are small and sometimes overlap in the mirror.
