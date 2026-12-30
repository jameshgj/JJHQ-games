# Level round (round 3), the helper's own notes

Written by the level helper on 2026-12-29. What the game chat checked itself is in `../STATUS.md` (round 3); the rest is the helper's claim. The canyon numbers are for a mock-up switch that is off.


**Canyons** (mock-up, switch `window.__canyon(n)`, off). Sky / wall / clear floor / floor in shadow:
- 0 today: 47% / 87 m / 9.6 wingspans / 9%
- 1 taller: 45% / 136 m / 9.5 / 14%
- 2 tall and close: 42% / about 150 m / 3.6 / 64%

Pick: the last, with about 80 m of floor at the fights and a higher Sun. Its heaped sides are steeper than Hadley Rille. The horizon sits mid-screen, so rock alone cannot do it: 6 degrees of down-tilt gives 41, 39 and 36% (counted, not drawn).

**Timetable** (level now 5,480 m, 76.7 s)
- 2.8 s: two head-on, up over the rim
- 16 s: two low, crossing over
- 21.5 s: three, split-S (guns from 27.5)
- 37 s: three, pass, Immelmann, gun runs from about 50
- 62 s: two from behind, gun runs

Nobody about for 6.6 s and 4.6 s before the gaps. The third narrowing moved from 3,820 to 3,420 m and one rock group from 3,530 to 3,600.

**patchBox.** Runs once per slab (four a block). Before: 10.7 ms median, 12.8 worst, in one frame. After: worst repeatable 4.3 (the last slab), 3.2 in a following frame. Lone spikes of 6 to 10 ms come with or without it, on a shared machine.

**Aim help.** Within 9 degrees of the ring, bolts lean at most 4.5; the ring turns amber. Hit rate 10% to 25%; scouts down in 3 s: 0 of 12 to 11 of 12. The thumb's gains were tuned with help off.

**Tests changed.** Enemy: whole level, new order, overlap and quiet checks. Chase and feel: enemies off in rock and steadiness scenes. Chase and rock: longer autopilot run. New: aim, level.

**Untested.** A phone, real fingers, sound, `patchBox` on a phone, enemies in the taller canyons.

**Still wrong**
- Sky still fills nearly half.
- Head-on scouts are specks until the last second.
- Shields are often gone by the second gap, and nothing gives them back.
- Scouts look dark from below.
