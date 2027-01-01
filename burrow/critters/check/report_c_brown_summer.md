# Second independent check: coat 9 brown (blue wool), then coat 8 summer (charcoal wool), 31 Dec 2026
Written while working (brown first). Scripts beside this file; numbers and pictures in `9_brown/` and `8_summer/`. New scripts of mine: see the end.

## BROWN (coat 9)
### 1 THERE: PASS (`there.txt`, `repack.txt`)
- 34 cells and 4 close-ups there; cells 34 to 39 empty; 11 600 to 14 300 opaque px a cell; mean brightness 87 to 111 of 255: none black, none empty.
- No pixel with any alpha on the outermost line of an original frame; smallest margin 12 px (cell 11, the seed), next 24 (cell 26).
- Each packed cell nearest to its own frame of all 34 (runner-up at least 1.6 times further), shift 0.00 px, PSNR 32.4 to 33.1 dB, close-ups 33.5 to 33.6.
- Packed again by me from the frames: both webp files byte for byte the same.
### 2 SHAPE AND POSE: PASS (`shape.txt`, `sister.txt`, `feet.txt`, `feet_parts.txt`)
- Alpha of all 38 original frames the same as winter's to the last value (largest difference 0); the packed sheet's and the close-ups' alpha the same as winter's and as coat 1's (0).
- So everything the first checker found about shape, pose and feet holds here. Feet against today's own brown sheet: 26 of 31 cells within 1 px, over 3 px only 16 (+8), 17 (+6), 18 (+8), 19 (+7), 26 (+6), the paws; feet, legs and body 0 to +3. The table is the same as winter's, line for line.
### 3 HAT AND SCARF: PASS (`woolmap.txt`, `wear.txt`, `approved.txt`, `specks.txt`, `look_wool_a.png`)
- Map of the wool = winter's teal and cream pixels, same frame, same pixel (outlines are the same). In all 38 pictures blue wool stands on that map: smallest areas in the original frames hat 942 px (12), scarf 2641 px (23), cream 199 px (0).
- Colour against the proof's tile (wool9.jpg, brown): same places in the front pose 0.7 Lab (hat) and 1.4 (scarf), cream 5.5. Cell by cell: hat 1.3 to 4.5 (worst 11, in the seed's shade), scarf 0.2 to 8.0 (worst 20 and 22: darker in the head's shade, winter's is too). Cream against winter's cream at the same pixels: 0 to 5 % of it off.
- Not wool-coloured: 0.2 to 2.5 % of the wool pixels (median 1.1; worst 12), all of them darker than winter's pixel foretells: wool in the shade beside brown fur instead of white. No other colour.
- Blue where winter has no wool: 43 to 111 px of an original frame, in crumbs of at most 48 px (close-ups up to 394 px, pieces up to 80, at 1024 x 1280): the pom, the sky in the pupils, the scarf's end in the belly fur (5). Nothing else.
- The wool row used is row 9 of WOOLS.md (`wool_row.txt`, `wools_used.txt`): 0.015, 0.055, 0.36. The render's colour curve is AgX, so I could not read the row back from the pixels as plain ratios; the proof's tile is what I compared with.
### 4 COAT: PASS (`coatmap.txt`, `dots.txt`, `bare2.txt`, `pairs_soil_*.png`)
- Part by part (generator's own map of the coat laid on today's cell and on the new one, open fur only): back of head, side of head, face, cheeks, arms, legs, belly, flank, back within 2.4 in colour (a, b) and about 6 in lightness (medians over the cells); ears 3.7 less yellow. Same brown, same grey, same places.
- No black patch that is a marking. Nearly black fur (Lab L under 14) is shade under the scarf: 44 to 197 px a cell in most, 532 / 792 / 838 px in 28 / 29 / 30 (a band of about 70 x 7 px between scarf and rump; winter has the same band in grey), `look_shade.png`.
- Remark, new with a dark coat: the smooth underside without fur shows as a plain brown patch below the belly in the walk (2, 3, 5, 6 most), in 12 and 28 to 30, and between the feet of the front close-ups. By the generator 276 to 676 px a cell against 192 to 452 today (about 1.6 times); winter has the very same patch, white on white. `under_a.png`, `under_b.png`.
### 5 FUR: PASS (`grain5.txt`, `dots.txt`, `fur6_04.png`, `fur6_29.png`)
- Spread of brightness new / today in three bands: head 0.94 / 1.02 / 0.96, body 0.97 / 0.97 / 1.13 (winter: 1.13 / 1.08 / 1.06 and 1.11 / 1.03 / 1.17): finer than winter's against its own today. Worst: 13 (1.37), 29 (1.42), belly of 3 (1.66) and 11 (1.82), long strands.
- Single dots per 1000 px of fur: bright 10.7 -> 16.5, dark 18.3 -> 24.2 (1.5 and 1.3 times; winter's rose 2.3 and 1.2 times and were proved to be strands). By eye at 1:1, 2:1 and 6:1: strands, no speckle.
### 6 CLOSE-UPS: PASS with remarks (`hero_snow_*.png`, `hero2x_*.png`, `closeup_lids.png`, `closeup_edges.png`, `closeup_feet.png`)
- Eyes with both highlights, rims clean; nose, mouth, teeth clean; brim, stitches, fringe, pom clean; fur edge on a light ground without a pale or dark fringe; no seam, no hole.
- front_blink: the lids have a narrow bare rim (3 to 4 px of 1024) and a soft grey sheen above them, as in winter; it reads as a lid.
- The flat strip of leg fur under the feet is the same shape as winter's, but dark here, so it shows more (about 48 x 6 px of 1024 under each foot).
- At the size of the game (134 x 168 device px a cell) hat and scarf stand out clearly on soil and on snow, front, side and back: `gamesize_soil.png`, `gamesize_snow_x3.png`. The bare underside is not seen as a patch at that size.
### 7 THE BUILDER'S NUMBERS AND THE CONTACT SHEET (read after all of the above)
- Feet: the same five cells; 17 is +7 with him, +6 with me (he asks for 3 px in a row, I take the first). Wool: he gives one distance for hat and scarf together, median 6.1, up to 10; mine at the same places 0.7 and 1.4, cell by cell 2.1 and 4.4 (he measures from one mixed reference colour, 36,96,184). Fur: 0.95 (median), 1.01 (standard deviation); mine 0.94 to 1.02 on the head, 0.97 to 1.13 on the body. No verdict of his turns over.
- He does not mention the bare underside, nor the near-black band under the scarf in 28 to 30.
- `check_9_brown.jpg` (1152 x 3652): titled "brown (coat 9)", shows brown in blue wool, all 34 cells with number and name on mid-grey and on soil and the four close-ups on light blue and soil; readable. Made again by me from the sheet handed in: the same bytes.
- The files on the branch (`burrow/critters/sheets/lem_9.webp`, `hero_9.webp`) are the same bytes as the ones checked (sha256 1a08794665f4b792, 508854fa078841a4).
### Doubtful cells, brown
| cells | what | picture | in winter too? |
|---|---|---|---|
| 2, 3, 5, 6 (also 12, 28 to 30 and the front close-ups) | smooth brown underside without fur, 276 to 676 px of the cell; today's cells show it 0.6 times as large | `under_a.png`, `under_b.png` | yes, white on white |
| 28, 29, 30 | near-black band of shade between scarf and rump, 248 to 452 px | `look_shade.png` | yes, grey |
| 16 to 19, 26 | paws 6 to 8 px under today's lowest row (known) | `feet_14_16_17.png`, `feet_18_19_26.png` | the same to the pixel |
| 3, 4, 5 | scarf's end sunk in the belly fur; blue threads show in the pale fur (known) | `look_wool_a.png` | yes, a little fainter |
| close-ups | dark flat strip of fur under the feet (known shape) | `closeup_feet.png` | yes, pale |
**Brown may be handed in as it is: yes.** What is over its limit (paws of five cells) and what is not pretty (bare underside) is the kit's shape, the same in all nine coats; no new render of brown would change it.

## SUMMER (coat 8)
### 1 THERE: PASS (`there.txt`, `repack.txt`, `cells_soil_*.png`, `cells_snow_*.png`)
- 34 cells and 4 close-ups there; cells 34 to 39 empty; 11 611 to 14 344 opaque px a cell; mean brightness about 93 to 114 of 255: none black, none empty. ("finish exit 1" in `lead/after_summer.log` is no failure: packing and contact sheet ended with 0, the builder's measure.py says LOOK.)
- No alpha on the outermost line of any original frame; smallest margin 12 px (cell 11, the seed), next 24 (cell 26).
- Each cell nearest to its own frame of all 34 (runner-up at least 1.9 times further), shift 0.00 px, PSNR 36.9 to 37.5 dB, close-ups 36.6 to 36.8. Packed again by me: both webp files byte for byte the same.
### 2 SHAPE AND POSE: PASS (`shape.txt`, `sister.txt`, `feet.txt`, `feet_parts.txt`)
- Alpha of all 38 original frames, of the packed cells and of the close-ups: largest difference 0 against winter, 0 against coat 1.
- Feet against today's own summer sheet: 26 of 31 cells within 1 px; over 3 px only 16 (+8), 17 (+6), 18 (+8), 19 (+7), 26 (+6), the paws. Table the same as brown's and winter's, line for line.
### 3 HAT AND SCARF: PASS (`woolmap.txt`, `approved.txt`, `charcoal.txt`, `contrast.txt`, `gamesize_*.png`)
- On winter's wool map there is charcoal in all 38 pictures; smallest areas hat 942 px (12), scarf 2641 px (23), cream 199 px (0) of an original frame.
- Against the proof's tile (wool9.jpg, summer): same places in the front pose hat 0.6 Lab, scarf 1.2, cream 3.3. Cell by cell: hat 0.8 to 4.9 (worst 12), scarf 0.7 to 4.5 (worst 20, 22).
- Not wool-coloured: 0.00 to 0.45 % of the wool pixels (median 0.04; worst 12). Cream off: 0 to 5.1 % (worst 12), as in brown.
- Charcoal where winter has no wool: median 23 px a cell, at most 80 (28), the largest single piece 49 px (4): stripe and hat's shade on the forehead, the shade between arm and scarf. Today's cells, which wear no wool, have such pixels too (median 10, up to 133 in 28 to 30, the stripe). No wool colour in a wrong place.
- Does it stand out at the game's size (134 x 168 px a cell)? Yes, by eye in every cell on soil and on snow. Along the edge wool to fur: hat 21 Lab, scarf 31 (medians); brown has 42 and 43, winter 27 and 27. Weakest: hat in 30 (17), scarf in 9 (15). Share of the edge that is lost (under 10): hat 9 %, scarf 6 %; most in 29 (28 % of the hat's edge, where its shade falls on the dark stripe) and 9 (16 % of the scarf's). The cream stripe and the pale pom carry it there. Wool against soil 32, against snow 58.
### 4 COAT: PASS (`coatmap.txt`, `collar.txt`, `collar2.txt`, `rear_vs_today.png`, `pairs_soil_*.png`)
- Same coat as today's summer sheet: grey tinged with buff, the dark stripe from nose to rump (Lab L 25 and 22 on head and back, today 31 and 27), brown ears. Part by part (generator's own map of the coat, open fur only) colour (a, b) within 3 and lightness within 7 of today's, medians over the cells: back of head, side of head, face, cheeks, ears, belly, flank, back, both stripes. Only the arms are lighter, by 7 (in 29 by 17): their mottling lies differently on the rounder arm.
- The chestnut collar is under the scarf: today it covers 4.7 to 12 % of the figure (median 911 px a cell), new 0 to 3.2 % (median 7 px). It shows where the scarf leaves it free: behind the arm in the walk, dig and build cells, and as two orange patches under the scarf in 28 to 30 (3 % of the figure), as in today's cells. Of the skin the generator paints chestnut, 65 to 98 % lies under the wool; the rest is in the shade of scarf and cheek fur (`collar2.txt`). Nothing is missing.
- No bare patch, hole or broken fur except the kit's smooth underside (as in brown, here pale beige and less visible: `under_a.png`).
### 5 FUR: PASS (`grain6.txt`, `dots.txt`, `spp8.txt`, `spp_forehead.png`, `fur6_04.png`, `fur6_11.png`, `fur6_13.png`)
- Spread of brightness new / today in three bands, same places as in winter (winter's wool map): head 1.18 / 1.09 / 1.03, body 1.22 / 1.05 / 1.19 (winter with the same mask: 1.13 / 1.08 / 1.06 and 1.11 / 1.03 / 1.17). Worst: 13 on the forehead (1.87 / 1.55 / 1.55), belly of 3 (1.75) and 11 (1.92). (`grain5.txt` with its colour mask reads higher, up to 3.6: it takes the shaded fur beside the charcoal for open fur; I do not use it for this coat.)
- Because 13 stood out, I rendered it again with 256 samples (4 minutes): on the forehead the grain is 0.97 of the many-sample picture in the frame and 0.94 in the packed cell; it grows with more samples, so it is hair. Whole open fur 0.94 and 0.95. Today's summer front the same way: 0.80 and 0.87; its sampling error is 4.5 of 255 in the frame and 4.8 packed, the new one's 3.8 and 4.1: the new sheet is the LESS noisy one, as in winter.
- Single dots per 1000 px of fur: bright 9.0 -> 16.1, dark 17.0 -> 28.1, as in brown; nearly black fur 107 px a cell (today 124). By eye at 1:1, 2:1 and 6:1: strands, no speckle.
### 6 CLOSE-UPS: PASS with remarks (`hero_snow_0.png`, `hero_soil_2.png`, `hero2x_*.png`, `closeup_lids.png`, `closeup_edges.png`, `closeup_feet.png`)
- Looked at all four at 640 x 800 and at 2:1, eyes, shut eyes, mouth, brim, stitches, scarf, paws and edges at 4:1 beside winter: eyes with both highlights, rims clean, shut lids a clean grey-brown arc, nose, mouth and teeth clean, ribs and stitches clear in charcoal, pom of pale and dark yarn, no seam, no hole, no hard edge that winter does not have. Fur edge on light ground without a pale or dark fringe. Under the scarf a thin line of dark chestnut, the collar in shade: right, not a black patch.
- The bare rim of the lids, the smooth band on the inner lower lids and the flat strip under the feet are as in winter; the strip is grey here, a little darker than winter's.
- Between front and front_blink and between wave and wave_1 hat, scarf, nose and mouth stand still (shift 0 px), the hairs are drawn anew: in the belly 11.5 and 14.1 of 255 on average in the cells (brown 12.3 and 16.5, winter 8 to 10). The darker the coat, the more the fur shimmers at a blink; no fault of these coats, but it can be seen a little sooner than in winter.
### 7 THE BUILDER'S NUMBERS AND THE CONTACT SHEET (read after points 1 to 6 were measured)
- Feet: the same five cells; 17 +7 with him, +6 with me (as in brown). Wool: he says PASS "weak: confirm by eye", median 1.8 from one mixed reference colour; mine 0.6 and 1.2 at the same places, confirmed by winter's map and by eye. Fur: he says LOOK (median 1.08, cells 4 and 13 at 1.30, his limit); mine 1.18 / 1.09 / 1.03 on the head with 13 worst too, and the 256-sample picture says hair. His LOOK can be closed as PASS.
- He does not mention the bare underside.
- `check_8_summer.jpg` (1152 x 3652): titled "summer (coat 8)", shows summer in charcoal wool, 34 cells with number and name on mid-grey and on soil, four close-ups on light blue and soil; readable. Made again from the sheet: the same bytes. The branch holds the same files (lem_8 8569b7210db38eca, hero_8 cfd1a05fad1d0843, both contact sheets the same as in `sheets/`).
### Doubtful cells, summer
| cells | what | picture | in winter too? |
|---|---|---|---|
| 29, 30, 9 | weakest contrast of the wool: hat 18 (29) and 17 (30), scarf 15 (9) Lab from the fur; 28 % of the hat's edge in 29 falls on its own shade over the dark stripe. Still reads by eye: cream stripe, pale pom | `gamesize_snow_x3.png`, `contrast.txt` | no (29: 22) |
| 13 | roughest forehead (1.87 times today); hair, proved with 256 samples | `spp_forehead.png` | less (1.24) |
| 3, 5 | end of the long scarf tail sunk in the belly fur, a thin dark line stands alone (known; darker here than in winter) | `under_a.png` | yes |
| 2, 3, 5, 6, 28 to 30, front close-ups | smooth beige underside without fur | `under_a.png` | yes, white on white |
| 16 to 19, 26 | paws 6 to 8 px under today's lowest row (known) | `feet_14_16_17.png`, `feet_18_19_26.png` | the same to the pixel |
**Summer may be handed in as it is: yes.** Nothing wrong is summer's own; what is over a limit (paws of five cells) or not pretty (bare underside) is the kit's shape in all nine coats.

## My scripts (new, beside the first checker's; his scripts, report and winter folder are unchanged)
shape (outline against winter and coat 1), woolmap (winter's wool pixels as the map), charcoal (summer: wool colour in wrong places, against today), contrast and gamesize (wool against fur and ground at the phone's size), coatmap, collar, collar2 (coat part by part; summer's chestnut), grain6 (grain5 with winter's wool map, the same places for every coat), dots (single dots for dark coats; speckle.py throws dark fur away), bare2 (underside without fur roots, from the generator), look and under (crops beside winter), spp8 (32 against 256 samples). `bare.py` was a first try at bare patches and is not used for any verdict. Renders of mine: `summer_front_spp256.png`, `today_summer_spp32.png`, `today_summer_spp256.png`.

## Not checked
The sheets in the running game or on a phone; the cycles in motion (stills and numbers only); 256 samples on any cell but 13 of summer, and on none of brown; close-ups front_blink and wave_1 on soil only in the contact sheet; colours on a phone's screen.
