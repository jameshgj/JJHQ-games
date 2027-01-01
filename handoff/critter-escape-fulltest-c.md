# Critter Escape: full test, list C (random taps at 390x844 with home, 20 games a level)
READY: list C has run in full on the finished build: 200 games, 200 clean, no flag. An independent check found the log true and no fault of the page, and measured what this test cannot see ("What a clean run means", below).

List C of `burrow/game/tests/FULL_RUN.md`, queue row FC.

- Branch `work/critter-escape-fulltest-c`, cut from `studio` at fcd645e (the build is 9e6e55c's; the commits between only
  change `burrow/QUEUE.md`).
- The page: packed here from this clone as section 0 says; `index.html` sha256
  0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a, the one the queue's PACK row names.
- `W=--with26` (the sheet says so; its check for 2.6 was skipped, as it says). `V26_TRY` was not set.
- The machine: its own, two cores (Xeon, 2.6 GHz), 8 GB, nothing else running. `toolkit/setup.sh --no-blender --no-assets`: READY
  in 87 s (rules_fair 589 passed, 0 failed; its own packed check 62 ok).
- THIS IS NOT THE MENDED PAGE. Your log of 22:15 speaks of a pack `97cccae05a9e6b61...` (stripes under the level, the speed
  hint). It was not on `studio` when I finished (looked at 23:31), so nothing here was run on it.

## Done
| command | finished | time | result |
|---|---|---|---|
| `messy_taps.mjs --size 390x844 --home --with26 --games 20 --seed 41001` | yes | 4057 s (68 min) | **200 games, 200 clean, 15,867 actions, 0 flags** |

How the 200 ended: 86 lost, 86 stuck card, 22 won with all ten, 2 won, 4 with only guards left; none sat there, none broke
off. (One "game" of the test holds about three real ones and the ending is the last one's, which often had no job given: 13 of
37 replays. So the endings say little about how hard a level is.) The demo was started by the hook 106 times. The log, whole:

      390x844  /home/claude/work/out/messy/full26/pack  seeds from 41001  --home  --with26
      dig-down     20 games, 20 clean, 1670 actions; ended: won all 4, stuck card 15, lost 1
      stand-guard  20 games, 20 clean, 1496 actions; ended: lost 16, won all 1, stuck card 2, guards only 1
      soft-landing 20 games, 20 clean, 1663 actions; ended: lost 18, won 1, stuck card 1
      turn-back    20 games, 20 clean, 1466 actions; ended: stuck card 6, guards only 1, lost 9, won all 3, won 1
      level1       20 games, 20 clean, 1833 actions; ended: stuck card 17, won all 1, lost 2
      up-and-over  20 games, 20 clean, 1569 actions; ended: stuck card 10, won all 8, lost 2
      hold-the-line20 games, 20 clean, 1621 actions; ended: lost 11, stuck card 6, guards only 2, won all 1
      two-ways-down20 games, 20 clean, 1672 actions; ended: stuck card 16, won all 2, lost 2
      long-way-round20 games, 20 clean, 1447 actions; ended: lost 13, stuck card 6, won all 1
      home-before-dark20 games, 20 clean, 1430 actions; ended: lost 12, stuck card 7, won all 1
      0 distinct failure(s); the demo started by the hook 106 time(s)

- Flags to judge: none. Nothing on the sheet's "known and open" list was flagged, and list D's C3 flag (a little one still in
  the first coat while its sheet loads) did not come up once.
- Changes to a test: none. Changes to the game: none.

## Not done
- Nothing of the list is left open.

## Checked (what, how, by whom, the numbers)
THE RUN: started by me exactly as the sheet writes it, alone on the machine. I added the log up again by script: the ten
rows give the totals above.

THE INDEPENDENT CHECK: an Opus helper that built nothing and ran nothing of it. Its report is the appendix, word for word.
- Build: packed again from a clean checkout; all 44 files the same, byte for byte. The test files are the branch's own.
- The log: all 20 seeds of Turn Back played again: 1,466 actions and the same endings as its row, no flag. 17 more seeds from
  the other nine levels: clean. Seven games read whole with the page's state, four more in print: no rule broken.
- Would the test notice a broken page? Eight small faults made on purpose, one at a time, ten games each: five caught, each
  under the right rule; three not. Two further packs (every Dig refused; six faults at once): nothing flagged. See "What a
  clean run means".
- The pictures: all ten levels opened at this size, each on its path-traced picture, none flat.

