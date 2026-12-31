# Peregrine: full check of the battle level
NOT READY
Work has only started: the branch is cut and the flight tester's files are brought in; neither part has run yet. This note is kept current as the parts land.

Branch `work/peregrine-full-check`, cut from the head of `peregrine-td` at `1d9b303` (`1d9b30304761db1cc192fe0e583df313b6067fb6`). Job taken from the queue on 31 Dec 2026 at 21:00 UTC by the hourly queue chat.

## Done
- Branch cut from the builder's head, `1d9b303`.
- Brought in from `work/peregrine-messy-tests` at `974ddc8`: `peregrine/tests/top_messy_lib.mjs`, `top_messy_probe.mjs` and `top_messy_test.mjs`. That branch's older `top_test.mjs` and `top_thumbs.js` were put back as they are on this branch.

## Not done
- Part A (the Opus code check) and part B (the careless thumb, Sonnet): both start next, side by side.

## Checked (what, how, by whom, the numbers)
- Nothing yet.

## Not checked
- Nothing yet.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

## Decisions taken by this chat (and why)
- The add_repo tool is not offered to a scheduled run. The repository was already attached to this run with push access, so it was cloned from there.
- No pull request is opened: WORKERS.md hands work back as a branch and this note, and the lead merges.
