# Critter Escape: full test, list B
NOT READY: the runs are in progress (started 31 Dec, 20:14 Pacific).

List B of `burrow/game/tests/FULL_RUN.md`: the scenarios at 360x640 without home, and the clips.
Branch `work/critter-escape-fulltest-b`, cut from `studio` at 1ff8490 (the game is that of 9e6e55c, the lead's PACK).
The page tested: `sha256sum $B/index.html` = 0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the
queue names. `W=--with26`. Machine: a fresh two-core cloud machine, nothing else running.

## Done
- 20:13 machine set up with `toolkit/setup.sh --no-blender --no-assets`: READY in 62 s (589 rules checks, packed check 62 ok).
- 20:14 packed; the page is the right one (see above).
- 20:14 command 1 started: all scenarios at 360x640, `--with26`.

## Not done
- Commands 2 and 3 (the clips), the reading of every sheet, the judging of every flag, the independent check.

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
