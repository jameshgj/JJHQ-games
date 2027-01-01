# Critter Escape: full test, list D
NOT READY: all three runs of list D are done, both flags were the tests' fault and the tests are mended; the independent check is still to come (31 Dec 22:55 Pacific).

Queue row FD. Brief: `burrow/game/tests/FULL_RUN.md`, list D. Branch `work/critter-escape-fulltest-d`, cut from `studio` at 2cbfb02
(the game files are those of 9e6e55c, the PACK commit). `W=--with26`, and `--http` on the two `phone_qa` lines, as "Known before you
start" says.

## Done
- The machine: `toolkit/setup.sh --no-blender --no-assets` ended READY (rules_fair 589 passed, check_packed 62 ok, 61 s).
- The page packed as section 0 says; `sha256sum index.html` is
  `0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a`, the one the queue names.

## Not done
- The independent check, and the two `phone_qa` runs once more in full with the mended test.

## Checked (what, how, by whom, the numbers)
- Random play, 360x640, no `--home`, `--with26`, 10 a level, seed 43001: 100 games, 8113 actions, 1049 s. 7 games flagged, 2 distinct
  failures, both C3; the test's fault; mended; the same 100 games again: 0 flags, 1000 s.
- `phone_qa fix 390 --with26 --http`: 1061 s, 20 ok, 1 FAIL (the win of Level 10). `fix 360`: 1056 s, 20 ok, 1 FAIL (the same). The
  test's fault; mended; Level 10 alone: before the mend 0 of 6 won, after it 6 of 6 (three at each size).
- Details and evidence to follow in this note.

## Not checked
Everything above that is not done.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
