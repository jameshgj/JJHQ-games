# Critter Escape: coats rusty, golden and palebib (queue job KB)
READY: the three coats are rendered, packed and passed by a checker who did not build them. Nothing to install again: the
six sheets on this branch are, byte for byte, the ones already in the game on `studio` (983ad2a).

## Done
- Row KB taken in `burrow/QUEUE.md` (31 Dec 11:22 Pacific). Setup `bash toolkit/setup.sh --no-assets`: READY in 72 s.
- 34 cells and 4 close-ups for each coat with the kit as it is on `studio`, look 1.3, in the order of the row, 11:25 to
  12:30. 114 of 114 frames, none failed, none rendered twice. The wool table was taken fresh from `studio` before each
  coat; at 13:40 the table and the kit there were still the same.

| coat | wool used (WOOL with WOOL2), `studio` at | seconds a cell: mean / slowest | seconds a close-up: mean / slowest | whole coat | feet, worst cell |
|---|---|---|---|---|---|
| 4 rusty | mustard 0.62,0.30,0.004 with 0.78,0.70,0.52, e05c309 | 31 / 42 (joy) | 206 / 208 (wave) | 20 min | 16 and 18, +8 px, a hand |
| 5 golden | purple 0.16,0.018,0.22 with 0.78,0.70,0.52, c0614eb | 37 / 45 (joy) | 232 / 245 (wave_1) | 19 min | the same |
| 6 palebib | green 0.03,0.19,0.035 with 0.78,0.70,0.52, d596645 | 35 / 44 (fall2) | 221 / 231 (wave_1) | 18 min | the same |

  The seconds are those of one frame on one thread, with two runs side by side, so two frames are made in that time. Only
  rusty's first five cells ran on two threads: 19 s each.

## Not done
- Nothing of the brief is open. The sheets are exactly what the kit makes: no cell was altered by hand.

## Checked (what, how, by whom, the numbers)
By the Sonnet helper who baked (the kit's own scripts and by eye), by an Opus helper who did not (own scripts, every cell
at 4 times on grey and on soil, every close-up at full size; its report: `burrow/critters/check/report_b.md`), and by the
lead of this job (own script for the numbers, the sheets by eye, the real page).
- There: 34 of 34 cells and 4 of 4 close-ups in each coat; none black, empty or cut off (nearest to an edge: the seed in
  cell 11, 8 px of 256); the last six cells empty; cells 0 to 30 hold the same pose as today's sheet. A fresh pack of the
  frames gives the same six files.
- Hat and scarf in every cell and close-up, in the coat's own wool: at most 3.4 degrees of hue from the approved
  `wool9.jpg`. The fur is each coat's own: nearer to today's sheet of the same number than to any other coat.
- Feet: lowest opaque row against today's sheet within 1 px in 26 of the 31 cells (2 px at a looser threshold). Over the
  3 px, the same in all three coats: 16, 17, 18, 19 (+8, +6, +8, +7) and 26 (+6). There a HAND is lowest; the feet stand
  right. In the air or on the wall: 9, 10, 11 and 12. They are within 1 px too, so none had to be left out.
- Fur, no noisier than today's: a cell rendered twice differs from itself as much today as new (today and new, of 255:
  rusty 4.5 and 4.4, golden 4.3 and 4.4, both on two cells; palebib 4.1 and 4.1, on four). Where a new cell looks rougher
  it is hair and the scarf's shadow.
- Close-ups: eyes, lids, mouth, stitches, ears and hands hold up at full size; no seam, no white specks. The strip at the
  feet (rows 684 to 695) is the only fault, and the page already hides it.
- In the real page: a scratch copy of `studio` at 983ad2a, dressed only in these three coats, 390 by 844 on a 3x screen.
  The opening of three levels, one in each coat, and "Show me" on all ten levels: no page errors. Blink and second wave,
  which the page blends from two pictures, show no seam in any of the three; no strip at the feet; walking, digging,
  tunnelling, building, guarding, falling and going home look right. `burrow/critters/check/in_page_4_5_6.jpg`.

## Not checked
- A real phone. Gliding in the page (looked at on the sheets only). Not seen in the page either, because in that copy the
  coat did not get the job: rusty on the slant, golden tunnelling or building, palebib as guard.
- The walk in motion by eye: it was measured cell by cell; the film below is there to be watched.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Merge this note and what is new in `burrow/critters/check/`: `report_b.md`, `in_page_4_5_6.jpg`, `kit_points_4_5_6.jpg`,
`walk_film_4_5_6.webp`, and `times_b.txt`, which now has all three coats. The sheets and contact sheets you have.
1. The hands in cells 16 to 19 and 26: your decision of 13:25 (leave them) fits these three coats, whose outlines are the
   same to the pixel as the other six. In the real page the digger reads as having its hands in the snow.
2. The end of the front scarf tail sinks into the belly fur in walk cells 3, 4 and 5, so once a stride (0.6 s) only about a
   quarter of it shows, against up to 80 per cent in the others. Plain on golden and palebib, faint on rusty; all nine
   coats have it. The checker's judgement: a player will not notice it in the whole-level view; in the near view (zoom
   button, "Show me") one can, on that critter's scarf. I would leave it. To see it: `kit_points_4_5_6.jpg`, part 3, and
   the film.
3. Palebib's close-up is never shown: no level's first critter wears coat 6, nor coat 2 (`COATS` in `engine/view.js`),
   while 4, 7 and 8 come first twice. If you want all nine seen in the openings, two rows need another first coat.

Cells that are not pretty close up. Nothing was done about them: they come from the kit's shape, so every coat has them
(only the last is golden's own marking), and a second render gives the same picture.
- 0 to 7 and 16 to 27: from the side the hat's brim goes on as a small separate piece behind the ear. 28: the hat is cut
  open round the ear. 12: the brim is in two pieces.
- 14: the belly fur ends in a straight line at the ground, as in today's sheet. 1 to 7: a smooth bare patch under the belly.
- 16 to 19, 24, 25: a few pale stitches show in the scarf. 28 to 30: a small scrap of wool beside the far arm.
- Golden only, 29 and 30: its black back stripe in the scarf's shadow looks like a dark hole.

Decided here: the repository was already attached with push access, so the add_repo tool (not in this chat) was not needed.
Commits carry no link to the chat, because this repository is public. The frames (25 MB) are not pushed, as the brief says;
`bake2.py --coats rusty,golden,palebib --look 1.3 --hero` makes them again in about an hour.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
