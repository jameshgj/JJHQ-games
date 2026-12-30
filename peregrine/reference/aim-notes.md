# Targeting, the lock and the gun modes (round 4), the helper's own notes

Written by the targeting helper on 2026-12-30 after a restart had cut it off. Measured in the canyon of round 3 with the old camera and steering. What the game chat checked itself is in `../STATUS.md`; the rest is the helper's claim.


Three seeds, averaged. Front: scout-seconds within 450 m and 40 degrees of the nose. Zone: in one fixed box, the same before and after.

| before | down of 12 | hits taken | front s | zone s |
|---|---|---|---|---|
| casual | 0, 0, 0 (one flight lost) | 1.7 | 47.8 | 20.0 |
| skilled | 1, 3, 4 | 2.7 | 51.5 | 28.2 |

| after | down | hits taken | front | zone |
|---|---|---|---|---|
| casual ALWAYS | 9, 10, 9 | 0.7 | 46.2 | 18.7 |
| casual ON LOCK | 10, 11, 9 | 1.7 | 46.4 | 20.3 |
| skilled ALWAYS | 10, 10, 11 | 0.7 | 41.2 | 19.3 |
| skilled ON LOCK | 11, 11, 11 | 1.0 | 41.9 | 19.3 |

Seconds in front did not rise: scouts die sooner. Six seeds: casual ON LOCK takes 2.3 (1.5 before). Never turning still gets 5 to 8 (2 or 3 before; target almost none): head-on scouts enter any generous zone.

**Lock.** Oval, 12 degrees aside, 8 below, 16 above, at most 38 m aside, 14 to 450 m, rock blocks it. Locks in 0.2 to 0.4 s, holds 0.5 s.

**Encounters.** Head-on and low: 70 m/s, not 110; wider spacing; down the side you are not on; about 2.5 s from 450 to 100 m. Drop: the third comes out ahead of you. Pass: one Immelmann ahead of you, two behind. Rear: quicker overshoot.

**Damage.** 10 points, 0.6 a bolt: 17 hits, 1.8 s from lock at 300 m.

**Guns.** ALWAYS, or ON LOCK (scouts, then rock in the path within 250 m). `localStorage` `peregrine.guns`; `#guns=` wins.

**Tests.** New: `guns_test`, `table`, `aim_table`. Rewritten: `aim_test`, `level_test`. `thumb_pilot`: casual. `enemy_test`: lock off for flying and gun runs, new move orders, no gun run for pass2, nearest pass 32 m (was 30).

**Last run.** Two failed, not re-run: `recorder_test` (0.7 touch events a second, needs 1; frames took 470 ms) and `touch_test` (arrow key moved 0.2 m, needs 2). Perhaps the busy machine; unproven. The rest passed.

**Untested.** Real thumb, phone, sound, frame cost, the new steering.

**Still hard.** Second scout of a pair; about 17 s with scouts only behind; steering lag.
