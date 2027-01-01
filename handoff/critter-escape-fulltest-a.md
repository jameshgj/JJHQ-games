# Critter Escape: full test, list A
NOT READY: all four commands have run; the four reds (one cause, in a test's set-up) are being mended and run again.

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

- The four commands (20:13 to 20:49):
  1. scenarios 390x844 with home, `--with26`: finished, exit 1, 1887 s, 1193 checks, 1189 pass, 4 fail.
  2. the real-time set alone: finished, exit 0, 180 s, 39 checks, 39 pass.
  3. `check_packed` from disk: finished, exit 0, 38 s, 62 ok, 0 FAIL.
  4. `check_packed --http`: finished, exit 0, 38 s, 62 ok, 0 FAIL.
- The four reds are one thing: `A7f`, `P1`, `P1b`, `S3` all stop in `stuckPassed()` (`tests/lib/messy_play.mjs`), which waits
  for eight home on Stand Guard and then wants two still walking. Since the wave at the door went to the eighth (rules, 31
  Dec) the ninth is already in the doorway by then.

## Not done
- The mend of that set-up and the run of those tags again; the independent check.

## Checked (what, how, by whom, the numbers)
## Not checked
## For the lead
## For James
Nothing.
## Tools added
None.
