# The full run of a finished build, in eight lists (TAPS 2.8; any number of levels)

Eight chats, each alone on its own new machine with two cores. Each takes ONE list, F1 to F8. The lead tells each chat its list
and the branch. Run nothing else at the same time, and only one browser run at a time. (One machine and no eight chats:
`tests/retest.sh`, section 3.)

| list | what | levels |
|---|---|---|
| F1 | scenarios, 390x844 with home, and the whole-list checks | first half |
| F2 | scenarios, 390x844 with home | second half |
| F3 | scenarios, 360x640 without home, and the whole-list checks | first half |
| F4 | scenarios, 360x640 without home | second half |
| F5 | the real-clock set, the packed check, the clip sheets, the Safari-engine pass | the whole build |
| F6 | random taps, 390x844 with home, 20 games a level | first half |
| F7 | random taps, 390x844 with home, 20 games a level | second half |
| F8 | random taps, 360x640, 10 games a level; the wins by real touches at 390 and 360 | all |

## 0. Get the machine ready (every list)

In a fresh clone of the branch you were told, from the clone's folder (`--webkit` is needed by F5 and by `retest.sh` only):

    bash toolkit/setup.sh --no-blender --no-assets --webkit      # copies the game to /home/claude/work/critter
    mkdir -p /home/claude/work/out/full
    cd /home/claude/work && node critter/tools/pack.mjs out/full/pack      # every level in engine/levels.js

With no level named the pack tool packs every level of `engine/levels.js` and stops, with the reason, if one is not ready. Until
all are, name the ready ones: `... pack.mjs out/full/pack dig-down stand-guard ...`. The tests run over whatever the build holds.

While path-traced pictures are still coming, a level whose `start.jpg` is still the flat stand-in stops the pack. To make a
pack of the real game anyway, add `--allow-flat`, and name the levels that have passed (a level folder alone does not make
it ready):

    cd /home/claude/work && node critter/tools/pack.mjs out/full/pack --allow-flat dig-down stand-guard ...

