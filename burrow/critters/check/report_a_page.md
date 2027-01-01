<!-- Queue job KA, second check (another Opus helper that did not bake), 31 Dec 2026, 13:04 to 13:43, on the page as it was at 6edb6e8. The pictures and scripts it names were not pushed. The cured set it speaks of also held a cure for the blink; the page does that since step 4g, so the set in cure/ now holds the walk alone. -->

# Second check of coats 1 asnow, 2 smallcap, 3 longcape: the new page, and the cured set. 31 Dec 2026, 13:04 to 13:45

**Install the cured set, together with the first set's `jobs.webp`.** It removes the two things a player can see (the blink's shimmer, the streak in the walk), adds
nothing I could see at play size, and changes nothing else. Neither set cures three small faults of the page itself (1 to 3 below); each needs one number or a small change there.

| point | first set | cured set |
|---|---|---|
| 1a opening: eyes, blink, both waves, 3 coats | PASS, nothing cut off | PASS |
| 1b close-up sheet gives way to the small cell | PASS: place within 0.5 canvas px (0.25 CSS px), size within 0.25 %, feet 0.5 canvas px lower | same cells |
| 1c hop with `joy` | **FAIL** (fault 1) | same cells: FAIL |
| 1d end card's row | PASS (whisker ends at alpha 11 of 255 reach the edge, nothing else) | same cells |
| 1e `check_packed.mjs` | PASS: 62 lines ok, none failed, no console error, exit 0 | PASS: the same 62 |
| 1f cut off anywhere | **FAIL** at the small door (fault 3), else nothing | same cells |
| 1g badge and signs against the bobble | PASS with a blemish (fault 4) | same cells |
| 1h wool on snow, at the burrow, in soil | PASS | PASS |
| 1i fur that grows anew at the blink | **FAIL**: 39 to 50 % of it changes visibly | PASS: 2 to 7 %, belly about 1 % |
| 2.1 only the named cells changed | | PASS |
| 2.2 the walk, 24 cells | | PASS |
| 2.3 the joined blink | | PASS, one tiny leftover (fault 5) |
| 2.4 stride and blink in the page | | PASS |
| 2.5 patch and `join_blink.py` | | PASS |

## How the coats were put in the close-up
The page takes the first lemming's coat from its COATS table: coat 1 opens First Snow, coat 3 opens Soft Landing. **Coat 2 (and 6) opens no level**, so its close-up sheet is never shown as the game
stands. For coat 2, and for coat 1 with a burrow, my server swapped the table's first column (Soft Landing, Stand Guard); no file was changed. Time was moved by the page's test clock (?qa=1&intro=1).

## Numbers
- 1i. Same place, last blink frame against the next: belly 10.2 levels rms (its own contrast is 11.6), left cheek 9.7; cured 1.0 and 1.4. Seen from 30 cm on a 460 ppi phone (S-CIELAB, change above 2.3 = just
  noticeable), share of the coat outside the eyes: first set asnow 49.6, smallcap 39.3, longcape 38.7 %; cured 6.8, 2.3, 2.9 %. The blink's start gives the same. By eye the belly's strands are plainly others.
- 2.1. Of 38 frames a coat exactly 10 differ (walk_0 to 7, front_blink, hero_front_blink), 28 are byte for byte the same; packed again they give the delivered sheets byte for byte. In the other cells WebP packing
  moves colours by at most 18 levels, alpha by nothing. Sizes, empty cells and margins (least 8 px) as before.