WHAT I LOOKED AT MYSELF before passing its findings on:
- Every row of its table of faults against the runs' own logs (`logs/faults_runs.txt`): they agree.
- Seeds 410193 and 410016 played again with the unchanged test: clean, same endings, and the steps it names read as it says.
- The ten `start.jpg` in the pack are the levels' own and not the flat ones (compared by sha256), and the sheet of all ten.
- On the rules alone: each level with nobody tapping, and each level's own solution (`logs/rules_alone.txt`).

## Not checked
- The mended page (above). The other 163 seeds were not played a second time.
- Any other size, a page without home, Safari, a real phone. The clock is stopped in this test and the opening look skipped.
- List C only: nothing here says anything about lists A, B and D.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
### What to merge
This note and `burrow/playtests/2026-12-31-fulltest-c/` (816 KB): `logs/`, `check-tools/` (the faults and the scripts that make
them: `bends.mjs`, `make_bend.mjs`, `make_many.mjs`) and two sheets. No file of the game or of the tests is changed.
To look at: `real_page_beside_flat_page.jpg` (finding 1) and `sheet_ten_levels_at_7_s.jpg` (finding 2).

### What a clean run means
It is good evidence that taps are answered, counted and asked about as TAPS says. It is NOT evidence that the game works:

| A fault made on purpose | random play, ten games | what does catch it (tried) |
|---|---|---|
| the first tap on a guard sends it walking | caught in 7 | |
| a refused Dig is spent | caught in 2 | |
| the game never finds out that it is stuck | caught in 4 | |
| the level ends when the pass mark is out of reach | caught in 7 | |
| the level arrows do not ask first | caught in 3 | |
| the end card comes before the last one has gone in | **missed** | scenario E1 |
| "Start again" on the stuck card does nothing | **missed** | scenario REPLAY-b |
| walkers go straight past a guard | **missed** | scenario WIN |
| every Dig is refused, with the words for ice | **missed** | scenario WIN |
| every level is played on its flat stand-in, no door to be seen | **missed** | **nothing that was tried** |

The last two rows come from the two further packs. Four more faults were in the second one, were met in play and were missed
too, and a scenario catches each: "Next level" skips a level (A6b), the pass line is never said (S2), a choice never lapses
(L3), no sound at all (SN2a). Its sixth, a false stuck card, never came up in those games, so it shows nothing about this test.

So lists A and B are what stands behind "the jobs work" and "the buttons do what they say", and both are green. Only the last
row has nobody behind it but eyes.

### Found: no fault of the page, five things for you to decide
1. **The pictures are guarded by nothing but eyes.** If a level's `start.jpg` is missing, `tools/pack.mjs` packs `start_flat.jpg` in
   its place without a word (meant for the time before a level had its picture), and the sha256 of `index.html` does not
   change, because no picture is in that file. This pack is right. For the next ones: now that all ten have their picture,
   let the packer stop when one is missing, and compare all 44 files, not one (your log says you did for the mended pack).
2. Known to you, for comparison only: with nobody tapping, Levels 9 and 10 are out of reach 6.4 s after the clock starts
   (Level 7: 9.5 s, Stand Guard: 11.4 s). They keep your "first death no sooner than 3.5 s". Level 7 was changed on 31 Dec when
   it stood at 7.1 s. On Levels 9 and 10 the level's own solution gives its first job at 2.6 s.
3. "Eight are home. Bring the rest in." is never seen when both Guards are standing and the other eight go home with nobody
   lost: the pass and "only guards left" come in the same step, and the guard line takes the place at once (410193, step
   24). Every level with Guards has two and needs eight, so a player who uses both can meet it at each of the six; in the
   levels' own solutions, with one guard at most, the two do not meet. S2 says the line is said once, G4 that its own stays; TAPS
   does not say which wins. The home counter shows the pass either way. The guard line says "your guard" when there are two.
4. The line fades to 0.14 while a lemming is under it. That is meant (`engine/view.js` 951, `.under` in `index.html`), but TAPS does
   not say so, and once it hid the answer to a tap (410143, step 41; 4 of 1,232 looks in all). A sentence in TAPS would settle it.
5. A double tap with a job in hand can spend two: the second goes to a neighbour within 12 pixels, as L1 says (410016, steps
   66 and 67: two Builds, lemmings 0 and 1). Once in 8 double taps that gave a job. Right by TAPS; a child may not think so.

### Worth doing, outside this brief
- Three checks in `tests/messy_taps.mjs` would close most of the gap: that "Start again", "Play again", "Next level" and "Leave" did
  what they say; that nobody has walked past a standing guard (the checker's `audit.mjs` has one: 199 sightings, none got
  past); and, once a level, that the canvas is the level's own `start.jpg` (`pics.mjs` measures it: 99.1 to 99.5 % here).
