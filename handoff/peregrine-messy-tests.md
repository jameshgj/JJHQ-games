# Peregrine: messy tests of the flight
NOT READY
Work has only started: the machine is set up and the branch is cut; no test is written yet. This note is kept current as sections land.

Branch `work/peregrine-messy-tests`, cut from `peregrine-td` at `0db9acd`. Worker chat started 31 Dec 2026.

## Done
- Machine: `bash toolkit/setup.sh --no-blender --no-assets` on the `studio` branch ended READY in 49 s (node 22.24.0, Chrome for Testing 159.0.8154.112 at `/usr/bin/google-chrome`, puppeteer-core 26.3.0 in `toolkit/node_modules`, Python 3.13 with Pillow).

## Not done
- Everything in the brief (`peregrine/briefs/messy-tests-flight.md` on `studio`).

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
- The add_repo tool is not offered to a scheduled run. The repository was already attached to this run with push access, so it was cloned from there to `/home/claude/studio` as the brief says.
- No pull request is opened: WORKERS.md hands work back as a branch and this note, and the lead merges.
