<!-- Header by the lead of job KB. -->
*This is the report of the Opus helper who checked the three coats and did not build them, word for word. The pictures and
scripts it names stayed on that machine, apart from `kit_points_4_5_6.jpg` and `walk_film_4_5_6.webp` beside this file. Two
things have moved on since it was written: the page now ends the close-up at row 684, which hides the strip at the feet
(step 4g); and the page draws at most two device pixels to a CSS pixel, so its remark on the close-ups' sharpness does not
matter (they are enlarged 1.1 times). Its "not checked: the game itself" was done afterwards: `in_page_4_5_6.jpg`.*

# Check of the new critter sheets: coats 4 (rusty, mustard), 5 (golden, purple) and 6 (palebib, green), 31 Dec 2026

# Round 2: coat 6, the other chats' sheets, the walk, the lead's picture

## Coat 6
I found no fault that only this coat has. It misses the same two points as coats 4 and 5, for the same reasons.

| Point | Coat 6 | Numbers |
|---|---|---|
| 1 Cells there, whole, in place | PASS | 34 cells, 12,253 to 15,701 opaque px, mean brightness 107 to 134; nearest to an edge 8 px (cell 11); last six empty; sizes right |
| 2 Hat, scarf, wool, fur | PASS | table below |
| 3 Feet within 3 rows | MISS in 16, 17, 18, 19, 26 | +8, +6, +8, +7, +6, all hands. Every row of the table is the same as for coats 4 and 5; the feet are right |
| 4 Fur no noisier | PASS | grain 4.11 > 4.13, see below |
| 5 Close-ups | MISS at the feet only | the same four straight pieces, 10 to 19 px wide, heels to row 695; the rest holds up, no seam, no specks |
| 6 Every cell looked at | no fault of this bake | differences below |

| Point 2 | Coat 6 |
|---|---|
| Least wool in any cell: hat, scarf | 688 px (cell 11), 1,058 px (cell 23) |
| Largest hue error in any cell, against wool9.jpg | 3.4 degrees |
| Close-up against its own panel in wool9.jpg (dE2000): brim, scarf | 0.4, 0.3 (nearest other coat 29.4) |
| Wool worked back, and WOOLS.md | 0.05, 0.16, 0.05 and 0.03, 0.19, 0.035 |
| Fur against today's lem_6: head, arms, body (dE2000) | 2.0, 3.7, 7.2 (next nearest, coat 3: 6.6, 7.1, 12.6) |

- Looked at by eye: all 34 cells at 4 times on grey and on soil; all 31 pairs with today's sheet; the four close-ups at 100 per cent, and face, hat and feet at 3 times,
  on light and dark; fur at 8 times; the five hand cells on snow and soil; the phone-size pages; the contact sheet; the front close-up beside its panel in wool9.jpg.
- Markings are today's: black cap (now a band under the brim) and blaze, white cheeks and bib, black nape, buff back, ochre upper arms.
- Fur: "fine" 5.36 > 5.30, "along" 3.40 > 3.85. On this coat the rise stays in even light (head 2.56 > 2.98, body 3.37 > 3.96), so that figure could not settle it. I rendered
  walk_0, front, tunnel_1 and exitB twice, today's shape and the new one, with other random numbers. What differs between two renders of one cell is grain: 4.11 today, 4.13 new.
  My render with the bake's own numbers equals the baked frame exactly. The rise is stronger hairs and scarf shadow. Same test on front and exitB: coat 4 4.54 > 4.44, coat 5 4.34 > 4.38.

What differs from coats 4 and 5 in the list of what looks wrong:
- Number 1 (scarf end): as plain as on coat 5; in cell 3 a green thread hangs alone.
- Number 5 (dark hole under the scarf, cells 29 and 30): not there; this coat has no back stripe.
- Number 9 (white dots on the scarf): they show, as on coat 5.
- Missed in round 1, in all three coats: in cell 14 the front tail's pale stripe is broken into a hook, as in 16 to 19 (the proof has it); in cell 23 a dark notch about 3 px
  wide in the scarf's upper edge (hardly on coat 4, faint in the proof). Neither matters on a phone.

