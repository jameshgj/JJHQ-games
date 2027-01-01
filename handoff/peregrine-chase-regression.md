# Peregrine: chase-regression
READY
All six runs finished and the one line that differs (P1: PASS on NEW, SKIP on OLD) is judged: a timing flicker. One thing about the title screen is for the builder.

Started by the hourly queue task. Job taken 2026-12-31 18:01 UTC; this note finished 2027-01-01 about 02:40 UTC.

- NEW: this branch, cut from the head of `peregrine-td` at commit `4afddca897c7606cff66353538f6eaba8b8412ca`. Nothing outside `handoff/` differs from that commit.
- OLD: `studio` at commit `ac98463d6115ed12553b567d290fd4693f70e423`, in a second folder.
- `peregrine-td` has moved on since: on 2027-01-01 at 02:32 UTC its head was `6f547a5`, 91 commits after `4afddca`, with `game.js` and `index.html` changed. Nothing in this note speaks for those commits.

## The short of it
- One line differs between NEW and OLD in the three tests: P1 "taps made while it says LOADING start, pause and hit nothing" (PASS on NEW, SKIP on OLD). It flickers: on OLD the test itself said SKIP once and PASS twice.
- No line shows the chase game flying differently on NEW.
- One thing for the builder, found in the printed numbers of two lines that pass on both: opened as `index.html#chase` and nothing more, the chase game's title screen is drawn with the flight's chase camera, not with the title's own camera. The line of `game.js` that does it is the same in both copies; what is new is that the chase game is now asked for with that word. See "For the lead".
- The helpers used 278,545 tokens, which is past the brief's stop line of 250,000. The last of them was the independent check; nothing was started after it. See "For the lead".

## Done
- Queue line marked taken; this branch made and pushed (first note at 18:02 UTC).
- Machine setup: `bash toolkit/setup.sh --no-blender --no-assets` on `studio`, READY in 51 s (Node 22.24.0, Chrome for Testing 159.0.8154.112, puppeteer-core 26.3.0, two cores, software drawing). The brief names neither option; I added both because this job only runs browser tests and needs neither Blender nor the textures.
- Start check: every way the three tests open the page starts the chase game on NEW (`__game.top` is false) and on OLD (`probe_start.log`). `sizes_test.mjs` needed no `PAGE=`: on NEW `gpucheck` in its address already asks for the chase game.
- The three tests on each copy, one at a time: six runs, all finished, none stopped or repeated.
- Comparison line by line, twice: by the helper (`compare.py.txt`, `compare_messy.txt`, `compare_fuzz.txt`) and by me with my own script (`lead_numdiff.py.txt`, `lead_numdiff.txt`).
- The one difference judged: four reruns of P1 alone, then a probe with clocks (`probe_load.log`).
- The printed values of lines that pass on both copies read through; one steady difference followed up with a probe (`probe_title.log`).
- An independent check of this note against the raw files (`check.py.txt`, `check2.py.txt`), and its six corrections made.

## Not done
Nothing the brief asks for is left undone.

## Checked (what, how, by whom, the numbers)

### The six runs
Run by Sonnet helpers through `run_one.sh` (`how_runs_were_started.txt`), each from that copy's `peregrine/tests/`. Seconds and exit codes are in the `.meta.txt` files beside the logs.

| run | copy | command | passed | failed | skipped | seconds | exit |
|---|---|---|---|---|---|---|---|
| new_sizes | NEW | `OUT=<folder> node sizes_test.mjs` | 4 of 4 sizes | 0 | 0 | 197 | 0 |
| old_sizes | OLD | `OUT=<folder> node sizes_test.mjs` | 4 of 4 sizes | 0 | 0 | 201 | 0 |
| new_messy | NEW | `FULL=1 node messy_test.mjs` | 163 | 3 | 7 | 10089 | 1 |
| old_messy | OLD | `FULL=1 node messy_test.mjs` | 162 | 3 | 8 | 10132 | 1 |
| new_fuzz | NEW | `SESSIONS=12 node messy_fuzz.mjs` | 11 of 12 sessions (4800 actions) | 1 | none | 3651 | 1 |
| old_fuzz | OLD | `SESSIONS=12 node messy_fuzz.mjs` | 11 of 12 sessions (4800 actions) | 1 | none | 3637 | 1 |

Exit 1 on the four long runs means only that some checks failed: each log has its closing line. The messy suite at full size took 2 h 48 min a copy on this machine (the brief expected an hour or more); the longest sections on NEW were F1 F2 2125 s, A3m 1992 s, P7 1345 s and F3 1293 s. No section took 1.5 times as long on one copy as on the other.

