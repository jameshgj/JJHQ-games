# Critter Escape: tests up to date (TAPS 2.6)
READY: the browser tests are at TAPS 2.6 and pass on today's page but for one check left red on purpose (a fault in the rules); the checks for 2.6 are written, switched off until `--with26`, and have never met a page that has 2.6.

On today's page (2.5) the last pass gave 825 scenario checks, 824 pass. The one that fails shows that the rules hold the
wrong lemming longer at the door (see "One fault"). No page with 2.6 exists yet, so none of the 49 scenarios written for
it could be run against one.

Branch `work/critter-escape-tests`, cut from `studio` at 811ee12. Brief: "## Step 5b" in
`burrow/PLAN-LEVELS-6-10-briefs.md`. Changed: files under `burrow/game/tests/` and this note, nothing else.
Everything below was run on one pack of this branch's game (`node critter/tools/pack.mjs out/messy/pack26`, ten levels,
index.html sha256 3bac64fafd39aa3297dd60c5e08b343bf50b6961ae5e5f1d86ca42acb05ab36d), on this chat's two-core cloud
machine, on 31 Dec 2026. The run logs stay on that machine (`/home/claude/work/out/messy/`): they are not pushed, and every
number can be made again with the commands in `tests/FULL_RUN.md`.

## Done
- PART 1, the suite brought to the page as it is (2.5: no "Show me", no slow time, the opening look, going home, coats).
  - `tests/scenarios.mjs` (with `tests/lib/messy_common.mjs`, `tests/lib/messy_play.mjs`): every press of "Show me" and every
    read of the slow-time switch is gone; the demo is started by `window.__showMe()` where a check needs it. New from TAPS:
    each card and the pause bar have exactly the buttons TAPS gives them and "Show me" is nowhere (A1, A2, S1, S4, S5, P4);
    the hook only with `?qa=1`, and film mode (A2b); nothing slows the clock, measured with the stopped clock at 1x, 2x, 4x
    and once in real time (J6, J6d, J6c); the opening look (Z1, Z1b to Z1e, Z1r in real time); going home (E1, E1b, E1c);
    coats (C1, C1b to C1e); a Dig, Slant and Tunnel on a stair over nothing (R1e).
  - `tests/messy_taps.mjs` (random play): no "Show me", no slow time, still all ten levels; after every action it now also
    judges A2, J6, T5, Z1, E1, each card's buttons and the clock's exact rate; the tester itself starts the demo now and
    then by the hook (printed in the action list, so a replay is exact). Ready for 2.6 behind `--with26` (sound buttons,
    "Loading…", `G.sounds`, `G.loading`, little coats, leave stages, the end row).
  - `tests/phone_qa.mjs`: all parts without "Show me" and slow time (the demo checks run on a second `?qa=1` page; the slow
    checks became "nothing slows the clock"); new switches `--with26` and `--http`.
  - `tests/check_packed.mjs`: new switch `--http` (serves the build instead of opening it from disk); no check changed.
  - `tests/lib/messy_clips.mjs`: runs again on today's page (no new sheets). `tests/README.md` brought up to date.
- PART 2, the checks for 2.6, from TAPS alone, in two new files that `tests/scenarios.mjs` registers. All are tagged `v26` and
  skipped unless `--with26` is given; `--only v26 --with26` runs just them.
  - `tests/lib/v26_loading_sound.mjs`: 36 scenarios (about 109 check lines in the source). LD3a to LD3c, LD4a to LD4e, LD5a to LD5d,
    LD6a, LD6b, LD6r (the 6 second and 1 second aim, real clock), SN1a, SN1b, SN2a to SN2j (every name SN2 gives but
    `job_climb`: no level gives Climb), SN3a, SN4a to SN4c, SN5a, SN6a, SN7a to SN7c.
  - `tests/lib/v26_cuter.mjs`: 13 scenarios (about 72 check lines in the source). C2, C3, C3b to C3d, Z2, Z2b to Z2d, E2, E2r (the
    counter's bump, real clock), H1, H1b.
  - With `--with26` the older checks expect the 2.6 form where 2.6 changes a thing (the sound button on the start card and
    the pause bar; `'close'` as the first value of `G.intro`).
- PART 3, `tests/FULL_RUN.md`: how each of the four machines gets ready, how to tell whether the page has 2.6, the four
  command lists A to D with what each writes and how long it takes, how to replay a flagged game, how to tell a test's
  fault from the page's, what has never been run. New seeds: C 41001, D 43001 (used so far by anyone: 5001, 6001, 7001,
  8001, 12001, 13001, and 26001 and 31 in this chat).
