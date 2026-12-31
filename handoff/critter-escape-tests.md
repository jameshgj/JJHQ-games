# Critter Escape: tests up to date (TAPS 2.6)
NOT READY: work in hand (this note is kept current; the helpers' own progress notes are at the end and are refreshed at every save).

Branch `work/critter-escape-tests`, cut from `studio` at 811ee12. Brief: "## Step 5b" in
`burrow/PLAN-LEVELS-6-10-briefs.md`. Only files under `burrow/game/tests/` are changed (plus this note).

## Done
- Machine set up: `bash toolkit/setup.sh --no-blender --no-assets` ended READY in 65 s (rules_fair 480 passed,
  check_packed 62 checks, 0 failed, on the branch as cloned).
- The game packed for the tests: `cd /home/claude/work && node critter/tools/pack.mjs out/messy/pack26` (ten levels).
- A baseline: the scenarios exactly as they were on `studio`, run on that pack at 390x844 with `--home`, to see what the
  2.5 page changes broke in them (numbers below when it ends).

## In hand (31 Dec, 10:15 Pacific)
- Part 1, two Sonnet helpers side by side on different files:
  A: `tests/scenarios.mjs`, `tests/lib/messy_common.mjs`, `tests/lib/messy_play.mjs` (brief items 1 to 6, then the shake-down
  at 390x844 with `--home`).
  B: `tests/messy_taps.mjs`, `tests/phone_qa.mjs`, `tests/lib/messy_clips.mjs`, `tests/check_packed.mjs`, `tests/README.md`
  (brief item 7, its own shake-down), then part 3, `tests/FULL_RUN.md`.
- Then part 2 (the 2.6 checks, tagged `v26`, skipped unless `--with26`) by one helper in `tests/scenarios.mjs`, and an Opus
  helper that wrote none of it reads ten of the new checks against TAPS.

## Not done
- Parts 1, 2 and 3 are all still open.

## Checked (what, how, by whom, the numbers)
- Nothing yet beyond the setup self-test above.

## Not checked
- Everything else.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- The `add_repo` tool named in WORKERS.md and in my start instructions is not offered in this chat. The repository was
  already attached to the session, so I cloned it with plain git, and pushing works.
- No pull request is opened for this branch: WORKERS.md says the lead fetches the branch, and a pull request would send
  James a GitHub notice.
- Commit messages on this branch carry the "Co-Authored-By" line but not the "Claude-Session" link this chat is asked to
  add by default: the repository is public and the rule is "no private link, ever". (The first commit was pushed with the
  link and replaced within minutes. The Level 10 worker's commits carry such a link: your call whether that matters.)
- How the helpers save: `/home/claude/work/out/messy/save.sh` copies `tests/` from the working game folder into the clone,
  refreshes the block at the end of this note from the helpers' PROGRESS files, commits and pushes this branch only.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None.

<!-- helpers' progress: begin -->
## Helpers' own progress notes, as they stood at 10:11 on 31 Dec, this machine's clock (raw; the sections above are the lead's summary)
<!-- helpers' progress: end -->
