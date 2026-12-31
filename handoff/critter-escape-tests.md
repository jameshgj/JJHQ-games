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
## Helpers' own progress notes, as they stood at 13:16 on 31 Dec, this machine's clock (raw; the sections above are the lead's summary)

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

# helper C progress: DONE
File: /home/claude/work/critter/tests/lib/v26_loading_sound.mjs, 36 scenarios (LD3a-c, LD4a-e, LD5a-d, LD6a,b,r, SN1a,b, SN2a-j, SN3a, SN4a-c, SN5a, SN6a, SN7a-c).
Saved (9320573). On pack26 with --with26: 36 FAILs, 0 PASS, 22 s (output: today.txt here).
Scratch trials with the probes bypassed: try/ (stub.py). Never run against a page that has 2.6.
Questions for the lead are in the final report.

### Helper D (the 2.6 checks: cuter)

# Helper D: DONE (checks for "Cuter")
- tests/lib/v26_cuter.mjs: 13 scenarios (C2; C3 C3b C3c C3d; Z2 Z2b Z2c Z2d; E2 E2r; H1 H1b). Saved (21eaa74).
- On pack26 with --with26: 13 checks, 13 FAIL, 0 pass (390x844 80 s, 360x640 57 s). J3 without --with26: nothing of mine runs.
- V26_TRY=1 runs past the gates on an old page. fake26.mjs (here) injects stand-ins for stages, bump, end row: E2, E2r, H1, H1b run through.
- Never exercised: the hero-sheet, large-critter and DOM-picture paths of Z2.
- Assumptions and questions: header of v26_cuter.mjs and the final report.

### Checker (Opus), the checks of part 1

# Checker's report: eight new checks against TAPS 2.6 (step 5b)

Judged from the text of the tests and TAPS. "Could pass" and "could fail" are reasoned from the code of the tests; I built no
broken page to prove any of them. What I ran is at the end.

Verdicts: Z1/Z1b PARTLY, Z1d PARTLY, E1 PARTLY, C1b PARTLY, R1e PARTLY, A2b YES, J6/J6d YES, messy glance YES (narrow for Z1).
One MUST (E1). Nothing I ran failed.

## 1. Z1 and Z1b: the opening look. PARTLY
- For: Z1 "The picture is zoomed in (the zoom button's own zoomed-in scale, the button lit) on the way in"; "after about a second
  the picture eases out ... over about 1.2 seconds"; "the zoom button's light fades and it pulses twice"; "until the picture is
  fully out nobody comes out, nothing can be lost, the timer stands at 0:00 and no job can be given".
