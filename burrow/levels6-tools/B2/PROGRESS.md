# Step 2b: levels 9, 10 (deadly drop back)
done: Level 9 (long-way-round), installed and checked. Stopped after it (token limit in the brief).
NOT done: Level 10 (home-before-dark) is untouched: still helper B's shallow hollow.
next: Level 10.

## Level 9 report
Shape (gen9.py builds it): deadly shaft back (x 14..54, open to y 640), inner wall lined with ice; low snow roof
(underside y 330) over x 14..150; burrow 134->160; lip 82->54; small pool 196..256 -> 236..276; ice step on the far bank
top 346; tunnel wall 330..368 -> 356..394, 22 high, ice down to y 339; spawn.every 1.5 -> 0.9.
a shaft open, lip in view. b no taps: first death 3.67 s after first out (water).
c Build at x 196: Guard on 1st back x 56..158: 10; 2nd: 9; 3rd: 8; 4th: 7 (lost).
  NOT met right of the burrow (x > 158): the guard also turns newcomers to the shaft; a second Guard saves 9-10.
  Build at x 231..235: Guard on 3rd back gives 7; at 233..235 the level passes (8) with no Guard.
d wrong first guard on lemming 0: second Guard, Build, then release: 10.
e sweep: tunnel/slant lose nothing; Build lost only at x 236..241 (last step before the water).
solution 10 home, 79.829 s (sim.mjs); longest safe fall 110. solve 8000 sims: no win without a Guard.
fuzz 13, 59, 71: 0 failed. 17: 1 failed (seed 1700358): the check's own attribution (lemming 4's cut charged to 8).
rulesfault_shape/: an earlier shape where seed 5900532 spends a tunnel that removes nothing (rules edge).
Level 10 hints: same three traps will apply (burrow near water; 4+ returners, spawn.every ~0.9; a second Build can
bridge the shaft and stand in for the Guard: skip.mjs measures it).
DONE