- 2.2. All 24 looked at beside the baked ones at 5x, coats 1 and 3 also at 9x from the frames: no streak left, tail whole, in front of belly and foot, about 5 px above the feet's lowest row; in walk_0 the
  fingertips lie on its edge. Everything over 8 levels lies in x 120 to 173, y 222 to 273 (cell pixels) but for 1 or 2 stray pixels; top and feet rows the same in every cell. The front end moves at most 0.6 x 1.3 px
  a step (as baked 7.4 x 5.1), the side end 0.6 x 1.7. Neither swings: both ride stiffly on the body (the kit's "flutter" is a fixed lean). The patched line acts on no other pose in the sheet (read from the pose table).
- 2.3. Outside the mask 0 on the frames; packed at most 17 levels, no pixel over 24 (as baked about 7400). No edge, no doubled brow, at 2x on light blue, soil and snow and at 3x; cell 33 clean at 6x.
- 2.5. `patch -p1` from a copy of `burrow/critters/` changes one line, and gives exactly the kit the walk was baked with. `--sheets` gives the baker's from_sheets byte for byte, touches cell 33 and the second close-up, and
  packs the whole sheet a second time (other cells 2.2 to 2.9 levels on average). `--frames` gives the delivered frames exactly.

## Faults, worst first
Cured by the cured set: **the blink's shimmer** (all fur, twice in each opening), and **the red, pink or white streak in the belly** in the walk.
Left in both sets (the page's own, but for 5 and 6):
1. **The hop does not end in the hole.** In the opening's last frame hat, bobble and an ear still stand over the rim, 6 x 15.5 CSS px (18 x 46 on the phone), and are gone in the next. New: with today's sheets nothing is left.
   `joy` reaches 41.0 units over the feet point, PEEK_DOWN is 33. Tried: 37 leaves the bobble, 40 and 41 leave nothing. The three little coats just fit (reckoned), so with all nine
   coats in it shows on levels 2, 3, 7, 8 and 9; with these three alone on level 3. pics/hop_1.png
2. **Jerk at the start of the pull back.** The wave is cut off mid-swing: tilt 2.3 degrees to 0 in one frame, the hat moves 8 CSS px. Every level, any sheet. Tried: CLOSE_S 1.34 instead of 1.4, no jump. pics/snap.png
3. **Small red door, levels 6 to 10:** its arch cuts off bobble and ears as a full-size critter goes in, 3 to 5 units for 0.10 to 0.13 s (today only ear tips). The painted doors are clear (level 1 looked at, 2 to 5 reckoned). pics/door_plain.png
4. Builder's badge and the mark of a job to come cover the bobble's tip, up to about 2 units, on the lemmings drawn a little larger; on others they just clear it. The new guard's pulsing ring crosses the bobble at zoom 1 for 3 s.
5. Cured set only: the open eye's outer lid corner stays as a dark notch by the right eye in the blink, about 10 x 5 px of the 640 x 800 picture (x 389 to 399, y 498 to 503), in all coats. It is
   the same in the open-eyed picture, so nothing moves there; I found it only enlarged. A slightly larger mask at that corner would end it (not tried). pics/whisker.png
6. Close-ups: beside each foot a pale strip with a square-cut end, about 34 x 6 px of the sheet, 58 x 10 on the phone (the first checker's "fur cut flat at the ground"). pics/feet.png
7. In the hop the shadow rises with the critter and lies across the black hole until it sinks. pics/hop_1.png

## For whoever installs
- `check/cure/` holds no `jobs.webp`: packing with that folder alone quietly leaves the old job pictures on the buttons. Copy its six sheets over the first set.
- The kit does not do the join by itself. The other six coats need the patch before their walk is baked, and `join_blink.py --frames` before `pack2.py` (`--sheets` only where frames are gone).

## Not checked
No real phone, no other screen size, no tablet; coats 4 to 9 (today's sheets stand beside the new ones in my pictures). Signs, door, end row and hand-over were photographed with the first set only (the cured set has the same frames there);
signs of coat 2 looked at only for the job mark, door and climb of coat 2 not (same outline). The units and seconds in fault 3 are reckoned from the page's formula, the cut itself is in the pictures. Not run: the other tests in `tests/`. The first checker's numbers were not repeated.
Kept to the rules but for one slip: a read-only `git status` in the clone at the start. Nothing outside check2/ changed (file times looked at).
Pictures: check2/pics. Scripts: check2/scripts (lib.mjs drives the page). Packs: check2/pack_first, check2/pack_cured. Test output: check_packed_first.log, check_packed_cured.log.

DONE
