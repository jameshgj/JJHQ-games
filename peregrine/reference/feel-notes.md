# Feel round

**Cause.** Not mainly the thumb. The ship rode every lump of the ground at 72 m/s, up and down at up to 35 m/s; nose and picture followed.

| resting thumb, worst case | before | after |
|---|---|---|
| pitch, deg/s rms | 63.9 | 0.18 |
| roll, deg/s rms | 2.1 | 0.06 |
| ship's jump on screen, px | 8.2 | 0.04 |
| horizon roll, deg/s rms | 0.09 | 0.15 |
| flick, 90% there (60 fps) | 0.77 s | 0.75 s |

Drift between frame rates: 0.19 m at most.

**Filters (seconds).** Height line averaged over about 130 m. Thumb: 0.34 m of play (2 px), then 0.045 across, 0.06 up. Sideways speed 0.125, climb 0.15, bank inputs 0.05 into a critically damped spring (9.7 rad/s), pitch 0.14, yaw 0.10. Camera, critically damped, rad/s: across 9, height 8, lean 3.6 (12% of bank).

**Cameras** (behind / above / tilt / view): A 52/14/-6/76. B 34/7/+2.5/80, default. C 25/4.6/+4.5/86. B keeps the way ahead readable; C covers more of it. In B and C the view widens and the camera drops when low.

**Ground.** Dust from about 9 m, strong by 4. Ring on the ground: blue, amber, red. Height bar, red below 4 m. PULL UP: 0.53 to 0.58 s before touching in test dives, because the sink quickens. Cushion below about 4 m, looking 0.9 s ahead; a quick downward drag overrides it.

**Tests changed.** Chase: pillar run at 8 m (was 14), belly dive asks 10 m down (was 6). Enemy: nearest centre 7 m (was 8), plus a new 1 m hull-to-hull rule (measured 2.1). NaN: old limits now run in camera A; new check for B.

**Untested.** A real thumb, a real phone, the dust's cost on a phone. A and C were compared in stills only.

**Still wrong.** Black sky fills nearly half the picture. The camera cannot turn into a bend. The ship covers part of a gap just before it. Dust looks smeared near the lens.