- `tests/FULL_RUN.md`, list C: the time on this page is 68 minutes, not 50 (20 s a game).
- Section 0 there: pack from `/home/claude/work` as it says. From another folder the page is the same but its sha256 is not, because
  15 comment lines in it name the folder.

### What I decided where things were unclear, and why
- The `add_repo` tool is not offered in this chat; the repository was already attached, so I cloned with plain git.
- No pull request: `WORKERS.md` says the lead fetches the branch, and a pull request would send James a notice.
- I started the run myself, as it is one command; no helper was needed until the check.
- No flag came up, so there was nothing to replay or mend. I had the checker break copies of the page on purpose
  instead: a clean log says little until somebody has seen the test turn red.
- I did not write the three checks: the brief allows a change to a test only where a flag was the test's own fault.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. Nothing was installed beyond `toolkit/setup.sh --no-blender --no-assets`.

## Appendix: the independent checker's report, word for word
Its headings are moved down two levels. Where it says "its folder", see `burrow/playtests/2026-12-31-fulltest-c/`.

### Independent check of full test C (200 random games, 390x844 with home)

31 December 2026. The checker built nothing of the game and ran nothing of the test before.

**Can the result be trusted? PARTLY.** The log is true, the build is the right one, and the test does catch faults in how taps
are answered, counted and asked about. But it also calls a page clean on which a guard holds nobody, no Dig can be given, "Start
again" is dead, or every level is drawn flat. So "200 clean" is good news about taps and cards. It is not proof that the game works.

#### A. The paper check: all right
- The tested `index.html` is the build the queue file names (sha256 0720bc7a38a778c4).
- I packed again from a clean checkout of the branch. All 44 files are the same, byte for byte. (Pack from the folder above a
  folder named `critter`. From elsewhere 15 comment lines in `index.html` name another folder, and the sha256 differs.)
- The test files used are the branch's own, unchanged. So is the whole game folder, since the commit of row PACK.
- The log adds up: 200 games, 200 clean, 15,867 actions. Endings: 86 stuck card, 86 lost, 22 won all, 2 won, 4 guards only.
  Its time (4,057 s) agrees with the times of its files.

#### B. Is the log true? Yes
- I replayed all 20 seeds of Turn Back with the unchanged test: 1,466 actions; 6 stuck card, 9 lost, 3 won all, 1 won, 1 guards
  only; no failure. That is the log's line exactly. No tap on "Loading…" came up, so no count is off.
- 17 more seeds, from the other nine levels, are clean too. Each level's first game ends as the log's order says.
- What those 20 games did. Taps on the level, by answer: choose 120, give 79, empty ground 78, guard chosen 55, refuse 43, guard
  released 32, let go 32, ignored in the demo 10. Jobs given: guard 44, slant 42, glide 9, build 1 (48, 44, 10 and 1 with those
  inside bursts of taps). Cards that came up: start 26, too many lost 22, end 17, stuck 7, leave 5, watching 8. Demo starts: 8.
- Read whole, with the page's state after every action: 410203 (Turn Back, won), 410025 (Up and Over, all home), 410016 (Hold the
  Line, lost), 410014 (First Snow, stuck), and for these four also a picture after every action; 410010 (Dig Down, all home),
  410018 (The Long Way Round, lost), 410019 (Home Before Dark, lost). From the print alone: 410013, 410023, 410053, 410123.
  I found nothing that breaks a rule.
- I also asked 30 games (those 20 and ten of my own) what the test does not ask. All came out right: "Start again" on a card
  began the level again 19 times of 19; "Next level" 3 of 3 and "Play again" 4 of 4 did what they say; in 199 sightings of a
  walker near a standing guard none got past it; no choice lasted over 6 seconds; every dig that stopped said why.
- How to read the log: one "game" of the test holds about three real ones, and "ended" is about the last of them. In 13 of my 37
  replays no job at all had been given in that last one. So the endings do not say how the played games went.

#### C. Would the test notice? Five of eight faults, yes
One fault at a time in a copy, the unchanged test, ten games (seeds 520020 to 520029). The same ten games on the real build: no flag.

