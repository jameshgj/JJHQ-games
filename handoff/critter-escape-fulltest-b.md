# Critter Escape: full test, list B
NOT READY: a second full run and the reading of the sheets are in progress (31 Dec, 20:50 Pacific).

List B of `burrow/game/tests/FULL_RUN.md`: the scenarios at 360x640 without home, and the clips.
Branch `work/critter-escape-fulltest-b`, cut from `studio` at 1ff8490 (the game is that of 9e6e55c, the lead's PACK).
The page tested: `sha256sum $B/index.html` = 0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the
queue names. `W=--with26`. Machine: a fresh two-core cloud machine, nothing else running.

## Done
- 20:13 machine set up with `toolkit/setup.sh --no-blender --no-assets`: READY in 62 s (589 rules checks, packed check 62 ok).
- 20:14 packed; the page is the right one (see above).
- 20:14 to 20:38 command 1, all scenarios at 360x640: 993 checks, 990 pass, 3 fail (P1, P1b, S3), 1391 s.
- 20:38 to 20:41 commands 2 and 3, the clips: 16 sheets; two broke (`c24_4_cards`, `a7_1_all_games_three_places`).
- All five stop at ONE place, the tests' own set-up `stuckPassed` (`tests/lib/messy_play.mjs`). Judged from its trace: the test's
  fault (it waits for the eighth to be COUNTED home; since 2.7 the eighth waves longer and the ninth is at the door by
  then). Mended (two lines); P1, P1b and S3 alone: 16 of 16; both clips whole.
- 20:50 a second full run started with the mended file.

## Not done
- The second full run, the reading of every sheet, the independent check.

## Checked (what, how, by whom, the numbers)
Nothing yet.

## Not checked

## For the lead (what to merge: the files; anything to look at by eye, with paths)

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Where things are, if this chat stops
The runs write to `/home/claude/work/out/messy/full26/B/` on this chat's machine only (`sc360.out`, `sc360.json`, `sc360.exit`,
`clips.out`, `clips_a7.out`, `clips/*.jpg`). If this note still says "in progress" and the chat is gone, run list B again:
nothing else depends on it.
