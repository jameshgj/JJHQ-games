# Critter Escape: cuter critters rendered, coats winter, brown, summer (queue job KC)
NOT READY: winter is done and independently checked; brown is rendered, packed and measured (its independent check is
running); summer is rendering.

## Done
- Row KC taken in `burrow/QUEUE.md` (31 Dec 11:24 Pacific).
- Setup: `bash toolkit/setup.sh --no-assets` ended READY in 100 s (62 of 62 packed-page checks, one test lemming frame).
- Coat 7 winter: 34 cells and 4 close-ups, 11:28 to 11:56. Seconds per cell: 21 to 38, median 27. Per close-up: 173 to 185.
  Wool row used: teal, WOOL 0.008,0.15,0.20, WOOL2 0.78,0.70,0.52 (`studio` at f041add).

- Coat 9 brown: 34 cells and 4 close-ups, 11:56 to 12:28. Wool row used: blue, WOOL 0.015,0.055,0.36, WOOL2
  0.78,0.70,0.52 (`studio` at c0614eb).

## Not done
- Coat 8 summer: rendered and packed (12:52), on this branch, but nobody has looked at it yet. Rendered from 12:28. Wool row: charcoal, WOOL 0.020,0.022,0.030, WOOL2 0.78,0.70,0.52 (`studio` at
  a6f1da3).

## Checked (what, how, by whom, the numbers)
- Winter, by the builder (Sonnet helper, `measure.py` and by eye) and the lead of this job by eye:
  34 of 34 cells and 4 of 4 close-ups there, none black, empty or cut off; hat and scarf teal in every cell; fur grain
  1.05 times today's (against the quality 88 sheet in `burrow/coats/sheets/`).
- FEET: the feet and the body's lower edge stand where they stand today (within 1 px in all 27 cells on the ground). But the
  FRONT PAWS reach 6 to 8 px below today's lowest row in five cells: 16, 17, 18, 19 (digging) and 26 (building). It is
  the shape, not the coat: asnow of chat KA shows the same numbers in the same cells. Left as it is: see "For the lead".

- Winter, by an Opus helper that did not build it (own scripts, every cell and close-up by eye, today's sheet beside it):
  everything PASS except the paws in those five cells; the fur's grain is hair, not render noise (rendered again with 256
  samples: it stays). "May winter be handed in as it is: yes."
- Brown, by the builder's script and the lead of this job by eye: 34 of 34 and 4 of 4, blue wool in every cell, fur grain
  0.95 times today's, feet as for winter (same five cells, same numbers).

## Not checked
- Brown by someone who did not build it (running now); summer (not rendered yet).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- So far: `burrow/critters/sheets/lem_7.webp`, `hero_7.webp`, `burrow/critters/check/check_7_winter.jpg`, `times_c.txt`.
- The paws in cells 16 to 19 and 26, in all nine coats alike: the shoulders of the rounder shape sit lower, and the paws'
  places are counted from the shoulder.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.
