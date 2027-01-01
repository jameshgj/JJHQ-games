# The full run of a finished build (TAPS 2.6), in four lists

Four chats, each alone on its own new machine with two cores. Each takes ONE list: A, B, C or D. The lead tells each chat
its list and the branch. Run nothing else at the same time, and only one browser run at a time.

## 0. Get the machine ready (every list)

In a fresh clone of the branch you were told, from the clone's folder:

    bash toolkit/setup.sh --no-blender --no-assets      # copies the game to /home/claude/work/critter, the notes to out/messy/
    cd /home/claude/work && node critter/tools/pack.mjs out/messy/full26/pack
    cd /home/claude/work/critter
    B=/home/claude/work/out/messy/full26/pack          # the packed page; results go beside it, in full26/<your list's letter>

Does the page have 2.6? With `?qa=1` a 2.6 page has `window.__demo.sounds` and `window.__demo.loading`:

    node --input-type=module -e "import * as C from './tests/lib/messy_common.mjs'; const env = await C.launch('$B'); const p = await C.openPage(env, '390x844', {play: false}); console.log(await p.evaluate(() => ({sounds: 'sounds' in window.__demo, loading: 'loading' in window.__demo}))); await env.close();"

Both `true`: it has 2.6, so set `W=--with26`. Both `false`: set `W=` (empty). One of each: stop and tell the lead.
`$W` goes into the commands below. With `--with26` the scenarios expect the sound button on the start card and the pause
bar (A1, P4, SN4) and also run the 49 scenarios written for 2.6 (tag `v26`: `tests/lib/v26_loading_sound.mjs`, LD3 to LD6
and SN1 to SN7, 36 scenarios; `tests/lib/v26_cuter.mjs`, C2, C3, Z2, E2, H1, 13 scenarios); random play and the phone test
expect the 2.6 page too. Without it none of that runs, and a sound button is reported as a fault.
Shell variables may not last from one command to the next: set `B`, `W` and `F` again in the same line as each command
that uses them.

Start long runs detached and look no more often than every 5 minutes:

    setsid nohup node tests/... > LOG 2>&1 &
    pgrep -af 'node tests/'          # still running?
    tail -5 LOG

Exit code 1, or any `FAIL` line, means something to judge (section 6). Times below say "measured" or "estimate". The
measured ones are from a two-core machine on the 2.5 page of 31 Dec; most were taken with a second test running beside
them, so alone on a machine expect the same or less.

## Known before you start (from the lead, evening of 31 Dec: this replaces what the tests' authors wrote here)

- THE BUILD HAS 2.6 AND 2.7: always `W=--with26`, and `--http` on the two `phone_qa` lines. Skip the check in section 0
  that asks whether the page has 2.6.
- The suite has already met this page. On 31 Dec the whole scenario suite ran at 390x844 with home (1210 checks) and at
  360x640 without (1004 checks) after eleven mends to the tests; random play (30 games) and the ten wins by real touches
  ran at 390. The only red then was the wave at the door (E1, E2), which was the rules' fault and is MENDED: expect E1
  and E2 green. So a FAIL you meet is new: judge it from its trace, as section 6 says.
- The rules changed after those runs (five small things; `TAPS.md`, "Rules that changed on 31 Dec (2.7)"): a stair or a
  thin floor is a floor to a tunneller; a stair's foot joins the ground its builder stands on; ice under a stair stays
  ice; the wave. A scenario or a random game that fails on R1, R2 or R3 deserves a careful reading of that section.
- KNOWN AND OPEN, not to be reported again (`TAPS.md`, "Open after 2.7"): when two lemmings cut the same ground, a Dig,
  Tunnel or Slant can be spent with nothing cut; a Dig on a stair near ice is taken, walks aside and is handed back
  ("It never reached the spot"); a Tunnel refused on a stair may say "There is nothing there to dig."; chips drawn
  ice-blue over stone on First Snow. If random play flags one of these, say which and how often, in one line.
- Pictures: all ten levels have their path-traced pictures (the last three joined at 19:54 on 31 Dec). A level that
  shows a flat picture in plain colours for more than a moment after it opens IS a fault now: report it.
- One scripted tap on Level 9 (`long-way-round`) in `phone_qa` was not taken once on a loaded machine; the level was then
  won twice alone. If a `phone_qa` win fails, run that level alone before you judge it.
- Never set `V26_TRY` in the environment for a run that judges a page.
- The Safari-engine pass (`tests/webkit_pass.py`) is not in your lists: the lead runs it.

