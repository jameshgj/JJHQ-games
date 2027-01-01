#!/usr/bin/env bash
# the second checker's own scripts (round2/check), run again on the ground as it is now; they read the level's folder
T=/home/claude/studio/burrow/levels11-tools/13/tables; cd /home/claude/work/out/L13/check2
{ echo "== replays R1 to R10 (first checker)"; node replays.mjs; echo; echo "== the two faults of the second check, N1 and N2"; node k2-over.mjs | grep -A2 null; } > $T/ind_replays.txt 2>&1
node over1.mjs > $T/ind_over_the_guard.txt 2>&1
node k5-realslip.mjs > $T/ind_slips.txt 2>&1
node m9-two.mjs 330 3 > $T/ind_two_builds.txt 2>&1
for g in 400 300; do node h1-hollow.mjs $g; done > $T/ind_hollow.txt 2>&1
node c5b.mjs 5000 81 > $T/ind_random_with_guard.txt 2>&1
node r1-random.mjs noguard+ 15000 71 > $T/ind_random_noguard_near_hole.txt 2>&1
node r1-random.mjs noguard 15000 72 > $T/ind_random_noguard.txt 2>&1
node r1-random.mjs nostair+ 5000 82 > $T/ind_random_no_stair_on_stair.txt 2>&1
echo DONE > $T/ind_done.txt
