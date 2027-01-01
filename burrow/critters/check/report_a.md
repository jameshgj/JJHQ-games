<!-- Queue job KA, first check (Opus helper that did not bake), 31 Dec 2026, 12:23 to 12:49. The pictures and scripts it names were not pushed. Its cure for the blink (fault 2) is no longer needed: the page does it since step 4g. -->

# Check of coats 1 asnow, 2 smallcap, 3 longcape (look 1.3), by the checker, 31 Dec 2026

The shape (alpha) of all 34 cells and of the close-ups is the same in the three coats, pixel for pixel. A fault of shape is therefore in all three,
and very likely in the six coats of the other two chats, which use the same kit.

| point | asnow | smallcap | longcape | in short |
|---|---|---|---|---|
| 1 cells there, whole, right pose | PASS | PASS | PASS | nearest thing to an edge: the dandelion, 8 px (today 22) |
| 2 hat and scarf in the coat's wool | PASS | PASS | PASS | least hat 735 px, least scarf 1171 px |
| 3 feet where they stand today | PASS | PASS | PASS | feet within 0.5 px up/down, 1.0 px left/right; but the HANDS hang 6 to 9 rows lower in 5 cells (fault 3) |
| 4 fur no noisier | PASS | PASS | PASS | grain 0.99, 1.05, 1.01 of today's |
| 5 close-ups | FAIL on the swap | FAIL on the swap | FAIL on the swap | the pictures are good; between the two of a pair all the fur re-grows (fault 2) |
| 6 jobs.webp | PASS | (made from asnow) | (made from asnow) | |
| 7 contact sheets, packing | PASS | PASS | PASS | packed again: 7 files byte for byte the same; contact sheets pixel for pixel |
| 8 in the game | PASS | PASS | PASS | one blemish a player can see in the walk (fault 1) |

