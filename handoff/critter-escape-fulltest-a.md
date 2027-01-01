# Critter Escape: full test, list A
NOT READY: the runs are in hand (started 31 Dec 2026, 20:13 Pacific).

List A of `burrow/game/tests/FULL_RUN.md`: the scenarios at 390x844 with home, the real-time checks alone, the packed
check from disk and served. Queue row FA.

- Branch `work/critter-escape-fulltest-a`, cut from `studio` at 8649b10 (the queue line only; the build is 9e6e55c).
- The page: packed here from this clone as section 0 says; `index.html` sha256
  0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the queue's PACK row names.
- `W=--with26` (the sheet says so; its check for 2.6 was skipped as it says).
- The machine: its own, two cores (Xeon, 2.1 GHz), 7 GB, nothing else running. `toolkit/setup.sh --no-blender --no-assets`:
  READY in 64 s (rules_fair 589 passed, 0 failed; its own packed check 62 ok).

## Done
- Setup, pack, the run started: `/home/claude/work/out/messy/full26/A/run_a.sh` (the sheet's four commands in order,
  detached; times and exit codes in `times.txt` beside it).

## Not done
- All four commands, the judging of their flags, the independent check.

## Checked (what, how, by whom, the numbers)
## Not checked
## For the lead
## For James
Nothing.
## Tools added
None.