- THE INDEPENDENT READING. Two Opus helpers that wrote none of it read sixteen of the new checks against TAPS (the brief
  asked for ten): eight of part 1 and eight of part 2. Their reports are the appendix of this note, word for word. Verdicts:
  six "tests what TAPS says", ten "partly", none "no"; four MUST mends (one in E1, two in SN2a, one in H1) and the SHOULD
  mends I chose (listed under "Checked") were then made by Sonnet helpers and tried.

## Not done
- Nothing of the brief is left open. What could not be done: running any 2.6 check against a page that has 2.6.
- Not taken from the checkers' lists (their reports say why they matter): random play opened with `intro=1` so that taps
  fall inside the opening look; counting a digger's strokes against its `dig` sounds; LD5a asking for all of the next
  level's pictures; a level opened by the arrows while its pictures are still coming; a picture that never answers.

## Checked (what, how, by whom, the numbers)
All on today's page, pack26, by Sonnet helpers running the tests and by me reading their traces; the last pass is mine.
- THE LAST PASS, on the finished tree (my run, nothing else on the machine but light reading):
  - scenarios, 390x844, `--home`, no `--with26`: 825 checks, 824 pass, 1 fail, 1530 s.
    The one failure is E1's, the fault under "One fault". No console or page error in any scenario.
  - the real-time set alone (`--only P3,A5,LD1,J6,P4c,Z1r`): 35 checks, 35 pass (180 s).
  - the 2.6 scenarios on today's page (`--with26 --only v26`): 49 checks, 0 pass, 49 fail (90 s), as it must be on a 2.5
    page. Every one stops at its first look with a FAIL that says what the page has not got (`G.loading`, `G.sounds`,
    `little`, `'close'`, …): no crash, no long wait.
  - the new part 1 scenarios once at 360x640 without home (`--only Z1,E1,C1,R1,A2,J6,P4`): 163 checks, 162 pass, 1 fail
    (390 s): the same E1 failure and nothing else.
- Before any change, the scenarios exactly as they were on `studio`, same pack, 390x844, `--home`: 642 checks, 542 pass,
  100 fail (1259 s): what the 2.5 page changes had broken in the tests.
- The shake-down of part 1 (helper A): 776 checks, 772 pass, 4 fail (1992 s); all four the checks' own fault (P3 three
  times: it counted the 8 seconds from Play, the page counts them from the end of the opening look; A6b once: the end
  card read before it had faded in); mended and run again.
