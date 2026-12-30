# Speed notes

**Cost, ms a frame, Apple M2, 390 by 844 page.** Wall clock, chip made to finish; the chip alone is about 0.6 less. Phone guess = 2.5 times (the ratio is the lead's estimate).

| pixels to one | high | medium | low | high, phone guess |
|---|---|---|---|---|
| 3 | 8.9 | 7.1 | 5.5 | 22 |
| 2.5 | 6.6 | 6.0 | 4.3 | 16 |
| 2 | 4.8 | 4.3 | 3.2 | 12 |
| 1.5 | 3.4 | 3.0 | 2.5 | 8.5 |
| 1 | 2.3 | 2.1 | 1.8 | 5.8 |

Moments (2, 7, 14.5, 39, 55 s): 9.2, 8.7, 8.5, 9.1, 9.1 at 3; 3.6, 3.7, 3.4, 3.7, 3.6 at 1.6.

Saved by switching off, at 3: 4-sample edges 3.4, ground 2.5, glow 0.7. Blur, rock, rock shadows, ship, sky: 0.2 or less. So no cheaper far blocks.

**HUD:** blurred letter shadows cost about 3 to 4 ms, near the whole scene. Now sharp.

**Before:** scene 4.3 (it drew at 1.8, not 3) plus HUD, about 8; phone guess 20. **After:** about 4 to 4.5; guess 10 to 11.

**A phone gets:** high, 4 samples, 12 taps, about 0.84 million pixels (1.6 to one). Ceiling 1.3 million.

**Pacing:** one mechanism, `Flight.pacer`. Behind the title it times 14 real flight frames and picks level and size. In flight: at most one step, size only (0.64 of the pixels), if a fifth of 3 s of frames are late. Between flights it may drop a level. Never up. Game steps snap to screen refreshes.

**Picture loses:** `speed_sizes_m2.jpg`. Now: barely visible. After the step: small craters and the Earth soften.

**Recorder:** settings, frame times, steadiness, height, hits, gates, 40 s trace; 36 KB at most. See `peregrine/tests/read_flights.md`.

**Untested:** the iPhone; Safari's HUD cost; heat; a real `db`; a phone's own context loss.

**Stutter left:** shooting a slab off a block takes 13 to 33 ms of sums here (`patchBox`, `game.js`, not mine).

**Cut next:** 2-sample edges (0.4 at 1.5), then size 1.3, then glow.
