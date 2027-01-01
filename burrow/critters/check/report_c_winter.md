# Independent check of coat 7 winter (teal wool), 31 Dec 2026
Scripts beside this file take any coat number: `./one.sh python3 <script>.py <coat>` (one.sh: nice 19, one thread, one at a time). Numbers and pictures in `7_winter/`.
Order: contact, zoom, there, repack, labels_cache (once, for all coats), pose, pose2, crumbs, sister, feet, feet_look, feet_parts, size, wear, approved, specks, grain5, speckle, heroes, cycles, swap, ingame. The wool's hue in degrees is the second argument of specks, grain5 and speckle (189 teal; grain5 takes -1 for charcoal) and `--hue` for cycles; wear and approved take it from wool9.jpg. pose2 needs a pale coat; for the others sister.py does the same work (same outline = same pose).
Points 1 to 6 were written before the builder's `measure.py` and its output were opened; the sampling-noise and single-dot tests of point 5, the shape against coat 1 and point 7 came after.

## 1 THERE: PASS
`there.txt`, `repack.txt`, `cells_soil_*.png`, `cells_snow_*.png`
- 34 cells and 4 close-ups there; cells 34 to 39 empty; 11 600 to 14 300 opaque px a cell, mean brightness 137 to 147: none black, none empty.
- No pixel with any alpha on the outermost line of any original frame. Smallest margin 12 px of 384 (cell 11 float, the seed), next 24 px (cell 26, the twig).
- Each cell is nearest to its own frame of all 34 (runner-up at least 1.7 times further); shift 0.00 px; PSNR 34 to 35 dB, close-ups 35.5 to 35.7 dB.
- I packed the frames again with my own few lines: both webp files come out byte for byte the same.
- The kit used is the branch's (all six files the same as origin/studio); wool row used = WOOLS.md row 7.

## 2 SAME POSE: PASS
`pairs_soil_*.png` (all 31 pairs looked at), `pose.txt`, `pose2.txt`, `crumbs.txt`
- Same pose, same way round in every cell 0 to 30.
- In numbers: the paws and feet seen in each cell fit the pose its number asks for best of all poses, in all 31 of today's cells and all 34 new ones; no cell fits better mirrored; both eyes stand where the pose puts them; the crumbs of 16/18 and 20/22 (same pose) are those of the right cell.