### Differences (a line that passes on one copy and not on the other)
Sizes: none. Fuzz: none (12 seeds on each, every verdict the same). Messy: 483 lines in each log, every line of NEW pairs with the same line of OLD, 173 of them checks; one verdict differs.

**P1 "taps made while it says LOADING start, pause and hit nothing": PASS on NEW, SKIP on OLD. Kind: it flickers (a timing check). Nothing shows a change in the chase game.**

The check opens the page, sends four taps 150 ms apart without waiting, and counts how many reached the page while the start button still said LOADING. It says SKIP when none did, because then nothing was tested.

| run | verdict | taps while LOADING | taps after | `fired` | `mode` at the check |
|---|---|---|---|---|---|
| new_messy (the full run) | PASS | 4 | 0 | 0 | title |
| old_messy (the full run) | SKIP | 0 | 4 | 0 | play |
| rerun_P1_new_1 | PASS | 2 | 2 | 0 | play |
| rerun_P1_new_2 | PASS | 2 | 2 | 0 | play |
| rerun_P1_old_1 | PASS | 2 | 2 | 0 | play |
| rerun_P1_old_2 | PASS | 2 | 2 | 0 | play |

The reruns are `ONLY=P1 FULL=1 node messy_test.mjs`, alone, in the order new, old, new, old (60, 71, 63 and 70 s; each 4 passed, 0 failed, 2 skipped). OLD gave SKIP once and PASS twice, so the verdict is not steady on OLD: that is the brief's third kind. NEW gave PASS all three times (4/0, 2/2, 2/2); the test itself never said SKIP on NEW.

To see what decides the count I ran a probe that does what P1 does at its start, with clocks in the page: eight rounds in one browser, three alone, three with a second page of the same game flying unattended, two alone again (`probe_load.log`; run by me on 2027-01-01, 02:17 to 02:31 UTC). In the suite P1 does not run alone: F7 leaves the suite's shared page flying in another context, F8 then runs for over seven minutes (437 s on NEW, 452 s on OLD), and what the shared page was doing when P1 began is not logged. The probe's second page was 2.4 to 7.3 s of game time into its flight when each round was read. So the probe shows what a busy second page does to the count; it does not rebuild the suite's own moment.

Taps while LOADING / taps after, every round:

| copy and address | alone | with a second page flying |
|---|---|---|
| NEW `#chase` (as the suite opens it), two runs | 2/2 nine times, 0/4 once | 4/0 five times, 0/4 once |
| OLD plain page (as the suite opens it), two runs | 2/2 seven times, 1/3 twice, 0/4 once | 4/0 five times, 0/4 once |
| OLD `#chase`, one run | 2/2 four times, 0/4 once | 0/4 three times |
| NEW `#chase&`, one run | 2/2 four times, 0/4 once | 4/0 three times |

- Opened as the suite opens them, both copies give every kind of round: with a second page flying each gave 4/0 five times and 0/4 once, and alone each gave mostly 2/2 and 0/4 once in ten. A 0/4 round is what the test calls SKIP. So the two results of the full runs (NEW 4/0, OLD 0/4) are each something that both copies do in the probe. For NEW the SKIP side rests on the probe's two 0/4 rounds, not on the test itself.
- Not explained: OLD opened with `#chase` and a second page flying gave 0/4 three times of three, where NEW `#chase` gave 4/0 five times of six. That is three rounds in one run, and the suite never opens OLD that way.
- What decides the count is when the busy page gets round to the taps. Alone, in a 2/2 round the first two are handled in the first 0.7 s (the button says LOADING) and the last two when the page next answers, 5 to 8 s in. With a second page flying the test's first look at the page comes 0.8 to 2.8 s in, and the four taps are then handled within about a second of each other, either 1.7 to 4.2 s in (LOADING) or 6.0 to 8.3 s in (the button live).
- How long the page takes, alone, to the first moment a timer in it sees the button live (rounds that gave 2/2): NEW `#chase` 4.88 to 5.38 s (9 rounds), OLD plain 5.03 to 5.45 s (7), OLD `#chase` 4.96 to 5.16 s (4), NEW `#chase&` 5.22 to 5.61 s (4). The copies are within the spread between rounds of each other; with so few rounds this cannot show a difference of a few tenths of a second.
- No page error in any round. `top` was false in every NEW round.