## Sheets baked by other chats
- Coats 1, 2, 3 (commit 785b8d4) and 7, 8, 9 (commit 38a6d2e): lowest rows of cells 16, 17, 18, 19, 26 are 285, 284, 285, 285, 283 in every one, as in 4, 5 and 6.
- The outline equals coat 4's in all 34 cells of all six: largest alpha difference 0. (I also read lem_8, which was not on the list. I looked at none of these six by eye.)

## The scarf end in the walk
It does not blink, it thins: once a stride, in cells 3 to 5, and it never goes quite away. One stride is 0.60 s (24 units a second, 14.5 a stride), so 1.7 times a second; a cell lasts 76 ms.
Area of the end (own colour, below the last pale stripe) that shows, by colour on the sheets. CSS px are square, whole-level view / zoom button.

| Cell | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Coat 4, cell px | 73 | 96 | 79 | 31 | 15 | 21 | 101 | 95 |
| Coat 5, cell px | 87 | 121 | 81 | 31 | 23 | 29 | 106 | 120 |
| Coat 6, cell px | 82 | 103 | 82 | 31 | 21 | 25 | 111 | 109 |
| Coat 4, CSS px | 2.3 / 9.4 | 3.0 / 12.4 | 2.4 / 10.2 | 1.0 / 4.0 | 0.5 / 1.9 | 0.6 / 2.7 | 3.1 / 13.1 | 2.9 / 12.3 |
| Coat 5, CSS px | 2.7 / 11.2 | 3.7 / 15.7 | 2.5 / 10.5 | 1.0 / 4.1 | 0.7 / 3.0 | 0.9 / 3.8 | 3.3 / 13.7 | 3.7 / 15.5 |
| Coat 6, CSS px | 2.5 / 10.6 | 3.2 / 13.2 | 2.5 / 10.7 | 1.0 / 4.0 | 0.6 / 2.7 | 0.8 / 3.3 | 3.4 / 14.3 | 3.4 / 14.0 |
| Share of what would show without the fur (kit's scene, every coat) | 64% | 80% | 49% | 27% | 26% | 25% | 61% | 79% |

- So it falls to a fifth of its largest by colour, to a third by the kit's own scene (109 to 38 px). The two agree in course (r 0.97 to 1.00). Colour is a weaker measure on coat 4.
- view.js draws a cell about 45 CSS px wide in the whole-level view where play starts (41 to 49 on phones 360 to 430 wide), and 92 with the zoom button. Not 90 to 130.

Would a player notice it?
- Whole-level view: I say no. The end is 1 to 2 CSS px across and is about 2 per cent of what changes on the critter from cell to cell; arms, feet and the other tail do the rest.
- Zoom button: yes on coats 5 and 6, if they watch that critter's scarf (about 4 CSS px across, thinning to 2). On coat 4 no.
- Against my "no": held side by side as stills the difference is visible on 5 and 6 even in the whole-level view (37 and 27 after the blur of the eye, where 1 is just visible; coat 4: 6).
- By wool against fur, coats 1, 7, 8 and 9 would be as plain as 5 and 6, coat 2 weaker, coat 3 as faint as 4.
- This is a judgement from numbers; nobody has watched it. walk_film.webp plays the three coats at true speed, each beside the same with the end kept whole (painted in by me).

## The lead's picture
kit_points_4_5_6.jpg, 1400 x 2557 px, 0.7 MB; I looked at it. If only one of its three points is mended, I would take the close-ups' feet: only they are drawn large.
All of that fault lies in rows 684 to 695, so a page that covers those rows (with snow, say) hides it without a new render.

## Corrected from round 1 (also in the text below)
- Phone sizes: I had used a cell 110 CSS px wide. The hands go 1.4 to 1.8 CSS px under the ground line in the whole-level view and 2.9 to 3.6 with the zoom button, not 3.4 to 4.3.
- "Blinks once a stride" was too strong. And "15 rows higher" is where the solid part ends; single threads still reach down.

## Not checked in round 2
The game itself was not run with the new sheets. Of the other chats' coats I measured only outline and hand rows, and I did not read their close-ups.

---

# Round 1: coats 4 and 5
I found no fault that only this bake has. Both coats miss point 3 by the letter: in five cells a hand, not a foot, is too low. Both
miss point 5 at the feet of the close-ups. Both misses come from the kit. The outlines of coats 4 and 5 are the same to the pixel (coat 6 too),
so every coat baked with this kit will have them, and the accepted proofs show them.

| Point | Coat 4 | Coat 5 |
|---|---|---|
| 1 Cells there, whole, in place | PASS | PASS |
| 2 Hat, scarf, wool, fur | PASS | PASS |
| 3 Feet within 3 rows | MISS in cells 16, 17, 18, 19, 26 (hands); the feet are right | the same |
| 4 Fur no noisier | PASS | PASS |
| 5 Close-ups | MISS at the feet only | the same |
| 6 Every cell looked at | no fault of this bake; ten remarks on the kit, below | the same |

## 1. Cells
- Sheet sizes are right. All 34 cells are there: 12,253 to 15,701 opaque pixels each, mean brightness 97 to 131 of 255. The last six have alpha 0.
- Nothing is cut off. The nearest any pixel (alpha over 0) comes to a cell edge is 8 px (cell 11, the seed), then 16 px (cell 26).
- Each cell matches its own number in poses_1.3.jpg, and by eye the same cell of today's sheet. The look-alike cells were settled separately:
  walk 1/7, 2/6, 3/5 by where the soles touch (within 1 px of today's sideways), dig 16/18 and tunnel 20/22 by the flying crumbs.

## 2. Hat, scarf, wool, fur
| | Coat 4 | Coat 5 |
|---|---|---|
| Least wool found in any cell: hat, scarf | 703 px, 1,386 px | 716 px, 1,046 px |
| Largest hue error in any cell, against wool9.jpg | 1.6 degrees | 2.6 degrees |
| Close-up against its own panel in wool9.jpg (dE2000): brim, scarf | 0.2, 0.4 | 0.4, 0.4 |
| Nearest other coat's panel | 24.7 | 16.1 |
| Wool worked back through the tone mapping | 0.47, 0.26, 0.03 | 0.14, 0.04, 0.18 |
| WOOLS.md | 0.62, 0.30, 0.004 | 0.16, 0.018, 0.22 |
| Fur against today's sheet of the same number: head, arms, body (dE2000) | 2.4, 4.4, 7.1 | 1.9, 4.2, 7.4 |
| Fur against the next nearest coat (1 in both) | 9.9, 10.2, 15.6 | 4.4, 6.6, 10.5 |

- The worked-back wool is a rough figure; its own row of the table is still the nearest by far.
- The body differs more than the head because the scarf shades it. The black cap is now under the hat and the back stripe mostly under the scarf.

## 3. Feet (the numbers are the same for both coats)
Lowest row with alpha 128 or more. I also tried 16, 40, 64, 200 and 250: the same five cells fail each time, and no other cell is ever more than 2 rows out.

| Cell | Today | New | Diff | | Cell | Today | New | Diff |
|---|---|---|---|---|---|---|---|---|
| 0 to 7 walk (each) | 277 | 278 | +1 | | 18 digc_2 | 277 | 285 | **+8** |
| 8 guard | 277 | 278 | +1 | | 19 digc_3 | 278 | 285 | **+7** |
| 9 fall (left out) | 286 | 285 | -1 | | 20 to 23 tunnel (each) | 277 | 278 | +1 |
| 10 fall2 (left out) | 286 | 285 | -1 | | 24 buildc_0 | 277 | 278 | +1 |
| 11 float (left out) | 291 | 290 | -1 | | 25 buildc_1 | 277 | 278 | +1 |
| 12 climb (left out) | 276 | 276 | 0 | | 26 buildc_2 | 277 | 283 | **+6** |
| 13 front | 277 | 278 | +1 | | 27 buildc_3 | 277 | 278 | +1 |
| 14 land | 280 | 281 | +1 | | 28 exitA | 277 | 278 | +1 |
| 15 wave | 277 | 278 | +1 | | 29 exitB | 277 | 278 | +1 |
| 16 digc_0 | 277 | 285 | **+8** | | 30 exitC | 277 | 278 | +1 |
| 17 digc_1 | 278 | 284 | **+6** | | | | | |

- Worst: 16 and 18 (+8; +9 at alpha 40, 64 and 250).
- Left out: 9 and 10 fall, 11 floats, 12 hangs on a wall (the game does not use it yet). They would pass anyway.
- In all five misses the lowest thing is a hand; both hands go under the line. The rounder shape carries its arms lower (hands 7 to 10 rows).
- The feet are 1 row lower than today's wherever the heel can be seen. In 16 to 19 a hand or the belly hides the heel; there I have only the
  generator's shape, which says 0.8 row.
- In the game: the hands reach 8 to 10 rows under row 275, that is 1.4 to 1.8 CSS px in the whole-level view (cell 45 CSS px wide) and 2.9 to 3.6 with
  the zoom button (92). The near hand reads as fingers in the soil. The far hand in 16, 18, 19 and 26 shows alone, as a loose brown stick under the body.
- view.js draws a cell 55 level units wide, not 44 (44 is the render camera). So 1 unit is 4.7 px of the cell, and the hands go 1.7 to 2.2 units under.

## 4. Fur noise
Only fur that shows in both sheets at the same place on the animal, 3 px inside any edge, without eyes, ears, wool, hands and feet.
"Fine" is everything finer than a 1-pixel blur, hairs included. "Along" is roughness along the hair, where a hair is smooth and noise is not.

| Today > new | Coat 4 fine | Coat 4 along | Coat 5 fine | Coat 5 along |
|---|---|---|---|---|
| walk_0 | 6.37 > 6.09 | 4.49 > 4.09 | 5.80 > 5.49 | 4.41 > 4.03 |
| front | 6.51 > 7.06 | 4.23 > 5.40 | 6.04 > 6.63 | 4.06 > 4.91 |
| tunnel_1 | 6.57 > 7.21 | 4.35 > 4.93 | 5.19 > 6.38 | 3.78 > 4.43 |
| exitB | 5.72 > 6.65 | 4.01 > 4.78 | 5.84 > 6.54 | 4.63 > 5.61 |
| Median of cells 0 to 30 | 6.05 > 6.39 | 4.15 > 4.34 | 5.48 > 5.61 | 3.97 > 4.00 |
| Head only, median | 5.99 > 6.26 | 4.05 > 4.07 | 5.49 > 5.36 | 3.93 > 3.73 |
| Body and arms in even light, median | 6.08 > 5.79 | 3.92 > 3.76 | 5.21 > 4.95 | 3.53 > 3.53 |

Three of the four named cells rise. On the head, which the scarf does not touch, nothing changed along the hair. The body's rise is the scarf's shadow edge
lying across the hairs: with steep shading left out of both sheets the median is no higher than today's, though tunnel_1 on coat 4 keeps some
(along 3.9 > 4.7). Enlarged 8 and 9 times I see hairs, no grain. The verdict rests on the head, the even-light figure and the eye,
not on the raw numbers. Round 2 confirms it: the same cell rendered twice differs as much today as new (coat 4 4.54 > 4.44, coat 5 4.34 > 4.38).

## 5. Close-ups (all four, at 100 per cent and 3 times, on light and on dark)
- Hold up: eyes, lids, mouth, teeth, nose, stitches, ears through the hat, hands. No seam, no white specks. `front` and `wave` have the same hairs in the
  same places as the accepted hero.jpg (outlines differ in about 1 per cent of the pixels).
- MISS: a hard cut line at the feet in all four. Fur and toes stop dead straight at rows 684 to 689, in four pieces 10 to 19 px wide, with round heels
  hanging below to row 695. Plain at 100 per cent, most of all on dark. The accepted hero.jpg has exactly the same.
- Look yourself at `front_blink`: hero.jpg never showed it large. The skin round the closed eyes is nearly bare and looks like fine sandpaper beside the long fur.
- Not asked: the critter fills only 293 x 395 px of the 640 x 800. On a 3x screen that is sharp up to about 98 x 132 CSS px; drawn larger, it is enlarged.

## 6. What looks wrong, most important on a phone first
A fault of this bake: none found. All of these come from the kit and will be in every coat, except number 5, which is coat 5's own marking.
The accepted poses_1.3.jpg shows each of them unless I say otherwise.

1. Walk, cells 2 to 6, worst in 3, 4, 5: the end of the front scarf tail sinks into the belly fur. On coat 5 its solid part ends about 15 rows
   higher than in cells 0, 1 and 7; it thins once a stride (numbers in round 2); in cell 3 one purple thread is left hanging. Weak on coat 4, where wool and fur are
   alike. The proof shows it, but with more of the tip still visible. Cause: belly fur is shorter while the near arm lies over it.
2. Dig and build, cells 16 to 19 and 26: hands under the ground line, the far hand a loose stick (point 3).
3. Hat from the side, cells 0 to 7 and 16 to 27: the brim ends in a pointed spur before the ear and goes on as a small separate piece behind it. Worst in
   28 (ragged hole round the ear, on screen under 0.1 s) and 12 (two pieces, not in use).
4. Cells 28, 29, 30: a scrap of wool, about 6 x 12 px, beside the far arm and joined to nothing.
5. Coat 5, cells 29 and 30: the black back stripe in the scarf's shadow reads as a dark hole under the scarf.
6. Cell 14: belly fur cut flat at the ground line, about 80 px wide, bare belly 6 rows below it. Smaller in the other standing cells. Today's sheet has it too.
7. Walk, cells 1 to 7: a smooth bare patch under the belly. Today's sheet has it; now about a third larger.
8. Cells 1, 4, 7, 31, faint in 9, 10, 11: a small second light touches the light in the eye and makes a spike. poses_1.3.jpg does not show it;
   hero.jpg does, as a separate dot.
9. Cells 16 to 19, 24, 25: white dots of 1 to 2 px on the scarf, and the front tail's pale stripe broken into hooks in 16 to 19. The dots
   show on coat 5, hardly on coat 4.
10. Cells 8 and 9: the scarf hides the chin; the mouth stays readable.

Numbers 3 to 10 are small at phone size; I would not hold the sheets back for them.

## Not checked
- Nobody has watched the walk in motion; it is measured in round 2.
- I did not run the game with the new sheets. My in-game pictures are put together from the numbers in view.js.
- poses_1.3.jpg is small and its hairs are not the ones baked here, so very small things cannot be compared with it one to one.

## Pictures and script (all in /home/claude/work/out/cuter2/check_b/)
- 4_rusty/feet_enlarged.png, 5_golden/feet_enlarged.png: the five cells and `land`, today's beside new, ground line in red
- 4_rusty/feet_in_game.png, 5_golden/feet_in_game.png: the same cells at phone size on snow and soil
- walk_tail.png: the front scarf tail through the walk, proof and both coats
- 4_rusty/hero_feet_dark.png, 5_golden/hero_feet_dark.png, and hero_face_light.png beside them (blink, top right)
- proof_vs_new_0.png to proof_vs_new_3.png, scrap.png: each odd thing beside the accepted proof
- 5_golden/phone_soil.png, 4_rusty/phone_snow.png: all 34 cells at phone size
- 4_rusty/noise_crops.png, 5_golden/noise_crops.png, noise_body_fur.png: fur, today's beside new
- Round 2: kit_points_4_5_6.jpg (for the lead), walk_film.webp, noise_body_fur_6.png, and in 6_palebib/ the same pictures as for 4 and 5
- Script: `python3 -B check.py 6` (about two minutes); everything it measures goes to N_name/numbers.txt.