`--allow-flat` forgives the flat picture only: a level with no `level.json`, `mask.bin`, `demo.js` or `start.jpg` still
stops it. Such a pack is for testing, not for release. `toolkit/setup.sh` runs the pack tool with no names: until every
listed level is ready its "pack of the game" line says FAIL for that reason alone (the lead's line to change).

Then write the names every list uses, once. The halves come from the build, which has them from `engine/levels.js`:

    cat > /home/claude/work/out/full/env.sh <<'END'
    cd /home/claude/work/critter
    B=/home/claude/work/out/full/pack
    half() { node --input-type=module -e "import {levelsIn} from './tests/lib/levels.mjs'; const l = levelsIn(process.argv[1]), h = Math.ceil(l.length / 2); console.log((process.argv[2] === '1' ? l.slice(0, h) : l.slice(h)).join(','))" "$B" "$1"; }
    H1=$(half 1); H2=$(half 2)
    END
    . /home/claude/work/out/full/env.sh; echo "$H1 | $H2"

Every command below starts with `. $E` where `E=/home/claude/work/out/full/env.sh` (shell variables may not last from one
command to the next). Start long runs detached and look no more often than every 5 minutes:

    setsid nohup sh -c '. /home/claude/work/out/full/env.sh; node tests/... > LOG 2>&1' > /dev/null 2>&1 &
    pgrep -af 'node tests/'          # still running?
    tail -5 LOG

Stop a run you no longer want by `pkill -f` on its whole command, and do not trust its log: on a kill the test's browser
closes first and every scenario still to come "fails" with `Connection closed`.

## Known before you start

- The build has TAPS 2.6 and later: always `--with26`, and `--http` on the `phone_qa` lines.
- On 1 Jan 2027 the scenarios ran in full on the ten levels of the 2.8 page: 1431 checks at 390x844 with home and 1225 at 360x640 without, all passing, with the wins by real touches at both sizes, 30
  games of random play and the packed check. So a FAIL you meet is new: judge it
  from its trace, as section 2 says.
- The rules changed on 31 Dec and with 2.8 (`TAPS.md`, "Rules that changed on 31 Dec" and "Rules that change with 2.8"). A
  scenario or a random game that fails on R1, R2 or R3 deserves a careful reading of both.
- KNOWN AND OPEN, not to be reported again: `TAPS.md`, "Open after 2.7" as changed by "What 2.8 does to the list", and the
  old faults added below that table. If random play flags one of these, say which and how often, in one line.
- Pictures: in a pack made without `--allow-flat` every level has its path-traced picture, and a level that shows a flat
  picture in plain colours for more than a moment after it opens IS a fault: report it. In a pack made with `--allow-flat`
  the lead says which levels are still flat; those are not faults.
- One scripted tap on Level 9 (`long-way-round`) in `phone_qa` was not taken once on a loaded machine; the level was then
  won twice alone. If a `phone_qa` win fails, run that level alone before you judge it.
- Never set `V26_TRY` in the environment for a run that judges a page.

## 1. The eight lists

`E=/home/claude/work/out/full/env.sh` in every block. Each list writes to its own folder, `F=/home/claude/work/out/full/F<n>`.

What is about the list of levels as a whole, and so runs in one part only at each size (the one given `--whole-list`: F1 and
F3): `A6` and `A6b` (the levels' order, names and numbers; the arrows round the list; "Next level" from the first level to the
last level's end card), `T4` (the level remembered), `LD5a` (what is fetched ahead, the last level included) and the two
"first level of a visit" checks of `A1`. `T2` and `T3` are inside these and the pack tool. Scenarios that go over every level
(`T1`, `P5`, `A1`, `A6c`, `WIN`, `D1`, `B1`, `P4b`, `A7d`, `A7n`, `C1`, `C3`) go over the levels of the part. Every other
scenario is about one level and runs in the part that holds that level (the arrows' behaviour, on Dig Down, is of this kind).
So F1 + F2 run what one run with no `--levels` runs, and F3 + F4 the same at the other size: the checks add up.

Nearly all the one-level scenarios are on the first ten levels, so F1 and F3 are much longer than F2 and F4.

### F1 and F2: scenarios at 390x844 with home

    . $E; F=/home/claude/work/out/full/F1; mkdir -p $F
    node tests/scenarios.mjs --build $B --size 390x844 --home --with26 --levels $H1 --whole-list --json $F/sc.json > $F/sc.out 2>&1

    . $E; F=/home/claude/work/out/full/F2; mkdir -p $F
    node tests/scenarios.mjs --build $B --size 390x844 --home --with26 --levels $H2 --json $F/sc.json > $F/sc.out 2>&1

### F3 and F4: scenarios at 360x640 without home

    . $E; F=/home/claude/work/out/full/F3; mkdir -p $F
    node tests/scenarios.mjs --build $B --size 360x640 --with26 --levels $H1 --whole-list --json $F/sc.json > $F/sc.out 2>&1

    . $E; F=/home/claude/work/out/full/F4; mkdir -p $F
    node tests/scenarios.mjs --build $B --size 360x640 --with26 --levels $H2 --json $F/sc.json > $F/sc.out 2>&1

Pass (F1 to F4): no line starts with `FAIL`; the second line from the end reads "N checks, N pass, 0 fail", the line above it
names the part. Time, measured on two cores with ten levels, at 360x640: F3 24 min, F4 4 min (the whole run, 23 min). At
390x844 with home only the whole ten-level run was timed: 36 min on a quiet-to-busy machine, 50 beside heavy runs. Estimate
for twenty levels: F1 35 to 50 min, F3 25 to 30 min, F2 and F4 10 min each.

### F5: one thing at a time, on a quiet machine

    . $E; F=/home/claude/work/out/full/F5; mkdir -p $F/clips
    node tests/scenarios.mjs --build $B --size 390x844 --home --with26 --only P3,A5,LD1,J6,P4c,Z1r,LD6r,E2r > $F/real_clock.out 2>&1
    node tests/check_packed.mjs $B > $F/packed.out 2>&1
    node tests/check_packed.mjs $B --http > $F/packed_http.out 2>&1
    node tests/lib/messy_clips.mjs --build $B --out $F/clips > $F/clips.out 2>&1
    node tests/lib/messy_clips.mjs --build $B --out $F/clips --only a7 > $F/clips_a7.out 2>&1
    /usr/bin/python3 tests/webkit_pass.py $B --out $F/safari > $F/safari.out 2>&1
    node tests/rules_fair.mjs > $F/rules_fair.out 2>&1
    node tests/whatif.mjs > $F/whatif.out 2>&1

- The first line is the set of scenarios that run on the real clock and wobble on a loaded machine. Believe a failure of one
  of them in F1 to F4 only if it also fails here.
- A packed check from disk may fail only because a page on disk may not fetch its level pictures; then `packed_http.out` is
  the one that counts, and say so.
- A clip that says "broke:" is a failure. Look at every sheet in `$F/clips/*.jpg` and the pictures in `$F/safari/` (the pink
  circle is the tap just made) and report what looks wrong: the scripts check nothing else in them.

Pass: `real_clock.out` "0 fail"; no `FAIL` line in `packed*.out`; no "broke:" in `clips*.out`; `safari.out` ends "N ok,
0 failed"; `rules_fair.out` ends "N checks passed, 0 failed" (788 on 1 Jan) and `whatif.out` "N checks, N pass, 0 fail" (18;
the stuck card's two questions, TAPS S1: seconds each, they need no browser). Every command exits 0. Time: about 25 min for ten levels (estimate from the parts: real clock 3 min, packed 80 s, clips 3 min, the
Safari pass 8 min), a little more for twenty.

### F6 and F7: random taps at 390x844 with home, 20 games a level

    . $E; F=/home/claude/work/out/full/F6; mkdir -p $F
    node tests/messy_taps.mjs --build $B --size 390x844 --home --with26 --levels $H1 --games 20 --seed 41001 --log $F/m390.log --out $F > $F/m390.out 2>&1

    . $E; F=/home/claude/work/out/full/F7; mkdir -p $F
    node tests/messy_taps.mjs --build $B --size 390x844 --home --with26 --levels $H2 --games 20 --seed 41001 --log $F/m390.log --out $F > $F/m390.out 2>&1

The same seed in both: game `(41001+k)*N + level` of the whole build's N levels, so the two halves play the games one run
would have played. `m390.log` is the summary: each distinct failure once, with a replay command and the exact actions.
Pass: `m390.out` has "total: G games, G clean" and "0 distinct failure(s)". Time: about 35 min each for twenty levels (estimate from 30 games in 308 s, measured on a quiet machine).

### F8: random taps at 360x640, 10 games a level, and the wins by real touches

    . $E; F=/home/claude/work/out/full/F8; mkdir -p $F
    node tests/messy_taps.mjs --build $B --size 360x640 --with26 --games 10 --seed 43001 --log $F/m360.log --out $F > $F/m360.out 2>&1
    node tests/phone_qa.mjs fix 390 --build $B --with26 --http --out $F/qa390 > $F/qa390.out 2>&1
    node tests/phone_qa.mjs fix 360 --build $B --with26 --http --out $F/qa360 > $F/qa360.out 2>&1

The wins are by real touches on the wall clock, the level's own `demo.js` only saying when to tap whom. `--levels a,b` runs
only those. Pass: `m360.out` "0 distinct failure(s)"; each `qa*.out` ends "N checks, N pass, 0 fail". Time for twenty levels, about 85 min (estimate: 200 games about 35 min; the real-touch wins took 12 min a size
for ten levels, measured). The three commands do not depend on each other: a ninth chat can take the two `phone_qa` lines.

## 2. Replay a flagged game; the test's fault or the page's?

    node tests/messy_taps.mjs --replay SEED --build $B --size WxH [--home] --with26 --out $F

Use the same size and `--home` as the run (the log's own replay line has them). It prints every action and the page's answer
and saves a picture at each failing step. The same seed plays the same game on the same build, except for what hangs on
real time (the start card's "Loading…").

A flagged scenario: `node tests/scenarios.mjs --build $B --size WxH [--home] --with26 --only TAG` (with `--level name` for one
level of a scenario that goes over all). `--only` takes whole tags (`LD3a`), or a tag without its last small letter. A
phone_qa win: `node tests/phone_qa.mjs fix 390 LEVEL-FOLDER-NAME --build $B --with26 --http --out $F/qa`.

Judge every flag from its trace; never call one "probably the test" without having looked. TAPS.md decides: find the rule's
sentence, then see in the replay (actions, answers, picture) whether the page did what it says.

- Test's fault: the check reads more into TAPS than it says, or reads the page at the wrong instant. Then mend the check, say
  what and why, and run that seed or tag again. Page's fault: leave it flagging; write the rule's sentence, the evidence and
  the exact steps. Do not bend a check to make it pass.
- A thing TAPS does not settle: report it as a question for the lead, with what the page does.

Traps already met:

- Real-time checks (P3, LD1, J6c, P4c, Z1r, LD6r, E2r) wobble on a loaded machine: rerun them alone before believing a failure.
- Cards fade in by a CSS animation on the real clock, even with `?qa=1`: a card read in its first instant looks absent.
- A button is drawn a little smaller while its pressed flash lasts (P1): measure the job bar half a second after a tap.
- Some things the page draws look like something else: the guard's mark has gold circles (a fingertip), the doorway has a
  painted arc of radius about 11 that is not a ring on a lemming, the pool has splash rings.
- R5: the too-many-lost card comes when the puff has ended, about half a second after the loss.
- A tap near the edge of the level can be moved by the browser on to a top-bar button (see what the replay says it landed on).
- Within a burst of five taps the order of effects cannot be told from outside; suspect the test first there, but look.
- A lemming nearest a touch, a guard's mark and "about 30 pixels" of reach all have margins: see `expectLevel`.

## 3. Everything on one machine: `tests/retest.sh`

For a mended page, without eight chats:

    setsid nohup sh /home/claude/work/critter/tests/retest.sh <pack folder> <out folder> > /dev/null 2>&1 &
    tail -3 <out folder>/retest.log      # ends with a line starting DONE

In order: `rules_fair`, `whatif`, the packed check from disk and over http, the scenarios at both sizes, the real-clock set, the wins by
real touches at both sizes, at least 30 games of random play, the Safari-engine pass. Each has its own log in the out folder.
Run it again with the same two folders after a restart: steps that passed on this very pack are skipped.

## What to hand back

In your handoff note (`WORKERS.md` says where and how; never a message to James): your list; the branch and commit;
`sha256sum $B/index.html`; the names in H1 and H2; for each command: finished or not, time, counts (checks passed/failed,
games/flags); every flag with your verdict, evidence and steps; every change made to a test (and save it as the lead told
you); what you did not run.

## What has never been run

- The eight lists as written here, by eight chats. F1 + F2 against one whole run at 390x844 (the sum was shown at 360x640).
- Twenty real levels: the page was tried on twenty with ten of them stand-ins (all twenty won by real taps on the stopped clock,
  list, arrows, end cards, loading). The eight lists and `retest.sh` were never run on more than ten.
- `phone_qa` parts `play`, `wrong`, `same`, `landscape`, `speed`, `load`, `lasting`, `cover`, `sheet`, `chosen`, `controls`,
  `v22`: not run since the job bar changed (2.8). `wrong` knows a wrong move for five levels; `play` pictures and `sheet`
  were made for five.
- 430x932 as a size of its own for the scenarios and random play.
- Any real phone, sound by ear, a real slow network.
