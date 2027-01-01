# Critter Escape: cuter critters rendered, coats asnow, smallcap, longcape (queue job KA)
READY: the three coats are rendered, packed and passed by checkers who did not build them. Nothing to install again: the
seven sheets are, byte for byte, the ones already in the game on `studio` (983ad2a). What is left is in the page: the
opening's hop no longer ends inside the burrow (For the lead, 1).

## Done
- Row KA taken in `burrow/QUEUE.md` (31 Dec 11:21 Pacific). Setup `bash toolkit/setup.sh --no-assets`: READY in 66 s.
- 34 cells and 4 close-ups for each coat with the kit as it is on `studio`, look 1.3, in the order of the row, 11:25 to
  12:19. 114 of 114 frames, none failed, none rendered twice. The wool table was taken fresh from `studio` before each
  coat; at 13:57 the table and the kit there were still the same. `jobs.webp` made from asnow.

| coat | wool used (WOOL with WOOL2), `studio` at | seconds a cell: mean / slowest | seconds a close-up: mean / slowest | whole coat | feet, worst cell |
|---|---|---|---|---|---|
| 1 asnow | red 0.45,0.012,0.012 with 0.78,0.70,0.52, e05c309 | 19 / 22 (joy) | 108 / 115 (front) | 18 min | 16 and 18, +9 px, a hand |
| 2 smallcap | pink 0.80,0.17,0.36 with 0.80,0.76,0.66, c0614eb | 19 / 22 (fall2) | 92 / 96 (front) | 17 min | the same |
| 3 longcape | white 0.80,0.78,0.72 with 0.030,0.032,0.042, d596645 | 17 / 22 (joy) | 112 / 114 (wave_1) | 17 min | the same |

  One bake on two threads, two free cores: faster than the kit's README says (30 s and 200 s).
- Beside the brief, only for these three coats: the walk cells once more with a one-line cure for the scarf's end (For the
  lead, 3). Kept apart in `burrow/critters/check/cure/`; the sheets above are exactly what the kit makes.

## Not done
- Nothing of the brief is open.

## Checked (what, how, by whom, the numbers)
By the Sonnet helper who baked (the kit's scripts, by eye); by an Opus helper who did not (own scripts, all 102 cells at 3
times and at phone size on snow and soil, every close-up at full size: `burrow/critters/check/report_a.md`); by a second
Opus helper in the real page and on the cured walk (`report_a_page.md`); by the lead of this job (own count of the feet, the
sheets by eye, the hop again on the newest page).
- There: 34 of 34 cells and 4 of 4 close-ups in each coat; none black, empty or cut off (nearest to an edge: the seed in
  cell 11, 8 px of 256); the last six cells empty; the poses are today's. A fresh pack of the frames gives the same files.
- Hat and scarf in every cell, in the coat's own wool: at least 735 px of hat and 1171 px of scarf; the main wool at most 7
  of 255 from the approved `wool9.jpg`.
- Feet: the feet themselves stand within 0.5 px up or down and 1 px sideways of today's. Lowest opaque row (two pixels over
  alpha 40): +1 px in the standing cells, +2 in 14. Over the 3 px, the same in all three coats: 16 (+9), 17 (+6), 18 (+9),
  19 (+7), 26 (+6); there a HAND is lowest. In the air or on the wall: 9, 10, 11 (-1) and 12 (0): within 3 px too, so no
  cell had to be left out.
- Fur, no noisier than today's: fine grain at the same places of the head 0.99, 1.05 and 1.01 times today's. From one walk
  cell to the next the head's fur changes about 18 % more than today in coats 1 and 2, less in coat 3.
- Close-ups: eyes, mouth, teeth, stitches, ears, hands and the wool's edges are clean at full size; no seam, no hole.
- `jobs.webp`: right order, nothing cut off, readable at 48 px on the button's colour.
- In the real page (`studio` at 6edb6e8, these three coats laid over, 390 by 844 on a 3x screen): the opening in each of the
  three, the change from close-up to cell (within 0.25 of a point), the door, the signs, the end card's row.
  `check_packed` 62 ok, 0 failed. What it found is below.

## Not checked
- A real phone, or another screen size. The walk as a film (it was judged cell by cell and by numbers).
- The cure on coats 4 to 9, but for one cell (rusty `walk_3`); `paste_cells.py` was tried only by me, by its numbers.
- The signs (5 below) on the newest page: seen at 6edb6e8, that code has not changed since. The door (4) there only by
  reckoning.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Merge this note and what is new in `burrow/critters/check/`: `report_a.md`, `report_a_page.md`, `page_a_hop.jpg`,