| Fault made | Where | Games flagged | Rule named |
|---|---|---|---|
| The first tap on a guard sends it walking | `view.js` 759 | 7 of 10 | G1, right |
| A refused Dig is spent | `rules.js` 631 | 2 of 10 | L2, right (also R1, J5) |
| The game never finds out that it is stuck | `rules.js` 29 | 4 of 10 | S1, right |
| The level ends when the pass mark is out of reach | `rules.js` 1020 | 7 of 10 | R5, right |
| The level arrows do not ask first | `view.js` 1693 | 3 of 10 | A3, right |
| The end card comes before the last one has gone in | `view.js` 605 | **0 of 10** | none |
| "Start again" on the stuck card does nothing | `view.js` 671 | **0 of 10** | none |
| Walkers go straight past a guard | `rules.js` 685 | **0 of 10** | none |

- End card too early: the test has the check (E1), but it must happen to look within the last quarter second. I tried seven more
  seeds with a win in them: no flag either. I cannot say whether 200 games would have caught it.
- "Start again": the dead button was pressed twice (520021 step 96, 520027 step 94). The test never asks what it did. By reading,
  the same holds for "Play again" and "Leave".
- Guard: 20 guards were given, and my own check saw walkers pass a standing guard in 5 of the 10 games. The test never looks.
- Two extra packs. **Every Dig refused** with the words for ice (`rules.js` 594): no flag in ten games, because the test cannot tell
  a right refusal from a wrong one. **Six faults at once**: no flag in ten games. Five of them were met: "Next level" skips a
  level; the pass line is never said; a choice never lapses; no sound at all; every level is played on its flat stand-in. The
  sixth, a false stuck card, never came up in those games, so that one shows nothing.
- Do other tests catch what this one missed? I ran only the tags that ought to. Yes for the end card (E1), "Start again"
  (REPLAY-b), the guard and the Dig (WIN), "Next level" (A6b), the pass line (S2), the choice (L3) and the sound (SN2a). A false
  stuck card fails `rules_fair.mjs`. **Not for the flat picture: LD1, LD2, LD3 and LD5 say nothing about it.**

#### D. The pictures: all ten are there
- All ten levels opened at 390x844 with home, in play after 7 seconds. Each shows its path-traced picture; none is flat. Measured
  as well: 99.1 to 99.5 % of what is on the canvas is the level's own `start.jpg`. "Play" was ready about 1.1 s after opening.
- Looked at together and, for Levels 2, 6, 9 and 10, at full size. Nothing else looks wrong to me.

#### Found
No fault of the page. Five things for the lead to decide; none breaks a rule as written.
1. **Nothing I ran guards the pictures.** A page that plays every level on its flat stand-in, with no door to be seen, was not
   flagged by random play or by the loading scenarios. And if a level's `start.jpg` is missing, the packer puts the flat
   `start_flat.jpg` in its place without a word, while `index.html`, the one file whose sha256 is compared, stays the same (I tried
   it). This build is right: all 44 files and all ten pictures were checked (A, D). The next one needs the same.
2. Levels 9 and 10 are quick to lose. If nobody taps, the first one drowns 4.3 s after the clock starts and the pass mark is out of
   reach at 6.4 s (next quickest: Level 7, 9.5 s). A child who looks first loses the first try.
3. If the one that makes the pass mark leaves only guards out, the guard line replaces the pass line at once, and nobody sees
   "Eight are home." S2 and G4 meet there and TAPS does not say which wins. (410193, step 24. Two guards were left; the words
   say "your guard".)
4. The line fades almost away while a lemming is under it. TAPS does not mention it. Seen in 4 of 1,232 looks at
   which the line had words; once it hid the answer to a tap (410143, step 41). The test counts a faded line as shown.
5. A double tap with a job in hand can spend two: the second goes to a neighbour within 12 pixels, as L1 says. Once in 8 double
   taps that gave a job (410016, steps 66 and 67: two Builds).

#### What this run does not show
- Whether jobs do their work, or whether a refusal was right.
- Whether a button does what it says. Besides the job buttons only speed, pause, Resume, sound, "All games" and "Finish here" are
  asked.
- Whether a line that should come does come (pass line, "Waiting?", why a dig stopped), or whether a stuck card is true.
- The pictures, the sound, the opening look (skipped in tests) and anything on the real clock (it is stopped).
- Any other screen size, a page without home, a sharper screen (it ran at one pixel per point), Safari, a real phone.
- Much winning play: 24 of 200 rows ended won. Levels 9 and 10 ended won once each.

#### Not done
- I compared one level in full and 17 other seeds, not all 200.
- I ran the scripted scenarios only on bent packs and only for the tags named, and stopped the WIN run with the dead guard once
  Stand Guard could not be won. Lists A, B and D are not checked here.
- I changed nothing in the test. Three small checks would close most of the gap: that a button did what it says, that nobody
  walked past a standing guard, and that the canvas matches `start.jpg` once for each level.
