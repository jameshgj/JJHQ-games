# Critter Escape: cuter critters rendered, coats winter, brown, summer (queue job KC)
READY: the three coats are rendered, packed and passed by two checkers who did not build them; one choice is left to the
lead, for all nine coats alike (the paws in five cells, see "For the lead", 1).

## Done
- Setup `bash toolkit/setup.sh --no-assets`: READY in 100 s. No sky or texture file was needed.
- 34 cells and 4 close-ups for each coat with the kit as it is on `studio`, look 1.3, two threads, in the order of the row,
  31 Dec 11:28 to 12:52. 114 of 114 frames, none failed, none rendered twice. The wool table was taken fresh from `studio`
  before each coat; at 13:10 the three rows and the kit on `studio` were still the same.

| coat | wool used (WOOL with WOOL2), `studio` at | seconds a cell: median / slowest | seconds a close-up | feet, worst cell |
|---|---|---|---|---|
| 7 winter | teal 0.008,0.15,0.20 with 0.78,0.70,0.52, f041add | 27 / 38 (joy) | 173 to 185 | 16 `digc_0` +8 px, a paw |
| 9 brown | blue 0.015,0.055,0.36 with 0.78,0.70,0.52, c0614eb | 30 / 54 (tunnel_3) | 136 to 258 | the same |
| 8 summer | charcoal 0.020,0.022,0.030 with 0.78,0.70,0.52, a6f1da3 | 29 / 44 (walk_1) | 110 to 139 | the same |

  Brown and the first half of summer were slowed by the checks running beside them.

## Not done
- Nothing of the brief is open. The sheets are exactly what the kit makes: no cell was altered by hand.

## Checked (what, how, by whom, the numbers)
By a Sonnet helper (the builder: `sheet_check.py` and a measuring script), by two Opus helpers who did not build (own
scripts, every cell by eye on soil and on snow, every close-up at full size; their reports: `report_c_winter.md` and
`report_c_brown_summer.md` in `burrow/critters/check/`; the pictures and scripts those name were not pushed), and by the
lead of this job by eye.
- There: 34 of 34 cells and 4 of 4 close-ups in each coat; none black, empty or cut off (nearest to an edge: the seed in
  cell 11, 12 of 384 px); each cell is its own frame, not shifted; cells 0 to 30 hold the same pose as today's sheet.
- Hat and scarf in all 114 pictures, in the coat's own wool: 0.6 to 1.9 Lab from the approved `wool9.jpg` at the same places.
  Charcoal on the grey-brown coat was checked with winter's wool pixels as a map (the outline of every cell is the same to
  the pixel in these three coats and in coat 1): at most 0.5 per cent of them off. To the eye it stands out from the fur at
  phone size, on soil and on snow.
- Feet: the feet and the body's lower edge stand where they stand today. Lowest opaque row against today's sheet: within
  1 px in 26 of the 31 cells. Over the 3 px: only the front PAWS in 16, 17, 18, 19 (+8, +7, +8, +7) and 26 (+6). In the air:
  9, 10, 11 (falling twice, floating); 12 hangs on the wall. They are within 1 px too, so no cell had to be left out.
- Fur, no noisier than today's: typical grain 1.05 (winter), 0.95 (brown), 1.08 (summer) times today's, compared with the
  quality 88 sheets in `burrow/coats/sheets/` (the ones in the game were compressed harder, which smooths hair). The
  roughest places of winter and summer were rendered again with 256 samples instead of 32: the grain stays, so it is hair
  and not noise.
- Close-ups: eyes, lids, mouth, stitches and fur edge clean at full size; no seam, no hole.

## Not checked
- The sheets in the running game, on a phone, or in motion (stills and numbers only).
- The two proposals below (1 and 2) were tried and looked at by the lead of this job only.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Merge `burrow/critters/sheets/` lem_7, lem_8, lem_9, hero_7, hero_8, hero_9 (.webp) and `burrow/critters/check/` (contact
sheets `check_7_winter.jpg`, `check_8_summer.jpg`, `check_9_brown.jpg`; `times_c.txt`, named so that the three chats'
files do not clash; the two reports). Sizes: 306 to 327 KB a sheet, 152 to 168 KB the close-ups; the game's present
sheets of these coats are 192 to 204 KB, so you may want to pack them harder for loading.
1. THE PAWS (your choice, for all nine coats together). In cells 16 to 19 and 26 the front paws reach 6 to 8 px of 320 below
   today's lowest row: about 1.4 points on a phone. The sheets of chats KA and KB have the same numbers in the same cells.
   Cause: the rounder shape's shoulders sit 1.3 units lower, and the paws are placed from the shoulder. In the checker's
   picture of the game it reads as paws in the soil and does no harm, so leaving it is fine. If you want it cured:
   `git apply burrow/critters/check/paws_c.diff` (`kit/lemkin2.py`, one rule; at look 1.3 it changes those five cells and no
   other, at 1.0 none). Tried on winter: +1 to +2 px, the twig above the ground, `check/paws_c.jpg`. Cost: 45 cells for the
   nine coats, about 20 minutes on two cores, pasted into the finished sheets (a second save at quality 88 costs the other
   cells 1 dB: 34.6 to 33.5). Not done here: these three coats would then differ from the other six.
2. THE BLINK AND THE WAVE in the close-ups (for step 4f, Z2). Every hair is drawn anew in each frame, so the fur shimmers when
   `front` changes to `front_blink` or `wave` to `wave_1` (belly 7 to 13 of 255), a little more in the dark coats. No new
   render is needed: keep the first picture and lay only one soft-edged area of the second over it (18 px edge, in the
   640 by 800 cell): eyes x 208 to 430, y 406 to 518; arm x 120 to 270, y 430 to 626. Tried on these three coats: no seam
   to be seen, the rest stands still, `check/steady_fur_c.jpg`.
3. The close-ups end in a flat strip of fur and bare pink heels under the feet (rows 684 to 695 of 800), darker in brown and
   summer. A ground or snow edge drawn from row 684 down hides it.

Cells that are not pretty close up. Nothing was done about them: they come from the kit's shape, so every coat has them.
- 2, 3, 5, 6, 12, 28 to 30: a smooth underside without fur below the belly (shows most in brown).
- 3, 4, 5: the end of the long scarf tail is sunk in the belly fur. 27: the tails are longer than in 24 to 26.
- 28: the hat is cut open round the near ear. 16 to 19, 24, 25: a few pale stitches show in the scarf.
- 0, 1, 7 and 28 to 30: a nearly black patch of shade beside the paw and under the scarf (28 to 30 most in brown).
- Summer's chestnut collar, its strongest mark, is mostly under the scarf from the front; it shows from behind and beside
  the arm.

Decided here: the repository was already attached with push access, so the add_repo tool (not in this chat) was not needed.
Commits carry no link to the chat, because this repository is public.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