## Numbers
1. Margins at alpha > 0: cells 8 px or more on every side (next after the dandelion: the twig, 16). Close-ups 101 px or more. Cells 34 to 39: alpha 0. No black cell
   (at most 6.7 % near-black pixels, longcape's dark back). digc_0/digc_2 and tunnel_0/tunnel_2 are the same pose with other crumbs, as in today's sheet.
   Pose: all 31 seen beside today's at 3x, and in 30 of 30 cells with open eyes the eye's spark lies at the eye the pose calls for. An outline comparison with today's cells was
   too weak to use (own cell nearest in 20 of 31, the rest lose by 0.018 or less: the round bodies are too alike). See-through specks: 3 to 8 px in 7 cells, and between the dandelion's hairs (today 5 to 17 px in 4 cells).
2. Median of the main wool over the cells, hat / scarf: asnow (200,68,63) / (151,30,28); smallcap (220,161,182) / (190,117,148); longcape (213,213,213) / (184,186,187).
   Against the nine-wools proof the main wool differs by at most 7 levels. Stripes: 118 px or more on the scarf, 141 or more on the hat, dark in longcape, cream in the others. Table: p2_wool.txt.
3. Opaque = alpha > 40, at least two pixels in the row. Lowest row, new minus today (same in all coats): +1 in every cell, except climb 0, land +2 (the bare belly), **digc_0 +9, digc_1 +6,
   digc_2 +9, digc_3 +7, buildc_2 +6** (hands). In the air, left out: fall -1, fall2 -1, float -1 (falling, drifting) and climb 0 (on a wall; the game never draws it).
   The feet themselves, from the generator's own shapes for looks 1.3 and 1.0: +0.5 px in every standing cell, left to right -1.0 to +0.4 px. Table: p3_table.txt.
   Decision: the plan's wording (lowest row within 3) is broken in those 5 cells; the brief says to measure the foot then, and the foot passes. The hands are listed as a fault.
4. Same spots of the head, same grey ground, RMS of brightness minus its blur: pixel grain new/today asnow 5.96/6.01, smallcap 5.86/5.60, longcape 5.32/5.25; strands 9.58/9.90, 9.05/8.89,
   9.04/9.36. Worst single cell 1.42 (longcape buildc_1, 258 px). Five cells had too little clean fur in common (guard, front, wave, exitB, exitC). Belly, not spot for spot: 0.98, 0.99, 0.91.
   Walk, change of the head's fur from cell to cell: asnow 11.3 against 9.6 today, smallcap 11.2 against 9.4 (about 18 % livelier), longcape 9.4 against 12.7. Brightness jumps at most 1.7 levels (today up to 5.2).
   New jump: the scarf's red end comes and goes (wool pixels low on the belly, asnow, walk_0 to 7: 69 104 47 16 10 11 71 107).
5. Swap front/front_blink: outside the eyes 7178, 6939, 6843 px change by more than 24 levels; the belly by 14 on average. wave/wave_1: the belly by 11 to 12. Wool and hands hold
   still (2 to 5 levels); so do the nose, and the open eyes in the wave pair (black in the difference picture). Outline away from the arm: 170 and 74 px. Eyes, mouth, teeth, stitches, ears, paws, edges of the wool: clean; no seam, no hole, no fur through the wool.
6. Order guard, dig, tunnel, slant, climb, glide, build. Nothing touches an edge at alpha > 40 (today's slant does, 9 px); only faint whisker ends reach it, as today. Readable at 48 px, better than today's thanks to the red. The twig in `build` is dark
   on the dark button as today, and the scarf hides a little more of it.
8. A copy of the game with the new sheets ran the ten levels' own demos at 390 x 844, 2x: no page error. Looked at 38 moments beside today's at zoom 2.05 and 3.2, and all 102 cells at phone size on snow and soil.
   WebP packing loses 2.6 to 4.2 levels of colour, alpha nothing.

## Faults, worst first (all in all three coats unless said)
1. **Walk, cells 2 to 6: the front end of the scarf sinks into the belly fur.** asnow and smallcap: red or pink streaks in the fur, like a scratch; clearest in walk_3, a line 3 x 12 px at x 148 to 151, y 254 to 265,
   and walk_4. longcape: the tail only looks cut short. Seen from 3x; also in the proof (poses_1.3, cells 3 and 4). Player: about 1 x 4 device px at zoom 1, 3 x 13 at the greatest zoom, coming and going each stride.
   Cause: `wool.py`, the walk's flutter (`flut`) pushes the tail's end back 2.2 units, into the body it hangs 2.5 units in front of. Cure, tried on asnow walk_2 to 5: no flutter for the front tail (a0 = -0.30);
   the tail is whole (pics/cure.png). Eight walk cells a coat, about 17 s each.
2. **Close-ups: at the blink and at each wave the whole coat re-grows.** New, not in the proof (it shows no pair). Full size, the opening's 300 CSS px: the fur shimmers. Cause: the hair roots are drawn from the mesh's triangle list, which
   changes with the pose. Cure without rendering, tried: take only the eyes from front_blink onto front (scripts/cure_join.py): 0 px change outside them, no seam seen. For wave_1 my mask did not work
   (first try left a faint pink mark, second took nothing): it needs a mask drawn round both places of the arm.
3. **digc_0 to 3 and buildc_2: the hands hang 5 to 8 px under the feet** (hands down to 283.7 to 286.5, feet 278.5; today's hands stop at 277 to 278). In the proof too. Player: 3 device px at zoom 1, 9 at the greatest; when
   digging it reads as paws in the earth, on a step they overlap the step. Cause: the rounder body has its shoulders 10 to 11 px lower, the arm targets are the old ones. Cure tried: dig targets up 1.5 units, 286 -> 280 and
   284 -> 280. buildc_2 not cured by the same (283 -> 282); it needs a shorter reach.
4. Tail through the arm: digc_0, digc_2 (bits of wool both sides of the forearm), buildc_3 (through the hand). In the proof. Seen at 3x, not at play size.
5. Tail crumpled on the ground: land, digc_0 to 3 (front tail). In the proof. Not at play size.
6. float: a dark crumb, about 4 x 2 px, just under the left eye (about x 126, y 180); today's has none. One-pixel cream stitches through the scarf in digc_*, buildc_1, buildc_2. Not at play size.
Ugly, but the chosen look: in the close-ups the feet's fur is cut flat at the ground, with bare soles below and a bald arch between the legs; today's cells have it too, but the opening will show it large. In `float` the dandelion
stands about 33 px left of the middle (today about 17, read off the 3x picture) and its stem crosses the ear.
For the page builder: the bobble's top is about 34 units above the feet (31 before): the builder's badge (centre 38, radius 5.2) just meets it.

## Not checked
The 2.6 page itself (opening, jump for joy, end row): not on this machine, so joy, wave_1, front_blink and the close-ups were judged as pictures and by the swap only. No real phone. The levels' demos were photographed at chosen
moments, not watched whole. Coats 2 and 3 close-ups: whole at 1:1, face and body at 1.5x; the hats not enlarged. The cures were tried on asnow only (the join on all three). Coats 4 to 9: not mine.
Pictures: check/pics (a_* asnow beside today's, b_* the other two, h_* and hz_* close-ups, play* the game, cure, join2). Scripts: check/scripts, check/play.

DONE