`page_a_door.jpg` and, if you want 3, `cure/`. The sheets, contact sheets and `times_a.txt` you have.
1. THE HOP, new with the taller critter; one number in `engine/view.js`. `joy` stands 41 units over the feet point and
   `PEEK_DOWN` is 33, so in the opening's last frame the hat still stands over the burrow's rim (15 by 6 points) and is
   gone in the next. I saw it on f98cb51 with all nine coats in, on Levels 2, 3, 7, 8 and 9 (the little ones just fit). With
   `PEEK_DOWN = 41` nothing is left on any of the ten levels. `page_a_hop.jpg`.
2. A JERK in every opening, with any sheet: the wave is cut off in mid-swing (2.3 degrees of tilt gone in one frame, the
   hat jumps 8 points). `CLOSE_S = 1.34` instead of 1.4 (that is WAVE_AT and four whole WAVE_STEPs) ended it when tried.
3. THE SCARF'S END IN THE WALK. You decided at 13:49 to leave it, on coats where it is mustard, purple and green. In
   coat 1 it is red (coat 2 pink): in the near view it reads like a scratch on the belly, so look once at
   `cure/walk_before_after.jpg`. If you want it cured:
   - Coats 1 to 3 are ready: `cure/lem_1.webp`, `lem_2.webp`, `lem_3.webp` in place of the installed ones. Only cells 0 to 7 are
     new; the streak is gone in all 24 and the front tail hangs whole (second checker, at 5 times). Same feet, same size;
     the other cells differ by the packing alone (outline the same, colours at most 18 of 255). I packed them once more after
     that check, to leave out a cure for the blink that the page no longer needs: the walk cells are the checked ones, pixel
     for pixel.
   - Cause: the walk's flutter in `kit/wool.py` blows the front tail back into the belly it lies on. `front_tail.patch`
     takes it off that one tail; the other tail keeps it, and no other pose changes.
   - The other six, about 15 minutes on two cores (from a copy of `burrow/critters/`, so the kit stays as it is until you
     decide): `patch -p1 < check/cure/front_tail.patch`, then `python3 kit/bake2.py --coats
     rusty,golden,palebib,winter,summer,brown --look 1.3 --out bake --only
     walk_0,walk_1,walk_2,walk_3,walk_4,walk_5,walk_6,walk_7`, then `PYTHONPATH=kit python3 check/cure/paste_cells.py
     --sheets sheets --frames bake --out cured`. It puts the new cells into the packed sheets; the second save moves the
     other cells by 1 to 1.5 of 255. Tried on one cell of rusty: `cure/walk_3_rusty.jpg`.
4. THE PLAIN RED DOOR, now on Levels 7 to 10: its arch cuts up to 4.4 units of bobble and ears off a full-size critter for
   0.12 s as it goes in (27 units high inside; critter and hat are 33, 31 before). With a painted door, Levels 1 to 6,
   nothing is cut, so it ends by itself when the four pictures bring theirs. `page_a_door.jpg`.
5. Small: the builder's badge and the mark of a job to come cover up to 2 units of the bobble on the larger critters; in
   the hop the shadow rises with the critter and lies across the black hole.

Cells that are not pretty close up, all from the kit's shape, so every coat has them; nothing was done about them.
- 16 to 19 and 26: the low hands (your decision of 13:25). At play size they read as paws in the earth; in 26 they lie over
  the step by about 3 px of the phone.
- Not seen at play size: 16, 18, 27 the scarf's tail goes through the arm; 14, 16 to 19 the front tail is crumpled on the
  ground; 11 a dark crumb of 4 by 2 px under the left eye; 16 to 19, 25, 26 a few pale stitches in the scarf.
- The fur that grew anew at the blink and the strip under the feet were found here too; your page step 4g has cured both.

Decided here: the repository was already attached with push access, so the add_repo tool (not in this chat) was not needed.
The times file is named `times_a.txt` so that the three chats' files do not clash. My first commits carried a link to this
private chat in their messages, and this repository is public: this branch has been written again without it, on top of the
newest `studio` (what `report_b.md` calls 785b8d4 held the same sheets). The queue line on `studio` (c3f68b5) still
has it; I may not touch that. The frames (23 MB) are not pushed; `bake2.py --hero` makes them again in under an hour.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None in the setup. `burrow/critters/check/cure/paste_cells.py` (numpy and Pillow, which the kit needs anyway).