## 3 HAT AND SCARF: PASS
`wear.txt`, `approved.txt`, `approved_vs_new.png`, `specks.txt`
- Hat 5.4 to 17.8 % and scarf 10.9 to 16.9 % of the figure in every one of the 38 pictures.
- Colour against wool9.jpg, same places: hat Lab distance 1.0, scarf 1.9, cream 4.0. In the cells: hat 0.8 to 3.4 (cell 11: 7.3, in the seed's shade), scarf 1.5 to 9.0 (darker where it lies in shade).
- No other colour: the only odd pixels (at most 11 a cell) are white fur in blue shade.
- No hole through the figure but the gaps between limbs, between the seed's hairs, and 2 to 4 px between the brim's tip and the brow (0, 1, 2, 6, 7); loose pieces are whisker ends and crumbs.
- Doubtful, all of them the same in the approved coat 1 picture: see the list below.

## 4 FEET: MISS by the letter in 5 cells (paws only), feet and body PASS
`feet.txt`, `feet_parts.txt`, `feet_16_17_18.png`, `feet_19_26_14.png`, `ingame_zoom1_x3.png`, `ingame_zoom2.png`
- Lowest opaque row (alpha 128 and over), new minus today: 26 of 31 cells within 1 px (14 land +1, 9 to 11 in the air -1).
- Over the limit: 16 digc_0 +8, 17 digc_1 +6, 18 digc_2 +8, 19 digc_3 +7, 26 buildc_2 +6. What is lower is the PAWS (near and far), no scarf, no crumb.
- The feet and the body stand where they stood: lowest row in the picture with the paws' columns left out -1 to +2 px in all 31 cells; by the generator's own body feet and legs -1 to +1, the body's lower edge +1 to +3.
- In the air: 9, 10, 11 (12 hangs on the wall): within the limit as well, so nothing had to be left out.
- In the game a cell is drawn at 0.175 of its size on a 390 x 844 phone (0.161 to 0.193 on others): 8 px are 1.4 points, 2.9 when zoomed in at 2.05. The paws lie on the ground just in front of the critter; it reads as digging and setting down. No harm.

## 5 FUR: PASS (what grain there is, is hair)
`grain5.txt`, `grain3.txt`, `grain_patches_a.png`, `fur6_04.png`, `fur6_13.png`, `fur6_29.png`, `fur6_03.png`, `spp.txt`, `spp_crops.png`, `spp_difference_x4.png`
- Like with like, both sheets at quality 88, the same places of the animal, open fur only (8 px clear of wool and its shade): local spread of brightness, new / today, median over the cells: head 1.13 (finer than 0.7 px), 1.08 (0.7 to 1.4 px), 1.06 (1.4 to 2.8 px); body 1.11, 1.03, 1.17. In plain figures 1.8 -> 2.0 of 255. Middle of the near cheek, 20 side cells: 1.03, 0.98, 0.90.
- Rougher than that in single cells: belly of 3, 4, 5 (1.3 to 2.0 times: long hair in streaks beside the scarf's tail), nape of 29 (1.4 to 1.5), forehead of 13 (1.2 to 1.6). By eye at 1:1 and 6:1 this is strands of hair, not noise; the fur looks as clean as today's.
- One frame again with 256 samples instead of 32 (front, 8 minutes), and today's own front the same way (`sppnoise.txt`): with many samples the grain does not go away, it gets a little stronger (32 against 256 samples: 0.97 in the frame, 0.94 in the packed cell; today's 0.90 and 0.95). The sampling error itself (difference of the two pictures, finer than 1.4 px) is 2.9 of 255 in the new frame against 3.3 in today's, and 3.2 against 3.6 once packed: the new sheet is the LESS noisy one. It puts some single strands in other places, it adds no noise to be seen. The grain is hair. The nape of 29, the roughest place, the same way (`spp_nape.png`): the same strands stand there with 256 samples, only crisper (0.89 and 0.93; error 4.2).
- Single dots (`speckle.txt`): bright 2.2 -> 5.0 and dark 9.3 -> 11.3 per 1000 px of fur; with 256 samples there are more of them, not fewer (13.0 against 9.3): glints on strands, not noise.

## 6 CLOSE-UPS AND CYCLES: PASS with remarks
`hero_snow_*.png`, `hero_soil_*.png`, `hero2x_*.png`, `closeup_*.png`, `cycles.txt`, `cycle_*.png`
- Close-ups: eyes clean and alive, both highlights in place; mouth and teeth clean; stitches read as knitting, ribbed brim, fringe; no seam, no hole. Pupils carry a faint regular dot pattern (sd 1 to 2 of 255 in the original, 0.8 in the sheet): not visible at 1:1.
- Remark: a hard flat edge under the feet in all four close-ups: the leg's fur is pressed onto the ground plane and ends in a straight line with a pale square block under the toes, and the round heel shows bare and pink below it (`closeup_feet_front.png`, about 28 x 6 px of 640 x 800 under each foot). The same is in today's cells and in the approved hero.jpg; it is not on the list of accepted things.
- Cycles: hat against the near eye moves 2.5 x 1.4 px over the walk, 3.0 x 1.6 dig, 2.1 x 1.3 tunnel; 9.5 x 0.8 in the build, where the head itself nods 24 degrees. The head's steps from cell to cell: walk 1.3 to 2.9 px (today 0.9 to 2.5), dig 4.8 to 5.4 (5.6), tunnel 2.3 to 3.6 (3.2 to 3.9), build 7.5 to 32 (6.9 to 34). Scarf's ring steady to 1 px at both ends in the walk. Nothing jumps but what the pose moves.
- The pairs the opening switches between (`swap.txt`, `swap_difference.png`): between front and front_blink, wave and wave_1, hat, scarf, nose and mouth stand still to the pixel, but every hair is drawn anew, so the fur shimmers at each blink and each wave (belly 12 to 13 of 255 on average in the close-ups, 8 to 10 in the cells; today's front and wave 8). It is how the kit sows the hair, the same in all coats.
- What does change from cell to cell: the end of the long scarf tail sinks into the belly fur in walk cells 3, 4, 5 (`tail_end.txt`: 0 to 13 px of teal left, against 43 to 103 in 0, 1, 2, 6, 7), and the tails are 1.4 times longer in 27 than in 24 to 26 (the kit shortens them while it works).

## 7 THE BUILDER'S NUMBERS (read after all of the above was written; `blind.txt`)
Where they differ from mine:
- Feet: the same five cells; 17 is +7 with him and +6 with me (he asks for 3 px in a row, I take the first). His column "body alone" is the largest connected piece, paws included: it equals "all" in every cell, so it cannot tell a paw from a foot. `feet_parts.txt` does.
- Wool colour: he takes one distance for hat and scarf together (median 6.8, up to 12), mine are apart and at the same places (1.0 and 1.9).
- Fur: median 1.05, worst 1.25 (13); mine 1.13 / 1.08 / 1.06 in three bands, the same cells worst (13, 29, 28).
All his PASS lines come out right for winter, but three rest on something that would not see the fault. I spoiled copies of the sheet and ran his script on them:
- THERE stays PASS with cells 2 and 24 changed places, and with cell 4 moved 12 px sideways: he never compares the sheet with the frames, nor any pose with today's.
- WOOL stays PASS with half of cell 13's hat cut away (his limit is a fifth of the usual pixel count), with a red patch on a cheek (no other colour is looked for), and with all the wool at 0.45 of its brightness (only hue is judged; the distance, 33, is printed and not judged).
- FUR does see heavy speckle (ratio 1.83). But its PASS was reached by changing the yardstick after a LOOK (PROGRESS.md): the reference to quality 88 (right) and the statistic from standard deviation to median. By his own limits (1.10 and 1.30) the standard deviation against quality 88 would still say LOOK (1.129, worst 1.36 in 29). The PASS is right, for a reason his script does not hold: the 256-sample pictures.

## Shape against coat 1 (`sister.txt`)
The outline (alpha) of all 34 cells and 4 close-ups is the same to the last value as in coat 1's new sheet (`sister/lem_1.webp`). So the paws, the cut round the ear, the scarf's tails and the feet are the kit's at look 1.3, the same in all nine coats; rendering winter again cures none of them.

## Doubtful cells
| cells | what | picture | also in the approved coat 1? |
|---|---|---|---|
| 16, 17, 18, 19, 26 | paws 6 to 8 px under today's lowest row, 8 to 10 px under the ground line | `feet_16_17_18.png`, `feet_19_26_14.png`, `ingame_zoom2.png` | yes |
| 28 | seen from behind the hat is cut open round the near ear: a gap of about 11 x 19 px with fur and a dark slit in it; shown for 0.08 s in the game | `look_exitA_ear.png`, `look_exitA_cell.png` | yes |
| 3, 4, 5 | the end of the long scarf tail is sunk in the belly fur; in 3 a thin teal line stands alone on the belly | `look_3.png`, `fur6_03.png` | yes |
| 0, 1, 7 | nearly black patch between scarf, tail and paw (35 to 60 px of a cell): deep shade on fur, not a hole | `look_0_1_7.png` | same shape |
| 16 to 19, 24, 25 | a few pale dots in the scarf's ring: stitches of the tail's pale stripe coming through (2 to 9 px of the original each) | `look_specks.png` | yes |
| 12 | the eye's highlight sits half on the fur at the eye's edge; today's cell has the same | `look_12_vs_today.png` | yes |
| 27 | tails 1.4 times longer than in 24 to 26 of the same cycle | `cycle_build.png` | yes |
| all four close-ups | hard flat edge and pale square block under the feet | `closeup_feet_front.png` | yes |

## Verdict
Winter may be handed in as it is. The one thing over its limit is the paws in 16 to 19 and 26; feet and body stand right, it does no harm in the game, it is the approved shape and the same in coat 1, and no new render of winter would change it. The lead must accept it or change the kit for all nine coats (arms about 1.4 units higher in the dig cycle and in the build's setting down).

## Not checked
The sheet running in the game itself or on a phone (the in-game pictures are my own composites); the cycles in motion (looked at as stills and in numbers); more samples on other cells than 13 and 29, or on a close-up; coats 8 and 9; `check_7_winter.jpg`.