### Fails on both (not differences)
- P7 "HIGH survives FLY AGAIN after losing the ship": both `{"lost":false,"card":false,"look":"HIGH","view":"chaseHIGH"}`: the ship was not lost, so there was nothing to fly again from. Only `cam.pitch` differs (NEW -12.4, OLD -13).
- E1 "dragging into the wall with a real finger loses the ship": both `{"alive":true,"why":"","mode":"play","s":4556}`.
- E1 "the card says what happened and has a FLY AGAIN button": both `{"card":false,"kick":"MARE SMYTHII","head":"CLEARED","note":"","button":"FLY AGAIN","score":"0"}`.
- Fuzz seed 1007: both "the session broke off: Input.dispatchTouchEvent timed out", at action 400 of 400, after 1389 s on each (the other seeds took 174 to 240 s). On both copies action 399 is `hide`, and the last 30 actions are the same in kind, order, place and time; only the touch numbers differ in three of them (374, 389 and 396). It looks like the trap the tests' README names (a touch sent while the page is hidden is never answered, and the session waits out the 20-minute limit: `protocolTimeout` is 1200000 in `messy_lib.mjs`). It was not run again.
- Why P7 and E1 fail on both was not looked into: the brief asks only that they be listed.

### Seen in the numbers of lines that pass on both copies
Of the 483 paired lines, 421 are the same to the letter and 62 print different values (`lead_numdiff.txt` lists them all): 22 check lines (the P1 line, the P7 line that fails on both, and 20 that pass on both) and 40 of the test's own `#` lines (22 section times, 17 rows of readings, the closing line).

Of the 20 that pass on both, 18 are readings taken while the game runs in real time with real touches: times, frames counted, sound levels, metres after a second of flight, how many things are in a list at that moment. Most differ a little. Three differ by more: P5 "SOUND back on is heard again" (peak level NEW 0.087, OLD 0.163), V1 (one of the sound levels before hiding: NEW 0.017, OLD 0.055) and A4 "twenty restarts" (the counts are below). I expect readings of this kind to move between two runs of one copy, but I did not run one copy twice, so that is not shown for any of these lines.

The other two, **P7 "HIGH survives a reload"** and **P7 "LEVEL survives a reload"**, print the title screen's camera after a reload, and there the two copies differ steadily:

| | view on the title | camera pitch | fov | height over the ship |
|---|---|---|---|---|
| NEW, full messy run | `chase` | -1 | 90.5 | 16.8 |
| OLD, full messy run | none | -19.2 | 55 | 48 |

The values in flight are the same on both copies (LEVEL: -1, 90.5, 13.3; HIGH: -13, 88, 33.5). A probe (`probe_title.log`, run by me) shows where the title's values come from:

| copy | page address | chase game? | view on the title | pitch | fov | height |
|---|---|---|---|---|---|---|
| OLD | plain | yes | none | -19.2 | 55 | 48 |
| OLD | `#chase` | yes | `chase` | -1 | 90.5 | 16.8 |
| OLD | `#q=low&mp=.06` | yes | none | -19.2 | 55 | 48 |
| NEW | `#chase` | yes (`top` false) | `chase` | -1 | 90.5 | 16.8 |
| NEW | `#chase&` | yes (`top` false) | none | -19.2 | 55 | 48 |
| NEW | `#q=low&mp=.06&chase` | yes (`top` false) | none | -19.2 | 55 | 48 |

- It is the address, not the new code: OLD opened with `#chase` does the same. The line `{const q=location.hash.slice(1);if(VIEWS[q])G.view=q;}` is in both copies (`game.js` line 1908 on NEW, 1538 on OLD): when everything after `#` is the name of a view, that view is set at once, and `chase` is such a name.
- A moment after the tap on the start button, all six give view `chase`, pitch -1, fov 90.5.
- The pictures agree (the title moves by itself, so two pictures of one page a second apart already differ by 6 to 10 of 255 on average): OLD plain against NEW `#chase` 35.6; OLD `#chase` against NEW `#chase` 6.5; OLD plain against NEW `#chase&` 10.6.
- By eye (two pictures, 390x844, seen by me only): the plain OLD title looks down on the ground from behind and above, with the ship large at the bottom; the NEW `#chase` title has black sky over the top two fifths, the horizon behind the text, and the ship small and partly hidden behind the TAP TO LAUNCH button.
- Every page the full-size messy run opens on NEW has exactly that address (`messy_lib.mjs`), so its title screens were this other picture where OLD's were the usual one; only the two P7 lines print the camera. The small-picture address that the fuzz uses (`#q=low&mp=.03&chase`) does not do it.

