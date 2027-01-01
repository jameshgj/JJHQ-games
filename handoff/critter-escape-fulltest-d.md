# Critter Escape: full test, list D
NOT READY: the runs have started and nothing is judged yet (note opened 31 Dec 20:18 Pacific, kept current as the work goes).

Queue row FD. Brief: `burrow/game/tests/FULL_RUN.md`, list D. Branch `work/critter-escape-fulltest-d`, cut from `studio` at 2cbfb02
(the game files are those of 9e6e55c, the PACK commit). `W=--with26`, and `--http` on the two `phone_qa` lines, as "Known before you
start" says.

## Done
- The machine: `toolkit/setup.sh --no-blender --no-assets` ended READY (rules_fair 589 passed, check_packed 62 ok, 61 s).
- The page packed as section 0 says; `sha256sum index.html` is
  `0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a`, the one the queue names.

## Not done
- In hand, one after the other on this machine with nothing else beside them: random play at 360x640 (100 games, seed 43001), then
  `phone_qa fix 390`, then `phone_qa fix 360`.
- Then: every flag judged from its replay, and an independent check.

## Checked (what, how, by whom, the numbers)
Nothing yet.

## Not checked
Everything above that is not done.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