- Tests well: the order of G.intro, the still clock (G.time, the timer's words, nobody out, none lost), light on then off, two
  pulses, the clock running afterwards.
- Could pass on a bad page: one that zooms in on the wrong place (the door, the middle), as only the scale is read; one
  zoomed by any scale over 1.15 times the last picture; one whose look has no critter, no peek and no wave; one that peeks 0.1 s
  and eases out for 2 s (only the total, 1.6 to 3.4 s, is judged); one that ends short of the whole level (the last picture is
  only compared with the first; Z1c does compare with the whole level, but only after a skip). "No job can be given" is not
  tried: nobody taps here, so unchanged counts prove little. "The button pulses" is met by any animation, even the light's own
  colour fade (the last run lists those transitions); only the "twice" check beside it saves it.
- Could fail on a good page: "pulses twice" wants one CSS animation with an iteration count of 2. Two bumps inside one run, or two
  runs one after the other, would fail although TAPS is kept. It also leans on G.view.z, G.spawned, G.counts and the button's
  class `sel`/`on` or aria-pressed, none of them promised by T1 to T7 (reasonable, but worth stating in TAPS).
- Name: clear. "'peek' (or 'close')" lets a 2.5 page say 'close'; harmless.
- SHOULD: check that the burrow (First Snow: the left side) is on screen and near the middle of the first picture, and that the
  last picture is the whole level's.
- SHOULD: time 'peek'/'close' and 'out' separately (about 1 or 1.4 s, and about 1.2 s).
- SHOULD: when the pulse is not one animation with count 2, write a note, not a FAIL; do not count colour transitions as a pulse.
- COULD: without --with26, compare the first scale with what the zoom button gives; on a 2.6 page with Z2's 3.2.

## 2. Z1d: the short version, the next level, "Play again". PARTLY
- For: "played in full the first time a level is played in a visit; after "Start again" or "Play again" on the same level it
  lasts 0.4 seconds (no peek, a quick ease out)".
- Tests both buttons, no peek, 0.25 to 0.65 s, the still clock, and the full look on a new level.
- Could pass on a bad page: one where G.intro says 'out' for 0.4 s and the picture does not move (the scale is recorded but not
  judged here); one that remembers only the last level played, so that going back to Dig Down plays the full look a second time.
- Could fail on a good page: I found no way. It takes the start card or none after "Start again", and asks or not.
- Name: clear.
- SHOULD: judge the scale too: it starts closer than the whole level and ends on it.
- SHOULD: go back to the first level by the arrow and check that the full look is not played again. TAPS does not say
  what is played there (only "in full the first time"), so check only "not the full one", or have TAPS say.

## 3. E1: going home (with E1b, E1c). PARTLY
- For: "About 1.2 seconds a lemming"; "follows the game's clock (2x, 4x, pause) and never holds up the ones behind"; "the home
  count in the top bar ticks then"; "the end card waits until the last one's leaving has finished"; "G.drawn.leaving lists the
  lemmings being drawn leaving".
- Tests well: the list, speed at 2x and 4x, pause and resume, the counter, overlap.
- Could pass on a bad page: every picture part of E1 (door, turn, hop, wave, smaller and darker, glow) can be missing. A lemming
  made to wait BEFORE it is listed is not noticed: only its time in the list is measured. Any one lemming in a run may take up to
  2.7 s. If no two overlap the overlap is a NOTE, not a failure.
- The end card checks, two faults:
  (a) "not yet up at the step the last lemming is counted home" asks more than TAPS. TAPS says the card waits for the end of the
  leaving. On today's page the leaving ends at the very step of the count (the test's own NOTE: 10 of 10), so a card at that
  step would keep the rule, and this check, and "comes once" (strictly later), would call it a failure.
  (b) They may also be blind. messy_taps.mjs says the cards fade in by CSS on the real clock and waits for that; the recorder
  here does not. It calls a card with opacity 0 "not up", and reads inside the same step that would show it. I infer this from
  that comment and the recorder; I did not prove it.
- Could also fail on a good page: the counter check wants somebody listed as leaving at the step BEFORE the count. TAPS does not say
  the drawing comes before the count; "the end card waits until the last one's leaving has finished" reads as if it may run on after.
- The 2.0 s stay: engine/rules.js does hold the lemming that would make the pass mark 0.85 s longer (`b.wave`), as the
  helper's comment says. But TAPS says "about 1.2 seconds a lemming", so page and TAPS differ and the test was widened to
  fit. TAPS's own words: this file is right, or it is changed first.
- Name: mostly clear. "Of the game's clock" is measured on the watch (the same at 1x).
- MUST: replace the "not yet up at the step" check by what TAPS says: no end card (counting one that is still fading in as up)
  while anybody is listed as leaving; allow it from the step the list is empty.
- SHOULD: the lead settles the longer wave in TAPS; until then allow it only for the one that makes the pass mark, not for any one.
- SHOULD: drop "one being drawn going in just then" from the counter check, or have TAPS say it.
- SHOULD: measure "never holds up" from arrival at the door, not from being listed; and fail, not note, if no overlap was seen.

## 4. C1b: the eight extra sheets refused (and C1 above it). PARTLY
- For: "until a coat's pictures have arrived its lemmings are drawn in the first coat, never blank".
- Tests that with the sheets refused all ten are listed in one coat and that something is drawn where one walker stood.
- Could pass on a bad page: the sheets are REFUSED, which a page hears of at once as an error; TAPS speaks of sheets not yet
  arrived. A page that draws nothing while waiting and falls back only on an error would pass. That the coats are taken up when
  the sheets do arrive is never seen. "(the first)" is not checked, only "all the same". The pixel check looks at one lemming once
  and has no control: anything else moving in that box (over 8%) would pass as a lemming.
