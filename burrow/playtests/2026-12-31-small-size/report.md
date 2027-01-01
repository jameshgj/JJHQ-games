# Step 5d report: scenarios at 360x640 without "All games" (31 Dec)
Pack: out/t360/pack (made about 16:37), index.html sha256 4a4ec4cc8cdb4a85... Tests changed: none.

## Runs
- scenarios.mjs --size 360x640 --with26 (full): 1004 checks, 1002 pass, 2 fail, 1600 s (sc360.out, sc360.json). No mends, so before = after.
- messy_clips.mjs --size 360x640: 14 sheets saved, none "broke" (clips/, clips.out). All looked at.

## The two fails (known, not mine: the longer wave at the door)
- E1: lemming 1, 7th to the door (level needs 8), drawn leaving 2.25 s.
- E2: the same lemming waves 2.25 s; the one allowed to is id 9 (8th).

## Page faults: none new. Questions: none the scenarios raised.

## Sheets at 360x640
Nothing seen cut off, unreadable, or one button on another. Start cards (all ten), top bar, job tray, pause bar (with and
without "All games"), stuck / lost / demo cards all fit.
- Names of levels 8, 9, 10 wrap to two small lines in the name pill (A6 2.5 allows it); tight but whole.
- Not size-specific: on First Snow (Level 5) the chips at a stopped dig are ice-blue even over stone (sheet c24_5, frames
  8-9; frame 7 shows the spot). From the code: chipColours (engine/view.js about line 841) says "stone" only where the
  nearest hard cell is an earth cell, and that level has none (it uses snowLineY). TAPS X1 names no colour.

## Not run / not covered
- Against the 390x844 --home run's 1210 checks, 206 fewer here: they exist only with --home (A7 146, L8 30, part of P1 15,
  T6 15). So L8 (taller pause bar) did not run in this run.
- messy_clips --only a7 (the home=1 sheets), clips at 390x844 or 430x932, random play, phone_qa, check_packed, real phone.

## Note for the full test
critter/engine/rules.js was changed by another job at 17:09, after this pack (and with it tests/rules_fair.mjs and
fuzz_rules.mjs, not by me). Nothing here ran against the new rules, including E1/E2.