- Random play (helper B's test, my rerun on the tree after both part 1 helpers; since then only `scenarios.mjs` and the two
  new files have changed): 30 games, 3 a level, 390x844, `--home`, seed 26001: 0 flags (473 s); the test started the demo
  by the hook 22 times. B's own first run of the same 30 had 1 flag, the test's
  fault (the doorway's painted arc taken for a ring on nobody; mended, that seed replayed clean), and a smoke run before it
  (seed 31, 10 games) one more of the test's (the end card read while still fading in).
- `phone_qa fix 390` (every level won by real touches on the wall clock): 21 ok, 0 FAIL, twice (732 s, and 799 s in my rerun).
  Also once each at 390x844: `controls` 52 ok, `chosen` 19 ok, `v22` 30 ok (after one mend of the test: a second Guard tap
  fell on the first guard, G1).
- `check_packed`: 62 ok, 0 FAIL from disk, and 62 ok with `--http`.
- The clips: every sheet ran (`c25` in 47 s; all sheets 166 s, `a7` 29 s). Nobody has looked at the pictures.
- The checkers' MUST and SHOULD mends, each tried by the helper that made it:
  - E1: the end card is never on the page, fading in or not, while anybody is listed as leaving (the old check asked more
    than TAPS); the counter check says only what TAPS says; the longer stay only for the lemming that makes the pass mark
    (this is the check that fails: "One fault"); each lemming is listed from the very step the rules have it going out, also
    beside another; no overlap seen is now a failed set-up, not a note.
  - Z1: the two parts timed separately; the last picture is the whole level; without `--with26` the first picture has the
    zoom button's own scale and shows the way in; only a CSS animation counts as a pulse; taps on Pause, the speed button
    and the zoom button skip the look too; the short version really eases out; a level come back to by the arrow does not
    get the full look again.
  - C1: with the eight sheets refused the one coat is the first (C1b); sheets held back and then let through: first coat,
    not blank, then each its own coat (C1c); one coat for a whole game, at work, falling and going in (C1d); from the
    drawing itself, nine pictures for nine coats and the shared coat from one picture (C1e).
  - R1e: on First Snow the moment must be found; the stair is whole afterwards and the walker walks on; Dig, Slant and
    Tunnel all refused, nothing spent.
  - SN2: a landing inside one step is no longer missed (tried on the rules: every landing found at 0.05 s looks); the
    cards' moments are when the card is put up, whatever its opacity; a sound may come up to 0.25 s after its moment. On a
    stand-in `G.sounds` fed from the rules' own events SN2a then gave 26 of 26 (24 before).
  - H1: `overflow: hidden` is not scrolling; the card is measured at rest; "fits" is judged by the row, title, text and
    buttons being whole on the screen and clear of the job bar. On stand-ins put in from outside H1 and H1b pass, and a
    button moved behind the job bar fails.

## Not checked
- ANY 2.6 CHECK ON A PAGE THAT HAS 2.6. What was tried instead is the machinery, on today's page: holding and refusing
  requests; a server of the test's own and a second visit with the server closed (today's page does open from the
  cache); the slow line; the hidden page; counting audio contexts; the hook on what is drawn (today's cells, sizes and
  feet point); stand-ins for `G.sounds`, `leaveStage`, `endRow` and the counter's bump. Never exercised at all: LD3 and
  LD4 past their first wait, LD5a, the close-up from a `hero_` sheet and a critter of close-up size, a picture put on the
  page as an element, `win8` with a right sound. Expect faults of the tests on the first 2.6 run.
- Scenarios at 360x640 in full, with or without home (only the new part 1 scenarios, above); 430x932 as a size of its own;
  the scenarios without `--home` at 390x844.
- Random play at 360x640, at 20 a level, and with `--with26` beyond one game (which gave the six flags expected on a 2.5
  page).
- `phone_qa` at 360, and its parts `play`, `wrong`, `same`, `landscape`, `speed`, `load`, `lasting`, `cover`, `sheet` (`speed` and
  `lasting` were rewritten to play by taps and only syntax-checked; `wrong` knows a wrong move for five levels of ten).
  `--http` with `phone_qa`: one level only.
- Hardly any check was proved against a page built to break it: the checkers reasoned from the tests' code, and only a
  few stand-ins were bent on purpose, all for the Cuter checks (a scrolling strip, a button behind the job bar, coat
  names in place of numbers, sheets drawn from blobs).
- What only an eye or an ear can judge (nobody looked or listened): the peeking critter, the door, the turn, hop, wave,
  the glow; that the nine coats look different (C1e shows nine pictures, not how they look); and for 2.6 the hats and
  scarves, the rounder shape, the job buttons' new look, the softened level behind the close-up, the hop into the hole,
  the three pale strokes, the warm light, the speaker's picture, and every sound.
- Sentences of TAPS that no check tests are listed at the end of each checker's report (appendix). The ones that could be
  tested and are not: a level opened by the arrows while its pictures are still coming (LD3); a picture that never
  answers (LD4); `busy` for tunnelling, slanting and building (SN1: only digging is watched); `button` on job buttons,
  arrows, Start again, "All games"; that nothing is added to `G.sounds` while sound is off; little ones climbing (no level
  gives Climb); the ghost finger being drawn (A2); dragging the view when the paused band is too spread out (P4).
- The rules-only tests (`rules_fair`, `fuzz_rules`, `sim`, `solve`, `sweep`) are not this job's; `rules_fair` gave 480
  passed in the setup self-test. No real phone.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