## A. Scenarios at 390x844 with home, the real-time checks, the packed check

    F=/home/claude/work/out/messy/full26/A; mkdir -p $F
    node tests/scenarios.mjs --build $B --size 390x844 --home $W --json $F/sc390_home.json > $F/sc390_home.out 2>&1
    node tests/scenarios.mjs --build $B --size 390x844 --home $W --only P3,A5,LD1,J6,P4c,Z1r,LD6r,E2r > $F/sc390_rt.out 2>&1    # alone
    node tests/check_packed.mjs $B > $F/packed.out 2>&1
    node tests/check_packed.mjs $B --http > $F/packed_http.out 2>&1

- The second line is the real-time set: scenarios that run on the real clock and wobble on a loaded machine. `P3`, `LD1`,
  `J6` (its part `J6c`), `P4c` and `Z1r` run on any page; `LD6r` (the aim of 6 seconds and 1 second on a slow line) and `E2r`
  (the counter's bump) are 2.6 scenarios and run only with `--with26` (without it they are skipped and nothing is said).
  `A5` no longer needs the real clock but is short. Believe a failure in the full run of one of these only if it also
  fails here, alone.
- `--only` takes whole tags (`LD3a`), or a tag without its last small letter (`LD3` runs `LD3a`, `LD3b`, `LD3c`); `--only v26
  --with26` runs the 49 scenarios for 2.6 and nothing else.
- Writes: `$F/sc390_home.out` and `.json` (PASS/FAIL lines, three summing lines at the end), `sc390_rt.out`, `packed*.out`.
- Time, measured on the 2.5 page of 31 Dec without `--with26`: the full scenarios 825 checks in 1530 s (26 min) with nothing
  else on the machine, 1992 s with a second test running beside it; the real-time set 35 checks in 180 s; the packed
  check 47 s from disk, 43 s with `--http`, 62 ok each. With `--with26` on a 2.6 page add the 49 scenarios for 2.6: an
  estimate of 10 to 20 minutes (on the 2.5 page they stop at their first look, 49 FAILs in 90 s, so nobody has timed them).
- On a 2.6 page the packed check opened from disk may fail only because a page on disk may not fetch its level pictures.
  Then `packed_http.out` is the one that counts; say so.

## B. Scenarios at 360x640 without home, the clips

    F=/home/claude/work/out/messy/full26/B; mkdir -p $F/clips
    node tests/scenarios.mjs --build $B --size 360x640 $W --json $F/sc360.json > $F/sc360.out 2>&1
    node tests/lib/messy_clips.mjs --build $B --out $F/clips > $F/clips.out 2>&1
    node tests/lib/messy_clips.mjs --build $B --out $F/clips --only a7 > $F/clips_a7.out 2>&1

- `$W` as in A. The clips need no switch.
- Writes: `$F/sc360.out` and `.json`; contact sheets `$F/clips/*.jpg`. A clip that "broke:" is a failure. Look at every sheet
  (the pink circle is the tap just made) and report what looks wrong: the script checks nothing else.
- Time: the scenarios about as long as at 390x844 (estimate: 26 to 35 min, plus the 2.6 scenarios; never run in full at this
  size by anyone since the tests were brought to 2.5 and 2.6). Clips: 166 s for the default sheets and 29 s for a7 (measured).

## C. Random taps at 390x844 with home, 20 a level

    F=/home/claude/work/out/messy/full26/C; mkdir -p $F
    node tests/messy_taps.mjs --build $B --size 390x844 --home $W --games 20 --seed 41001 --log $F/m390.log --out $F > $F/m390.out 2>&1

- 200 games, seeds `(41001+k)*10 + level` for k = 0 to 19.
- Writes: `$F/m390.out` (a progress line every 10 games, then the summary), `$F/m390.log` (the summary alone: each distinct
  failure once, with a replay command and the exact actions). The summary also says how often the test started the demo.
- Time: about 50 min (estimate from 30 games in 429 s, measured).

## D. Random taps at 360x640 without home, 10 a level, and the ten real-tap wins at both sizes

    F=/home/claude/work/out/messy/full26/D; mkdir -p $F
    node tests/messy_taps.mjs --build $B --size 360x640 $W --games 10 --seed 43001 --log $F/m360.log --out $F > $F/m360.out 2>&1
    node tests/phone_qa.mjs fix 390 --build $B $W --out $F/qa > $F/qa390.out 2>&1
    node tests/phone_qa.mjs fix 360 --build $B $W --out $F/qa > $F/qa360.out 2>&1

- 100 games, seeds `(43001+k)*10 + level`. The wins are by real touches on the wall clock, the level's own `demo.js` only
  saying when to tap whom (the scenarios of lists A and B also win all ten levels by taps, on the stopped clock: tag `WIN`). On a 2.6 page add `--http` to the two phone_qa lines (served, not opened from disk).
- Writes: `$F/m360.out`, `.log`; `$F/qa390.out`, `qa360.out`, `$F/qa/results_fix_*.json`, pictures in `$F/qa/shots/`.
  In qa*.out: `ok` / `FAIL` per level for "win by taps" and "no needed tap under a menu or hint".
- Time: random play about 25 min (estimate); phone_qa fix 390 took 732 s (measured, 21 ok), 360 about the same (estimate).

## 5. Replay a flagged game

    node tests/messy_taps.mjs --replay SEED --build $B --size WxH [--home] [--with26] --out $F

Use the same size, `--home` and `--with26` as the run (the log's own replay line has them). It prints every action and the
page's answer and saves a picture at each failing step. The same seed plays the same game on the same build, except for
what hangs on real time (the start card's "Loading…" on 2.6).

A flagged scenario: `node tests/scenarios.mjs --build $B --size WxH [--home] --only TAG`. A phone_qa win:
`node tests/phone_qa.mjs fix 390 LEVEL-FOLDER-NAME --build $B --out $F/qa` (for example `fix 390 two-ways-down`).

## 6. The test's fault or the page's?

Judge every flag from its trace; never call one "probably the test" without having looked. TAPS.md decides: find the rule's
sentence, then see in the replay (actions, answers, picture) whether the page did what it says.

- Test's fault: the check reads more into TAPS than it says, or reads the page at the wrong instant. Then mend the check, say
  what and why, and run that seed or tag again. Page's fault: leave it flagging; write the rule's sentence, the evidence and
  the exact steps. Do not bend a check to make it pass.
- A thing TAPS does not settle: report it as a question for the lead, with what the page does.

Traps already met:

- Real-time checks (P3, LD1, J6c, P4c, Z1r, and on 2.6 LD6r, E2r) wobble on a loaded machine: rerun them alone before
  believing a failure.
- Cards fade in by a CSS animation on the real clock, even with `?qa=1`: a card read in its first instant looks absent.
- Some things the page draws look like something else: the guard's mark has gold circles (a fingertip), the doorway has a
  painted arc of radius about 11 that is not a ring on a lemming, the pool has splash rings.
- R5: the too-many-lost card comes when the puff has ended, about half a second after the loss.
- A tap near the edge of the level can be moved by the browser on to a top-bar button (see what the replay says it landed on).
- Within a burst of five taps the order of effects cannot be told from outside; suspect the test first there, but look.
- A lemming nearest a touch, a guard's mark and "about 30 pixels" of reach all have margins: see `expectLevel`.
- Without `--with26` on a 2.6 page random play reports the sound button at once: the run is wrong, start it again.

## What to hand back

In your handoff note (`WORKERS.md` says where and how; never a message to James): your list letter; the branch and commit;
`sha256sum $B/index.html`; `W`; for each command: finished or not, time, counts (checks passed/failed, games/flags); every
flag with your verdict, evidence and steps; every change made to a test (and save it as the lead told you); what you did
not run.

## What has never been run

- (Written before the evening of 31 Dec; "Known before you start" above is newer and wins where they differ.) Since
  then the 49 scenarios for 2.6 and the `--with26` paths of the older ones have run in full at 390x844 with home and at
  360x640 without. Still never run with `--with26`: random play at 20 a level; random play at 360x640; `phone_qa` at 360.
- The scenarios in full at 360x640, with or without home, and at 390x844 without home, since the tests were brought to
  2.5 and 2.6. Only the scenarios new at 2.5 were run at 360x640 without home, once (`--only Z1,E1,C1,R1,A2,J6,P4`): 163
  checks, 162 pass, the one failure the known E1 (390 s).
- Random play at 20 a level and at 360x640 since the 2.5 changes to the test; 430x932 as a size of its own.
- phone_qa parts `play`, `wrong`, `same`, `landscape`, `speed`, `load`, `lasting`, `cover`, `sheet`: not run since before
  2.5 (`speed` and `lasting` were rewritten to play by taps, the others hardly changed). `wrong` knows a wrong move for
  five levels of the ten; `play` pictures and `sheet` were made for five levels. `controls` (52 ok), `chosen` (19 ok) and
  `v22` were run once at 390x844 on the 2.5 page, not at 360. `--http` with phone_qa: one level only (dig-down).
- The clip sheets for 430x932.
- Any real phone, sound by ear, a real slow network.