Other values that differ, for what they tell: a frame costs the same (A4, median ms in software: draw NEW 280.2 and 278.3, OLD 275 and 280.9; five seconds of flight worked out NEW 317.7 and 307.4, OLD 330.5 and 329.9). A4 "twenty restarts: no list, sound, GL object or page element grows" passes on both with other counts (`du` NEW 23, OLD 16; `hist` 7 and 5; sounds before any flight 3 and 4). In one of the F3 drags the ship was lost on NEW (375x667 LEVEL "downright" at 14 s: 0 frames) and in another OLD lost one point of hull (393x852 HIGH "downleft"); these are real fingers in real time, and the F3 lines pass on both. In the fuzz the `did` tallies are equal for 7 seeds and differ by a few actions for 5 (1001, 1005, 1006, 1007, 1009); every seed did 400 actions on both.

### Sizes
Run as written on both copies. The logs differ only in the game time printed on two lines (430x932: NEW 19.9, OLD 20.1; 844x390: NEW 20, OLD 20.1). Pictures (not in the repository): `size_393x852_LEVEL.png` shows the view from behind the ship along the canyon on both copies, with identical pixels. Of 12 picture pairs 3 have identical pixels and 9 do not; the helper looked at two of the 9 (375x667 and 844x390 LEVEL) and saw the same scene a moment apart (gap warning 443 m against 437 m, and 449 m against 443 m).

### Who checked what
- The Sonnet helpers that ran the tests wrote the first comparison. I did not build it: I counted the verdicts afresh with my own script and paired every line (`lead_numdiff.txt`): the same totals and the same single differing line.
- The two probes `probe_load` and `probe_title` are mine.
- An Opus helper that built none of this checked the note against the raw files with its own scripts (`check.py.txt`, `check2.py.txt`; 2027-01-01, 02:36 to 02:38 UTC). It counted the six runs afresh, paired the lines itself (483 and 483, one verdict differs), checked the P1 table against the six logs, tallied the 48 rows of `probe_load` and the six of `probe_title`, and confirmed every count and value here. It ran no browser and no test.
- It found six places where the note said more than the files show, and all six are put right above: the last 30 actions of seed 1007 called "the same"; all 7 skipped lines put down to the machine; the 18 readings said to "differ a little"; the probe's second page called the suite's own state; "either copy gives either result" without saying that the test never said SKIP on NEW; seed 1007 said to fail "on every run".
- It could not check the two descriptions of pictures: the pictures are not in the repository.

## Not checked
- P1 inside the whole suite a second time. The suite was run once on each copy; the probe is not the same thing (see above).
- Whether each value that differs on a line passing on both is only timing: that needs one copy run twice. Not done: about three hours a copy.
- The causes of the three messy lines that fail on both, and a second run of fuzz seed 1007.
- The other 7 of the 9 sizes picture pairs that differ.
- Anything on a graphics chip, a real phone or iPhone Safari: this machine draws in software. Of the 7 lines skipped on both copies, 5 are skipped for that reason; the other two are the old view buttons `#raised` and `#toBoss`, which show only with `#dev`.
- The 91 commits on `peregrine-td` after `4afddca`.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- To merge: this note and the folder `handoff/peregrine-chase-regression/` (text only, 0.3 MB in all). No game code and no test was changed.
- For the builder, to decide under TM3: with `index.html#chase` and nothing after it, the chase game's title screen is drawn with the chase camera (the two tables above). Any address where `chase` is not the whole of it gives the usual title. I changed nothing. If the title is to stay as it was, either the word that asks for the chase game must not be a view's name, or that line must leave the view alone on the title.
- Then the messy suite at full size would see the same title on both copies. Today `messy_lib.mjs` on NEW opens `#chase` when `FULL=1` and `#q=low&mp=.06&chase` otherwise, so only the full-size run is touched.
- P1 can come out PASS or SKIP in a full run on this machine: on OLD it did both.
- Fuzz seed 1007 failed on the one run of each copy, after a 20-minute wait each. If it is the README's trap it will do so on every run on this Chrome, and `BASE=` or a list of seeds without it would save the wait.
- The pictures are on the worker's machine only and go with it. To make them again: `probe_title.mjs` and `probe_load.mjs` are printed whole at the top of their logs.
- Helpers, where the brief says one Sonnet helper and about 150,000 tokens with a stop at 250,000: I used two Sonnet helpers one after the other (never two at once) and one Opus helper for the check. The first Sonnet helper made the start check and the sizes runs (89,427 tokens as the tool reports them), and I read its result before the long runs began; the second did the four long runs, the comparison and the P1 reruns (94,755). The Opus check took 94,363, where I had asked it to stay under 45,000. That makes 278,545 and passes the stop line. All the work was done by then; after it I only corrected this note and pushed.
- Commits on this branch carry no session link and no pull request was opened, because the repository is public and the lead fetches the branch.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None. The scripts used to start the runs, the probes and the check are text files in the handoff folder; nothing was installed beyond what `toolkit/setup.sh` puts in place.