- Could fail on a good page: it leans on the file names lem_2 to lem_9.webp, which TAPS does not give. A rename fails loudly at
  "refused 8", so it cannot mislead.
- Name: clear but for "(the first)".
- C1 itself: takes the page's word (G.drawn.coats) for everything, so nine coats listed and one drawn would pass. `gather` stops
  when the tenth has been drawn, so "for its whole life, in every pose" is hardly tested. "Differs from level to level"
  is judged only for neighbours; other twins are a note (the last run had none).
- SHOULD: hold the eight requests back instead of refusing them, look, then let them through and check the coats come.
- SHOULD: check that the one coat is the first one (the coat listed before any extra sheet has come, or the job buttons' look).
- SHOULD (C1): run on to the end of the level, and compare pixels of at least two lemmings listed in different coats.
- COULD: a control for the pixel check: two pictures of the empty place must differ much less.

## 5. R1e: a Dig or Slant on a stair over nothing. PARTLY
- For: "A Dig, Tunnel or Slant whose first bite holds no ground, only stair pieces and air, is refused and not spent ("There is
  nothing there to dig."), so a lemming on a stair over water or open air cannot cut the stair from under the band."
- Tests, for ONE job on ONE level: refused, not spent, still walking, the line, the job still in hand. In practice Dig on First Snow
  (314,814) in the last run and in mine.
- Could pass on a bad page: it takes Dig when there is one and stops at the first place found, so Slant was not tried and Tunnel
  never is. The stair is not looked at, though not cutting it is the point of the sentence. If no moment is found it prints a
  NOTE and passes having checked nothing.
- Could fail on a good page: it leans on G.grid.solid and G.grid.stair, not in T1 to T7; if absent it falls to the same silent NOTE.
  The empty area it asks for looks large enough against `bite` in engine/rules.js; I see no false failure.
- Name: says which job and where; good.
- SHOULD: "no moment found" is a FAIL.
- SHOULD: compare the stair pieces before and a second or two after; also try Slant.
- COULD: Tunnel. tests/rules_fair.mjs already tests all three jobs, over water and air, both ways, and that the stair stays
  whole, so the rule itself is covered; R1e only adds that the page passes it on.

## 6. A2b, with cardOnly and showMe. YES
- For: "There is no "Show me" button anywhere ... nothing a player can tap starts the demo"; "plays only when the address asks for
  it (film mode, and with ?qa=1 the hook window.__showMe())".
- cardOnly is strict: exact buttons, anything else tappable, words and labels, #endWatch. It is used on the start, stuck,
  too-many-lost, leave, watching, watched and end cards. A2b covers the hook without ?qa=1 and film mode.
- Could pass on a bad page: "Play there gives a game of your own" compares job counts after 3 real seconds, about 2 of them the
  opening look, when a demo would hardly have given a job either; so G.auto alone carries it. That no TAP starts the demo is
  not tested here (the comment above it says so) but by messy_taps.
- Could fail on a good page: no way found. T4 still lists `#endWatch`, which A2 has removed: TAPS should be tidied.
- Names: clear.
- COULD: wait longer, or check that no job is given for the first several game seconds.

## 7. J6 and J6d: nothing slows the clock. YES
- For: "Nothing slows the game: not a tap on a job button, not choosing a lemming, nothing. Time runs at the speed the speed button
  shows"; "The setting and its switch are gone".
- Measures game time against watch time after a job tap, the lit button, choosing (at 1x, 2x, 4x), another job, empty ground, a button with
  none left and L4 (at 1x). J6c does it without ?qa=1. messy_taps also measures the rate at every wait, whatever was tapped before.
- Could pass on a bad page: a slowing after a job is given by tapping the lemming (L1), or after a guard is chosen or released, is not
  tried here (messy_taps would probably meet it). A slowing of the picture alone would not show in G.time.
- Could fail on a good page: only if the level ended during a measurement; it did not.
- Names: clear.
- COULD: add "after a job is given by a tap on a lemming" and "after a guard is released".

## 8. messy_taps: at a glance after every action, and each card's own buttons. YES, narrow for Z1
- For: A2 (no "Show me", nothing a player does starts the demo), J6 and T5 (fields and switch gone), Z1 ("With ?qa=1 it is skipped unless
  intro=1"), E1 (the list; the end card waits), P4's bar, and A1, S1, S4, S5, A2, A3 for the buttons.
- The A2, E1 and button judgements are sound. The end card one waits for the fade, unlike E1 in scenarios.
- Could pass on a bad page: Z1 here says only that G.intro is null. No random game is ever opened with intro=1, so taps at odd
  moments of the look are never tried. J6 here is names only (the rate is judged in `wait`). The button finder sees only button, a,
  input, select and role=button; a tappable word or box on a card is missed (cardOnly's finder would see it).
- Could fail on a good page: with --with26, a start card reading "Try again" after a failed picture (LD4) would be called wrong.
  That needs a failed download, so not in these runs.
- Names: clear; the failure gives what was seen and what was wanted.
- SHOULD: open some seeded games with intro=1 and tap during the look (any tap skips it, no job is given).
- COULD: use the finder cardOnly uses; allow LD4's card.

## Sentences that no check in the two files seems to test
Z1
- Zoomed in on the burrow hole, or on First Snow the left side; the zoom button's own scale.
- The peeking lemming: in the first lemming's coat, to its chest, looks, waves, ducks back; on First Snow stands at the side.
- About a second, then about 1.2 seconds (only the total).
- A level played before and come back to by the arrows does not get the full look.

E1
- The door swings open (ajar, then open) as the first one nears; it closes after the last.
- Turns to face us, hop and wave in its own coat, turns and goes in, smaller and darker; the warm glow.
- "Never holds up the ones behind", for one kept waiting before it is listed.

C1
- The nine coats really look different on the screen; a coat is kept in every pose (work, guard, fall, going home).
- The job buttons keep the first coat.
- While the sheets are on their way (not refused) the first coat is drawn, and the coats come when they arrive.
- Time to the first playable level is not made longer.

A2
- The ghost finger is seen in the demo (D1 checks its taps, not that it is drawn).

J6: none.

P4
- "If the band is too spread out for that, the player can still drag the view": P4c excuses that case and does not drag.
- "The setting is kept for the visit, and remembered for next time". Since the slow-time switch went, TAPS does not say which
  setting; presumably sound (SN4). Nothing tests it: the two v26 files hold no scenarios yet. TAPS should say.

R1's stair sentences (not in the two files; all but the first are tested on the rules alone in rules_fair.mjs)
- On the page, Tunnel on a stair (not tried in either place through the page), and Slant (R1e could, but took Dig).
- The stair is still whole after the refusal.
- A dig already under way that comes to a bite with no ground ends there and the pieces stay.
- Where a bite holds ground, the stair pieces inside it go with it.

## What I ran, and what I did not do
- Ran at 390x844 on pack26 with --home, one at a time: Z1d, R1e, C1b, E1 (with E1b, E1c), Z1b, A2b, J6d. All passed. Another helper's
  messy_taps was running at the time.
- Did not run Z1 on Dig Down, J6, J6c, C1, A2 or messy_taps; for the scenarios I read the last run's output (sc390_touched.out), for
  messy_taps the code only. Nothing at 360x640 or 430x932, nothing with --with26.
- Read in full: TAPS, messy_common.mjs, messy_play.mjs and the named checks. Read in part or by searching: the rest of scenarios.mjs,
  messy_taps.mjs, rules_fair.mjs, fuzz_rules.mjs, phone_qa.mjs, engine/rules.js. "Untested" rests on reading and word searches
  of the two files, so a check worded unexpectedly could have been missed.
- Did not open index.html, engine/view.js or engine/replay.js. Changed no test. Made no broken page to prove a weakness.

### Helper E (mends after the first reading)

# Helper E progress (finished)
Done: mends 1-14 in tests/scenarios.mjs; run --only Z1,E1,C1,R1 at 390x844 pack26 --home: 121 checks, 117 pass, 4 fail, 328 s.
The 4 fails are one thing, left failing on purpose: E1, on Dig Down the SEVENTH lemming to reach the door (need 8) is drawn
leaving 2.00 s (TAPS E1: about 1.2 s). engine/rules.js line 731 counts the lemming itself in "home + exit === need - 1",
so it holds number need-1, not the need-th the brief allowed. For the lead: change TAPS or the rules (or the allowance).
New scenarios: C1c (late sheets), C1d (coat for life), C1e (pictures differ).
Not run: 360x640, 430x932, --with26.

### Checker (Opus), the checks of part 2

# Second checker: do the eight 2.6 checks test what TAPS says?

"Ran" means I ran it on today's 2.5 page (pack26) or on `engine/rules.js`. Everything else is from reading. No check has met a page that has 2.6.

| Check | Tests TAPS? | MUST mends |
|---|---|---|
| LD4c | YES | none |
| LD5a | YES | none |
| LD6b | YES | none |
| SN2a | PARTLY | two: `land` is miscounted; `win10` is timed from the end of the card's fade |
| SN3a | PARTLY | none |
| C3b | PARTLY | none |
| Z2 | PARTLY | none |
| H1 | PARTLY | one: `overflow: hidden` counts as scrolling |

## 1. LD4c: YES
- **Rule:** LD4, "tries once more by itself; if that fails too the card says "The picture did not load." with one button, "Try again". It never waits silently." Also LD6's `'failed'` and P1's flash.
- **Could fail on a good page:**
  - The number of requests is read at the first look that shows the failure words, and "it does not go on asking" compares with that same reading. If start.jpg fails for the second time before the door picture's second request is out, the count is 1, or it changes later. The message prints the counts, but it reads as the page's fault.
  - "Exactly two requests" would also count a `<link rel=preload>`. TAPS speaks of tries, not requests.
  - A `console.error` by the page about the failed picture becomes an ERR fail (its words are shown).
- **Could pass on a bad page:** hardly. It counts requests, waits on both clocks, and then taps "Try again" and plays. It leaves the sound button and "All games" out of "one button", and its name says so.
- **Name:** clear.
- **SHOULD:** let the requests come to rest (about half a second with none new) before counting.
- **COULD:** allow for a preload; do not count the page's own console line about a refused picture.

## 2. LD5a: YES
- **Rule:** LD5, "When the level in hand can be played, the next level's pictures are fetched behind the game ... nothing else is fetched ahead", and `next` `'none'`.
- **Could fail on a good page:**
  - Any file under another level's folder counts, not only pictures. That is the letter of "nothing else", and the message lists the files.
  - It takes `next` to be `'none'` on Level 10. TAPS does not say so outright (S4 supports it).
- **Could pass on a bad page:**
  - It lets all the level's own pictures go at once, so a page that starts on the next level after start.jpg but before the door picture is not caught.
  - "Pictures" is satisfied by one picture of the next level (LD5b covers the rest for Stand Guard).
  - An unexpected file outside `/levels/` is not noticed.
- **Name:** clear.
- **COULD:** print any other file fetched as a NOTE; ask for all the next level's pictures.

## 3. LD6b: YES
- **Rule:** LD6, "on a second visit a level already seen opens with no network at all".
- **Its method works (ran):** with my own copy of its server (max-age=600), a second page in the same browser and the server closed, today's page opened and read "Play".
- **Could fail on a good page:** lines such as "Failed to load resource: ERR_CONNECTION_REFUSED" are not cleared after the server is closed (LD4 and LD5d do clear theirs). The first visit never presses Play and the second does. A page that fetches anything later than the first visit's quiet moment gets an ERR fail although the level opened and played.
- **Could pass on a bad page:** not that I can see for the level in the address. The first page is still open during the second visit, so the browser's memory could help a little.
- **Name:** clear.
- **SHOULD:** drop the refused-connection lines once the server is closed, or print them as a NOTE.
- **COULD:** press Play on the first visit too; close the first page before the second opens.

## 4. SN2a: PARTLY, two MUST
- **Rule:** SN2's `play`, `out`, `job_dig`, `dig`, `land`, `home` with `n`, `pass`, `win10`; SN1's `end` layer; SN7's shape.
- **How I tried it:** in a copy in my folder I gave today's page a stand-in `G.sounds`, fed by the rules' own events. 24 of 26 checks passed; the two that failed are both the check's fault.
- **MUST 1, `land` (ran).** On Dig Down some lemmings land and drop again inside one 0.05 s step, so the recorder sees "falling, still falling" and misses the landing.
  - The stand-in played one `land` per landing: 67 entries against 63 moments seen, so it failed with "extra".
  - Rules alone: 67 landings, 63 or 64 seen. Soft Landing: 40 landings, 34 to 38 seen, so SN2b and SN2f, which use the same helper, are at risk.
  - Mend: also count a landing when a falling lemming's `fall` has gone down since the last look. On the rules that found every landing in all five levels I tried.
- **MUST 2, `win10` (ran).** The moment is taken as the first step at which the card's opacity is above 0, with 3 steps allowed before it. Today's end card fades in on the real clock after being put up. A `win10` played as the card is put up came 6 steps early and failed. How far off it is depends on the machine's speed.
  - Mend: take the moment the card is put up (shown, whatever its opacity), or ask only for one `win10` between the level's end and the card being fully up. The same matching is used for `win8`, `toomany` and `stuck`.
- **Other guesses:**
  - A sound may be at most one step (0.05 to 0.1 s) after its event. TAPS gives no figure. An `out` played as the lemming clears the hole (0.4 s, B1) would fail with "nearest is 8 steps off". The message is plain.
  - If a tap of the solution is refused and tried again, the page rightly plays `refused` and "no 'refused'" fails.
- **Could pass on a bad page:** "one `dig` for each stroke" is only tested as at least one per digger.
- **Name:** clear, except that "at least one 'dig'" is less than the rule.
- **SHOULD:** count strokes against the picture. On today's page a digger's four cells come round about every 0.45 s (ran), and the drawing hook in v26_cuter.mjs can see them. Otherwise say in a NOTE that the number is not checked.
- **SHOULD:** allow about 0.25 s after an event, or put the figure to the lead.

## 5. SN3a: PARTLY
- **Rule:** SN3, "At 2x and 4x sounds are thinned, never sped up: no one name plays more than eight times a second."
- **Its set-up works (ran, G.sounds left empty):** three digs given and three digging at once, at both speeds. At about 2.2 strokes a second each, three diggers would make about 13 a second at 2x and 27 at 4x, so the limit really is pressed.
- **Could fail on a good page:** it takes "a second" as any second of the player's watch. That is a fair reading; a page that counts eight in each fixed second would fail, with the counts shown. It also takes `G.sounds` to hold what is left after thinning ("would have played").
- **Could pass on a bad page:** a page that drops nearly all `dig` sounds at 2x and 4x passes. The set-up asks only for 20 entries of any kind.
- **Name:** clear.
- **SHOULD:** also ask that `dig` is still heard, some each second, while two or more dig.
- **COULD:** count the strokes due and say in the note whether the limit was reached. "Never sped up" and the place from left to right cannot be read from `G.sounds`.

## 6. C3b: PARTLY
- **Rule:** C3, "drawn at 0.8 of full size about their feet, in every pose"; C2, "the cell, its feet point and the size a cell is drawn at are as before".
- **Its measuring works (ran with V26_TRY=1):** every pose came out at exactly 1.00 of the size before, feet within 1.44 units (2.5 allowed). The 0.8 is TAPS' own and the 0.025 allowance is safe.
- **Could fail on a good page:**
  - It knows a sheet by its file name, and a coat by a number equal to the file's number. TAPS promises neither how a sheet is loaded nor that `coat` is a number. With sheets loaded through `fetch` and `createImageBitmap`, or a scaled copy of a whole sheet, nothing is matched and it says "none drawn in this pose", which looks like the page's fault.
  - "At work: a little one was seen" depends on luck. From today's coat order, with 4 of the 84 possible choices of three coats no little one works in the five levels (ran).
- **Could pass on a bad page:** one working pose is enough. A little digger drawn full size passes if only a little guard was seen. In my run (coats 2, 4 and 6) guard was the only one. Climbing is never looked at, and gliding is mixed in with falling.
- **Name:** clear, but "at work" should say which jobs were seen.
- **SHOULD:** stop first with "shape not understood" when the sheets or coat numbers cannot be matched.
- **SHOULD:** give the jobs to little ones on purpose; print as a NOTE every pose in which none was seen.

## 7. Z2: PARTLY
- **Rule:** Z2: one critter in the first lemming's coat, about three quarters across, from `hero_N.webp`, level behind at the pinch's greatest zoom, blinks once, then waves, about 1.4 s, back over about 1.2 s, shrinking to its real size; the clock waits.
- **Zoom (ran):** the pinch reaches `G.view.z` 2.6 at 390 wide. That is 3.2 times the whole-level scale (390/480), so it agrees with TAPS.
- **Could fail on a good page:**
  - "One critter" counts drawings, not critters. A soft shadow made from the same cell, or a cross-fade between two cells, fails as "more than one".
  - The sheet is known only by its file name on the image. Loaded as a blob it is not seen, and the check says no critter was drawn.
  - If the critter is on a canvas of its own that is wiped by setting its width, the hook keeps old places. The shrinking test takes the first it finds, so it could read an old size.
  - The order of the four cells is a guess (TAPS' order). The name says so and the cells are printed.
  - Times (1.0 to 1.9 s, 0.9 to 1.6 s) and size (0.6 to 0.9) are guesses, but wide. At 430 wide, a little first lemming drawn at 0.8 would be 0.56 across and fail.
- **Could pass on a bad page:** it does not look at where the critter stands (by the burrow), at the hop into the hole, or at the softened level. The figure 3.2 is not compared.
- **Name:** clear.
- **SHOULD:** count drawings at one place as one critter, and use the newest.
- **SHOULD:** if no `hero_` picture was recognised, say "sheet not recognised".
- **SHOULD:** check that the critter stands by the burrow in the last looks of `'out'`.
- **COULD:** compare the zoom with 3.2 times the whole-level scale; print what changed when "the clock waits" fails for lost or counts.

## 8. H1: PARTLY, one MUST
- **Rule:** H1: a row above the title of those who got home, in their coats, little ones little, waving out of step, one row at 360 wide, no scrolling at 360 by 640, `G.drawn.endRow`.
- **MUST (from reading):** "scrolls" is true for any element in the card whose `overflow-y` is `hidden` and whose content is taller. Hidden is not scrolling. A row cropped to hide the empty top of the cells is a natural way to build this, and it would fail as "scrolls true" with nothing to say why. Count only `auto` and `scroll`, and name the element.
- **Could fail on a good page:**
  - It measures from the first moment the card can be seen, while it is still fading in (ran: the fade is on the real clock). If the row or card also slides or grows in, one lemming can be counted at two places, or its mean width be off by more than the 0.06 allowed.
  - A row drawn in a way the hook cannot see (a picture made from a canvas, blob sheets) reads as "0 places with a lemming drawn".
  - Both wave pictures, with the old wave as cell 15, are a guess for the row. The name says so.
- **Could pass on a bad page:** `#end` is not the visible card but the whole area above the job bar (ran: 360 by 548 at 0,0). "Every one inside the card" and "the card fits" are therefore nearly always true. A button pushed down behind the job bar (548 to 640) would pass.
- **Name:** clear, but "the card" is really that whole area.
- **SHOULD:** wait until the card has come to rest before measuring.
- **SHOULD:** judge the fit by the title, text and buttons: all on screen, above the job bar, each one tappable.
- **COULD:** always run it with "All games" shown, the tallest card.

## Sentences that no scenario in the two files seems to test
I searched both files. Things only an eye or ear can judge are left out.

**Loading**
- LD4: a picture that never answers at all (neither arrives nor fails). TAPS gives no time limit, so this is a question for the lead.
- LD3: a level opened by the arrows while its pictures are still on the way. Only first openings are held back.

**Sound**
- The opening words: "no sound files" (no audio file is ever asked for).
- SN1: `busy` for tunnelling, slanting and building (only digging is looked at).
- SN2: one entry for each stroke; `job_climb`; `button` on the other buttons (job buttons, level arrows, Start again, "All games", the sound button).
- SN3: a sound comes from where its lemming is, left to right. `G.sounds` has no field for it: a question.
- SN4: "the speaker shows which" (the picture changes); that no sound is made while sound is off (only `G.soundOn` and `G.music.on` are read).
- SN7: `G.music.tune` is never looked at.

**Cuter**
- C2: the job buttons show the new look.
- C3: little ones climbing.
- Z2: the critter stands by the burrow (First Snow: at the left side); the level behind is softened; it hops into the hole; a close-up sheet that is slow rather than refused ("never waits for it"; Z2c only refuses it, and LD5c holds it with the opening skipped).
- E2: the three pale strokes at take-off; the warm light, about 70 units wide, that brightens as each goes in.

## What I did not do
- I did not open `index.html`, `engine/view.js` or `engine/replay.js`. A search and a listing touched none of their text. I looked at `tests/sim.mjs` in part, which imports from replay.js.
- I did not open the first checker's REPORT.md, or run the eight on a page with 2.6 (there is none).
- I read the other scenarios in the two files only to follow the helpers and list the gaps. I did not judge them.
- I ran C3b, H1 and Z2 (with Z2b to Z2d) with V26_TRY=1, one at a time; SN2a and SN3a only in a copy with the "is it there" gates bypassed. I did not run LD4c, LD5a or LD6b themselves.
- One slip: I ran a read-only `git status` once, although the brief says no git. It changed nothing.
- No file of the tests was changed. My scratch files are in `check26/scratch/`.

### Helper F2 (mends to the loading and sound checks)

# helper F2: the eight mends to tests/lib/v26_loading_sound.mjs - DONE (copy from before: v26_loading_sound.before.mjs)
1 landing = fall -> not fall, or still falling with `fall` gone down. land_check.mjs (rules): every landing found at 0.05 s looks, none false.
  At 0.1 s looks two idle runs still miss some (turn-back 29/30, up-and-over 5/10): a short fall, then a longer one. Not mended further
  (the brief fixes the rule; the scenarios that match 'land' look every 0.05 s while anybody falls).
2 cardUp/endUp (displayed: client rects, no display none / visibility hidden; opacity not asked) used by win10, win8, toomany, stuck only.
  `card`/`end` (seen) unchanged for SN1b and the rest. Today's page hides #card and #end with display:none (disp_probe.mjs).
3 match(): never before the look (k), at most 0.25 watch s after. lo/hi removed (guard_walk, win*, toomany, stuck too).
  Decided: 'play' on Play and "not from an idle lemming" (strokes) use the same 0.25 s.
4 one NOTE (same text, printed once a run). 5 new SN3 check per speed: no gap over 1 s in 'dig' while three dig (and at least one).
6 5 x (0.3 s of clock + 0.3 s real) before counting. 7 ERR_CONNECTION_REFUSED console lines after web.close() removed. 8 NOTE.
Trials in fix26/trial/ (copy of check26/scratch with my file): SN2a 26/26 PASS.
today.txt: 36 FAIL 0 PASS, 38 s. j3.txt: J3 alone, 1 PASS, nothing of mine.
Not exercised: mend 6 (no page shows the failure words).

### Helper F3 (mends to the Cuter checks)

# Helper F3: mends to tests/lib/v26_cuter.mjs (all eight made)

Decisions
- 2: "at rest" = opacity 1 up the chain and no animation running or pending on #end or inside it, 3 samples in a row. Endless
  animations (iterations Infinity) are not waited for. After 3 s: a "set up:" FAIL (H1), then measuring goes on.
- 3: top bar = bottom of #top / #chips; job bar = top of #tray; "the card's own content" = inside the padding of the nearest
  element holding title, text and buttons. A row lemming is its body box (0.32-0.76 across, 0.42-0.86 down).
- 4: matched = a lemming beside the draw wears that sheet's coat; under 8 in 10, a coat never drawn from, or no coat-sheet
  draw -> fail after the first level. Each level is played twice (second: working jobs wait for little ones); a guard is
  given to a little one only if still none has worked. Door not seen for both: NOTE (was a FAIL).
- 5: one place = centres within 0.3 of a cell width. Left half = middle <= half the screen + 1 px. No 'close' looks at all:
  the burrow and left-side judgements and the "not recognised" words are left out.
- 7: made at registration (so --only cannot drop it), not when run without --with26.

FOR THE LEAD (mend 6): engine/rules.js line 731 counts the lemming itself among those leaving, so the one held back to wave
is number need-1 to reach the door (7th of Dig Down), not the need-th. The check says need-th, as told. On today's page the
existing E1 (scenarios.mjs, same rule) FAILS for this: lemming 1, 2.00 s, number 7, need 8.
<!-- helpers' progress: end -->
