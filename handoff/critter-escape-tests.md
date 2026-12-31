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

## Part 1 is done (31 Dec, 12:10 Pacific): the suite brought to the page as it is. Interim numbers; the final ones come last
- Scenarios (helper A; `tests/scenarios.mjs`, `tests/lib/messy_common.mjs`, `tests/lib/messy_play.mjs`), 390x844 with `--home`
  on the pack of this branch: before, with the tests as they were on `studio`, 642 checks, 542 pass, 100 fail (1259 s).
  After: one full pass 776 checks, 772 pass, 4 fail (1992 s); the four were the checks' own fault (three P3: the 8 seconds
  were counted from Play, the page counts them from the end of the opening look; one A6b: the end card read before it had
  faded in), mended; then the real-time set alone 35 of 35 (186 s) and everything touched again, 631 of 631 (1468 s).
  Checks added 44, reworded 30, removed 15.
- Random play, phone test, clips, packed check (helper B): 30 random games at 390x844 with `--home` (seed 26001), 29 clean,
  1 flag that was the test's fault (the doorway's painted arc taken for a ring), mended, that seed replayed clean;
  `phone_qa fix 390` all ten levels won by taps (21 ok); `check_packed` 62 ok from disk and 62 ok served; the clips ran.
  Random play: 43 judgements added (21 of them only with `--with26`), 5 reworded, 10 removed; phone test: 8 added, 29
  reworded, 7 removed.
- `tests/FULL_RUN.md` drafted (part 3); the lead of this chat still has to fill in the scenario lines.
- No fault of the page found so far. Three things TAPS does not settle are written down for the lead (final note).

## In hand (31 Dec, 12:10 Pacific)
- Part 2, the 2.6 checks, by two Sonnet helpers in two new files that `tests/scenarios.mjs` already calls
  (`tests/lib/v26_loading_sound.mjs`: LD3 to LD6, SN1 to SN7; `tests/lib/v26_cuter.mjs`: C2, C3, Z2, E2, H1), all tagged
  `v26` and skipped unless `--with26`.
- An Opus helper that wrote none of it is reading eight of the new part 1 checks against TAPS; a second reading (the 2.6
  checks) follows.
- Then: mends from those readings, one last full pass at 390x844 with `--home`, the final note.

## Not done
- Part 2 and the two readings; the last full pass.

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
## Helpers' own progress notes, as they stood at 12:00 on 31 Dec, this machine's clock (raw; the sections above are the lead's summary)

### Helper A (scenarios)

# Helper A progress
Status: all six items WRITTEN in tests/scenarios.mjs (+ exports in lib), syntax-checked, NOT YET TRIED in a browser.
Waiting for the baseline run (pid 20534) to end, then trying each with --only, then shake-down.
Added to lib: C.ready, C.film, C.tappables, openPage({intro, film}), snap.intro; P.endUp.
Decisions: end card waits for leaving (E1) -> P.endUp before reading it. A5/A5b now stepped with ?qa=1 + __showMe
(the hook does not exist without ?qa=1). Real-time set should become P3,A5,LD1,J6,P4c,Z1r.

## after first tries
Z1, J6, E1, R1e, C1, C1b tried alone on pack26 390x844 --home: all pass after mends:
 - E1: counter "still listed at the tick" not judged (page: rules count at end of the 1.15 s exit, picture ends at the same step);
   one lemming (the pass-mark "wave", rules.js) may stay 2.0 s: allowed up to 2.7 s, noted.
Baseline (old tests): 642 checks, 542 pass, 100 fail, 1259 s.
Now: shake-down (full) running -> shake26/sc390_home.out
Shake-down done: 776 checks, 772 pass, 4 fail, 1992 s. P3 x3 (check's: look delays the 8 s; TAPS silent) and A6b x1 (end card read too soon): mended, rerun alone pass.
Real-time set P3,A5,LD1,J6,P4c,Z1r: 35/35 (186 s), shake26/sc390_rt.out. Slow-time fields removed from snap.
Now: last --only of all touched -> shake26/sc390_touched.out
Last --only of all touched: 631 checks, 631 pass, 0 fail, 1468 s. JOB FINISHED.

## Tally (source-level check names; names.py lists old-only / new-only)
REMOVED 15: A3 x2 ("Show me" on stuck / end card does not ask), S5 x1 (its "Show me" plays the demo), J6 x8 (still half at 1.8 s; gone after 2 s;
 2 s do not pass while paused; back to speed once given; switch turns Off; Off never slows; switched Off mid-slow; slows-ends duplicate), P4 x4 (Off; back On; kept on next level; remembered)
REWORDED 30: A1 x2, A2 bar, A5 x2 (A5, A5b), J5, J6 x11, P4 x2, S1 x2, S3 x1, S4 x3, S5 x1, P1 x2 (P1, P1b taps), P3 "line says it"
ADDED 44: Z1 15, E1 9, C1 8, A2 6, R1 2, A3 1, J6 1, P4 1, S4 1

### Helper B (random play, phone test, clips, the full-run sheet)

# B26 progress (helper B: random play, phone test, clips, full-run sheet)
Done: read BRIEF, TAPS 2.6, all six files and both libs.
In hand: 1 tests/messy_taps.mjs
Next: 2 phone_qa, 3 clips + README, 4 shake-down, 5 FULL_RUN.md, 6 --http (if budget)

## Edits made (items 1-3), being verified
- messy_taps.mjs, phone_qa.mjs, lib/messy_clips.mjs, README.md edited (patch scripts in B26/). Smoke: 10 games, seed 31 (B26/smoke/).

## Shake-down
- smoke seed 31 (10 games): first run 1 flag (S4 "no end card" in 6 games) = TEST fault (end card fades in by a CSS animation on the
  real clock; look() now waits for card animations). Rerun: 10/10 clean.
- random play 390x844 --home, seed 26001, 30 games, 429 s: 29 clean, 1 flag L3 (seed 260015) = TEST fault (door's own painted arc,
  radius 11.4 at door x, sill-20, learnt as a ring colour). Mended; replay of 260015 clean. Demo started by hook 22 times.
  Whole 30 not rerun after the mend.
- phone_qa fix 390: running
- phone_qa fix 390: 21 ok, 0 FAIL, 732 s (all ten won). clips c25 ok, check_packed 62 ok (disk 47 s) and 62 ok (--http 43 s).
- phone fix 390 dig-down --http 3 ok. controls 52 ok, chosen 19 ok, v22 29 ok + 1 FAIL (test fault: second guard tap fell on the
  first guard, G1; mended; rerun 30 ok). All clip sheets + a7 run; end-card frames were empty (CSS fade), mended, rerun ok.
- --with26 random play, 1 game on the 2.5 page: the 6 expected flags, no crash. No 2.6 page exists to try it on.
- No page fault found.
- DONE: items 1-6. Tally: messy added 43 (22 both pages, 21 only --with26), reworded 5, removed 10; phone_qa added 8,
  reworded 29, removed 7; check_packed checks unchanged; clips 1 sheet removed, 4 reworded.

### Helper C (the 2.6 checks: loading and sound)

# helper C progress
File: tests/lib/v26_loading_sound.mjs  (written in full: LD3a-c, LD4a-e, LD5a-d, LD6a,b,r, SN1a,b, SN2a-j, SN3a, SN4a-c, SN5a, SN6a, SN7a-c)
In hand: trying the machinery on pack26 (scratch), then running every tag with --with26.
Next: report.
<!-- helpers' progress: end -->