### What to merge
`burrow/game/tests/`: `scenarios.mjs`, `messy_taps.mjs`, `phone_qa.mjs`, `check_packed.mjs`, `README.md`, `FULL_RUN.md` (new),
`lib/messy_common.mjs`, `lib/messy_play.mjs`, `lib/messy_clips.mjs`, `lib/v26_loading_sound.mjs` (new), `lib/v26_cuter.mjs`
(new); and `handoff/critter-escape-tests.md`: the tip of this branch. `burrow/tests-notes/` is untouched: its `TESTS_READY_25` is replaced by
`tests/FULL_RUN.md`. Nothing to look at by eye in this job; the clip sheets were made on this machine and not pushed (they
are run output; `node tests/lib/messy_clips.mjs --build <pack> --out <folder>` makes them again in under three minutes).
The tally the brief asks for:
- scenarios: by check names in the source, against the file as it was on `studio`: 62 added, 29 reworded (26 with new
  words; 3 with the old words and a new expectation: P1, P1b, P3), 15 removed (the three checks of the "Show me" button
  itself, eight of slow time, four of its switch). The first helper's own count after its writing was 44 added, 30
  reworded, 15 removed; the mends after the first reading added 21 names more, reworded nine and dropped one. By run:
  642 checks before (100 failing, many scenarios stopping early), 825 now.
- random play: 43 judgements added (22 on both pages, 21 only with `--with26`), 5 reworded, 10 removed (all slow time or
  its switch). Phone test: 8 added (4 of them only with `--with26`), 29 reworded, 7 removed. Clips: 4 sheets reworded, 1
  removed (slow time on and off). `check_packed`: none.
- for 2.6: 49 scenarios added (about 181 check lines in the two files' source; more when they run: several are in loops).

### One fault (the rules), and the one check that fails for it
TAPS E1: "About 1.2 seconds a lemming". On every level ONE lemming is held 0.85 s longer at the door (2.00 s in all).
Who it is meant to be is written in two places: `engine/view.js`, the comment above `leavingOf` ("b.wave more for the one
who makes up the number"), which I read only to judge this failure, and `burrow/STATUS.md`, 28 Dec ("the one who completes
the level turns and waves first"): the lemming that makes the pass mark. The rules give it to the lemming BEFORE that
one: the seventh to reach the door on a level that needs eight. `engine/rules.js` line 731 sets `b.state = 'exit'` and
only then counts the lemmings in `exit`, itself included, against `need - 1`. TAPS mentions no longer stay at all.
- Seen in the page: `node tests/scenarios.mjs --build <pack> --size 390x844 --home --only E1` prints
  `FAIL E1 each is in it for about 1.2 s of the game's clock (0.9 to 1.8; only the one that makes the pass mark, number 8
  to be listed, may be longer, up to 2.7) :: saw lemming 1 was drawn leaving for 2.00 s of the game's clock; it was number
  7 to reach the door, and the level needs 8`. At 4x it is lemming 9, still number 7: it goes by arrival, not by lemming.
- Seen on the rules alone, all ten levels' own solutions: the lemming with `wave` 0.85 is the 7th to enter `exit` on every
  level (ids 9, 9, 5, 3, 7, 1, 3, 2, 6, 9 in A6's order).
- To settle (yours): either the rules give it to the eighth and TAPS E1 (and E2) says that the one who makes the pass mark
  waves longer, or nobody is held longer. The check passes in both cases as it stands. If the seventh is to stay, TAPS
  must say so, and the two places that name who may stay longer must name the lemming before the pass mark instead:
  `wavers` beside scenario E1 in `scenarios.mjs`, and the line under the same words in scenario E2 of `lib/v26_cuter.mjs`.
  Until then E1 fails once in every scenario run, at every size; `tests/FULL_RUN.md` tells the four chats so.
Nothing else that the tests met is, in my judgement, the page's fault.

### Where TAPS does not settle what the page does today (seen, not judged)
1. P3. "…has not touched the screen for 8 seconds": the page counts the 8 seconds from when the clock starts, after the
   opening look. With no tap after Play the line came 10.46 s after the Play tap (game time 8.02). The check now looks
   9.5 s after the clock starts.
2. E1. Today the picture of a lemming going in ends at the very step the rules count it home (10 of 10): it is drawn
   inside the rules' 1.15 s at the door. So your sentence "the home count ticks when the rules count it, not when the
   picture ends" cannot be told apart on this page. The checks hold either way: the counter shows the new number at the
   step of the count, and the end card is never on the page while anybody is listed.
3. Z1, "any tap skips it at once": what else the tap does is not said. Seen: a tap on Pause during the look also pauses;
   on the speed button also goes to 2x; on the zoom button leaves it unlit. A level played before and come back to by
   the arrow gets the short version (0.40 s); TAPS says only "in full the first time", the check asks only "not the full
   one". "Pulses twice" is read from the CSS animation's count (`teach`, twice).
4. R1 on a stair, for a Tunnel: the page says "No wall ahead to tunnel." (R3's line), not "There is nothing there to dig."
   Both sentences apply; the check takes either. R1e finds its place from `G.grid` (the page's ground), which T1 to T7 do
   not promise; if it goes, R1e fails as a set-up and says so.
5. Tidy-ups in TAPS: T4 still lists `#endWatch` (the checks ask that it is absent or hidden); P4's last sentence, "The
   setting is kept for the visit, and remembered for next time", has had no setting to speak of since 2.5 (SN4 says it
   for sound); A6's open point (b) still holds (the right arrow on Level 10 leads to Dig Down).
6. Small ones from random play and the phone test: whether the line clears at once when a chosen lemming is let go;
   whether a tap on "Loading…" adds an entry to `G.answers`; "Watch again" is a tap that starts the demo, but only inside
   a demo the tester started.
7. LD1 passes today, but on its slow line the level was playable only after 46 s (and not within 40 s on LD6's line):
   that is what LD3 to LD6 are for; `LD6r` will print both times on the 2.6 page.

### Questions for 2.6: where TAPS did not say enough (no check written, or the assumption named in the check)
Loading
- LD4: a picture that never answers at all: TAPS gives no time limit (no check). After "Try again", does the page again
  try twice by itself (not judged)? Does the failure card keep the sound button and "All games" ("one button" leaves
  those two out)?
- LD5: what the card shows when the next level's pictures failed and "Next level" is tapped, and whether `next` must then
  read `'failed'` (LD5d only asks that this level still plays). May files of the next level that are not pictures be
  fetched ahead (allowed)? `next` is taken to be `'none'` on Level 10.
- LD3: "flat colours": how flat? Printed as a NOTE (the share of the six commonest colours), not judged; judged are "not
  blank" and "ground and open air differ in colour" at places taken from the level's own ground.
- LD6: the test's own server sends `Cache-Control: max-age=600` as a static site does, and gzip for the timed aim; the
  games site's service worker is not tested.
Sound
- Which taps play `button`: a job button, "Resume" (taken as `pause` or `button`), the sound button itself, a tap on a
  lemming or on empty ground? Checked: Play gives `play` and no `button`; Pause `pause`; the speed button `speed`; the
  zoom button `button`.
- Are "None of those left." and "It is going home." a `refused`? Is `land` played for every fall that is survived, however
  small (assumed yes: 67 on Dig Down)? Does `fall` ever play for a lemming with a glider (checked as no; "far enough to
  hurt" is taken from the rules' own limit)? Does `build`'s `n` start at 0 or 1 (either is taken) and start again on each
  stair?
- While sound is off, are entries still added to `G.sounds` (not judged)? Does the thinning at 2x and 4x show in `G.sounds`
  (assumed yes)? With `?qa=1`, is `navigator.audioSession.type` set (judged without `?qa=1`, only noted with)?
- No field tells where a sound comes from, left to right, nor the wind, nor each lemming's voice: no check. `G.music.on`
  is read as "the tune is playing now", `at` only as a number that never goes down, `G.music.tune` is not judged.
Cuter
- The sheets' layout. TAPS gives cell numbers (31, 32, 33), not the grid. Assumed, and said in the checks' words: cells of
  256 by 320, eight across, counted row by row from 0 (today's sheets fit); the old wave cell is 15; a `hero` sheet holds
  640 by 800 cells in TAPS's order (front, front_blink, wave, wave_1); coat N is `lem_N.webp` and `hero_N.webp`, 1 is
  `lem.webp`. "As before" for a cell's size and feet point is today's page, measured (55 units wide times a number per
  lemming from the rules' `lane`; feet half way across, 0.86 down).
- `G.drawn.leaveStage`'s shape (read as a map by id, a list beside `leaving`, or a list of `{id, stage}`; anything else
  fails with "shape not understood"). Is `endRow` in any order, and drawn in that order (not checked)? Is there a row
  when a level ends by "Finish here" with some left behind (not tested)?
- Is a little first lemming's close-up also 0.8 of the size (0.6 of the screen is the least the check takes)? Do the
  frames where it turns to face us belong to `'jump'` (seven looks in ten of a stage must be its named cells)? Does "about
  14 units off the ground" mean the cell moves, or the lift drawn inside the joy cell (the cell's feet point is what is
  measured)? Which clock does the counter's bump run on (either is taken)?
- "Standing by the burrow" is read leniently: the critter no further than its own width from `G.drawn.burrow`; on First
  Snow in the left half of the screen.

### What the first run on a 2.6 page should know
- Run with `--with26` (`tests/FULL_RUN.md` says how to tell). Without it a sound button is reported as a fault at once.
- E1 (and E2, same rule) fails for the longer wave until that is settled.
- `check_packed` and `phone_qa` open the build from disk; if 2.6 fetches a level's pictures in a way a page on disk may
  not, use their new `--http`.
- A failure with the words "shape not understood", "sheet not recognised" or "set up:" is the test saying it could not
  read the page the way it assumed: look at what it printed before blaming the page. The second checker's report
  (appendix B) lists, check by check, what each leans on that TAPS does not promise: the first places to look.
- `V26_TRY=1` (environment) makes the Cuter scenarios go on past what is missing and calls coats 2, 4 and 6 little. It is
  the helper's tool for trying the machinery on an old page. A run with it always fails one `ERR` check and judges nothing.

### What I decided where things were unclear, and why
- The `add_repo` tool is not offered in this chat; the repository was already attached, so I cloned with plain git.
- No pull request: WORKERS.md says the lead fetches the branch, and a pull request would send James a notice.
- Commit messages carry "Co-Authored-By" but not the "Claude-Session" link this chat adds by default: the repository is
  public and the rule is no private link. The link got into four commits (my first, three of a helper's); I rewrote my
  own branch twice to take it out (10:00 and 11:50 Pacific, before anything was built on it). The Level 10 worker's
  commits carry such a link: your call.
- Part 1 went to two Sonnet helpers side by side on different files (scenarios and the two lib files; everything else),
  because one helper could not hold it all. Part 2 went into two NEW files so that two helpers could write side by side
  without sharing a file; I wired them into `scenarios.mjs` myself (ten lines: two imports and a toolbox), the only test
  code I wrote (I also filled the times and switches into `tests/FULL_RUN.md` and four lines of `tests/README.md`). Mends
  after each reading went to further Sonnet helpers, one file each. Every helper saved through one
  script that copies `tests/`, commits and pushes this branch only.
- One fault, one red check: after the first mend the wave failed four checks; three of them no longer judge it.
- The clips got no new sheets (the brief did not ask); see "worth doing".
- COMMAND-CENTRE rule 12 (status to memory every four hours) was not followed: my start instructions say not to write to
  memory. This note is the status.

### Worth doing, outside this brief
- A clip sheet of the opening look, the going home and the nine coats, and for 2.6 of the close-up, the jump and the end
  row: these are what only an eye can judge, and nothing shows them to anyone today.
- Random play with `intro=1` in some seeded games (taps at odd moments of the look).
- `phone_qa`: run its rewritten parts `speed` and `lasting` once; teach `wrong` a wrong move for levels 6 to 10.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. Nothing was installed beyond `toolkit/setup.sh --no-blender --no-assets`.

<!-- helpers' progress: begin -->
## Appendix: the two checkers' reports, word for word
Each wrote none of the checks it read and saw none of them being made. Their MUST mends and the SHOULD mends listed
under "Checked" were made after these reports were written, so some of what they fault is mended above.

### A. The first checker (Opus): eight of the new checks of part 1

### Checker's report: eight new checks against TAPS 2.6 (step 5b)

Judged from the text of the tests and TAPS. "Could pass" and "could fail" are reasoned from the code of the tests; I built no
broken page to prove any of them. What I ran is at the end.

Verdicts: Z1/Z1b PARTLY, Z1d PARTLY, E1 PARTLY, C1b PARTLY, R1e PARTLY, A2b YES, J6/J6d YES, messy glance YES (narrow for Z1).
One MUST (E1). Nothing I ran failed.

#### 1. Z1 and Z1b: the opening look. PARTLY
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

#### 2. Z1d: the short version, the next level, "Play again". PARTLY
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

#### 3. E1: going home (with E1b, E1c). PARTLY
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

#### 4. C1b: the eight extra sheets refused (and C1 above it). PARTLY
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

#### 5. R1e: a Dig or Slant on a stair over nothing. PARTLY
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

#### 6. A2b, with cardOnly and showMe. YES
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

#### 7. J6 and J6d: nothing slows the clock. YES
- For: "Nothing slows the game: not a tap on a job button, not choosing a lemming, nothing. Time runs at the speed the speed button
  shows"; "The setting and its switch are gone".
- Measures game time against watch time after a job tap, the lit button, choosing (at 1x, 2x, 4x), another job, empty ground, a button with
  none left and L4 (at 1x). J6c does it without ?qa=1. messy_taps also measures the rate at every wait, whatever was tapped before.
- Could pass on a bad page: a slowing after a job is given by tapping the lemming (L1), or after a guard is chosen or released, is not
  tried here (messy_taps would probably meet it). A slowing of the picture alone would not show in G.time.
- Could fail on a good page: only if the level ended during a measurement; it did not.
- Names: clear.
- COULD: add "after a job is given by a tap on a lemming" and "after a guard is released".

#### 8. messy_taps: at a glance after every action, and each card's own buttons. YES, narrow for Z1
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

#### Sentences that no check in the two files seems to test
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

#### What I ran, and what I did not do
- Ran at 390x844 on pack26 with --home, one at a time: Z1d, R1e, C1b, E1 (with E1b, E1c), Z1b, A2b, J6d. All passed. Another helper's
  messy_taps was running at the time.
- Did not run Z1 on Dig Down, J6, J6c, C1, A2 or messy_taps; for the scenarios I read the last run's output (sc390_touched.out), for
  messy_taps the code only. Nothing at 360x640 or 430x932, nothing with --with26.
- Read in full: TAPS, messy_common.mjs, messy_play.mjs and the named checks. Read in part or by searching: the rest of scenarios.mjs,
  messy_taps.mjs, rules_fair.mjs, fuzz_rules.mjs, phone_qa.mjs, engine/rules.js. "Untested" rests on reading and word searches
  of the two files, so a check worded unexpectedly could have been missed.
- Did not open index.html, engine/view.js or engine/replay.js. Changed no test. Made no broken page to prove a weakness.

### B. The second checker (Opus): eight of the checks for 2.6

### Second checker: do the eight 2.6 checks test what TAPS says?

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

#### 1. LD4c: YES
- **Rule:** LD4, "tries once more by itself; if that fails too the card says "The picture did not load." with one button, "Try again". It never waits silently." Also LD6's `'failed'` and P1's flash.
- **Could fail on a good page:**
  - The number of requests is read at the first look that shows the failure words, and "it does not go on asking" compares with that same reading. If start.jpg fails for the second time before the door picture's second request is out, the count is 1, or it changes later. The message prints the counts, but it reads as the page's fault.
  - "Exactly two requests" would also count a `<link rel=preload>`. TAPS speaks of tries, not requests.
  - A `console.error` by the page about the failed picture becomes an ERR fail (its words are shown).
- **Could pass on a bad page:** hardly. It counts requests, waits on both clocks, and then taps "Try again" and plays. It leaves the sound button and "All games" out of "one button", and its name says so.
- **Name:** clear.
- **SHOULD:** let the requests come to rest (about half a second with none new) before counting.
- **COULD:** allow for a preload; do not count the page's own console line about a refused picture.

#### 2. LD5a: YES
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

#### 3. LD6b: YES
- **Rule:** LD6, "on a second visit a level already seen opens with no network at all".
- **Its method works (ran):** with my own copy of its server (max-age=600), a second page in the same browser and the server closed, today's page opened and read "Play".
- **Could fail on a good page:** lines such as "Failed to load resource: ERR_CONNECTION_REFUSED" are not cleared after the server is closed (LD4 and LD5d do clear theirs). The first visit never presses Play and the second does. A page that fetches anything later than the first visit's quiet moment gets an ERR fail although the level opened and played.
- **Could pass on a bad page:** not that I can see for the level in the address. The first page is still open during the second visit, so the browser's memory could help a little.
- **Name:** clear.
- **SHOULD:** drop the refused-connection lines once the server is closed, or print them as a NOTE.
- **COULD:** press Play on the first visit too; close the first page before the second opens.

#### 4. SN2a: PARTLY, two MUST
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

#### 5. SN3a: PARTLY
- **Rule:** SN3, "At 2x and 4x sounds are thinned, never sped up: no one name plays more than eight times a second."
- **Its set-up works (ran, G.sounds left empty):** three digs given and three digging at once, at both speeds. At about 2.2 strokes a second each, three diggers would make about 13 a second at 2x and 27 at 4x, so the limit really is pressed.
- **Could fail on a good page:** it takes "a second" as any second of the player's watch. That is a fair reading; a page that counts eight in each fixed second would fail, with the counts shown. It also takes `G.sounds` to hold what is left after thinning ("would have played").
- **Could pass on a bad page:** a page that drops nearly all `dig` sounds at 2x and 4x passes. The set-up asks only for 20 entries of any kind.
- **Name:** clear.
- **SHOULD:** also ask that `dig` is still heard, some each second, while two or more dig.
- **COULD:** count the strokes due and say in the note whether the limit was reached. "Never sped up" and the place from left to right cannot be read from `G.sounds`.

#### 6. C3b: PARTLY
- **Rule:** C3, "drawn at 0.8 of full size about their feet, in every pose"; C2, "the cell, its feet point and the size a cell is drawn at are as before".
- **Its measuring works (ran with V26_TRY=1):** every pose came out at exactly 1.00 of the size before, feet within 1.44 units (2.5 allowed). The 0.8 is TAPS' own and the 0.025 allowance is safe.
- **Could fail on a good page:**
  - It knows a sheet by its file name, and a coat by a number equal to the file's number. TAPS promises neither how a sheet is loaded nor that `coat` is a number. With sheets loaded through `fetch` and `createImageBitmap`, or a scaled copy of a whole sheet, nothing is matched and it says "none drawn in this pose", which looks like the page's fault.
  - "At work: a little one was seen" depends on luck. From today's coat order, with 4 of the 84 possible choices of three coats no little one works in the five levels (ran).
- **Could pass on a bad page:** one working pose is enough. A little digger drawn full size passes if only a little guard was seen. In my run (coats 2, 4 and 6) guard was the only one. Climbing is never looked at, and gliding is mixed in with falling.
- **Name:** clear, but "at work" should say which jobs were seen.
- **SHOULD:** stop first with "shape not understood" when the sheets or coat numbers cannot be matched.
- **SHOULD:** give the jobs to little ones on purpose; print as a NOTE every pose in which none was seen.

#### 7. Z2: PARTLY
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

#### 8. H1: PARTLY, one MUST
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

#### Sentences that no scenario in the two files seems to test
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

#### What I did not do
- I did not open `index.html`, `engine/view.js` or `engine/replay.js`. A search and a listing touched none of their text. I looked at `tests/sim.mjs` in part, which imports from replay.js.
- I did not open the first checker's REPORT.md, or run the eight on a page with 2.6 (there is none).
- I read the other scenarios in the two files only to follow the helpers and list the gaps. I did not judge them.
- I ran C3b, H1 and Z2 (with Z2b to Z2d) with V26_TRY=1, one at a time; SN2a and SN3a only in a copy with the "is it there" gates bypassed. I did not run LD4c, LD5a or LD6b themselves.
- One slip: I ran a read-only `git status` once, although the brief says no git. It changed nothing.
- No file of the tests was changed. My scratch files are in `check26/scratch/`.
<!-- helpers' progress: end -->
