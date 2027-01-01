# Critter Escape: full test, list D
READY: list D is run, judged and independently checked; all ten levels are won by real touches at both sizes, random play is clean after one mend to the test, and the page has no fault that matters.

List D of `burrow/game/tests/FULL_RUN.md`: random play at 360x640 without home, 10 a level, and the ten wins by real touches at 390x844 and
360x640. Branch `work/critter-escape-fulltest-d`, cut from `studio` at 2cbfb02 (the game is that of 9e6e55c, the PACK commit). The page
tested: `index.html` sha256 `0720bc7a38a778c4dd559cf63dd48e13df960e04011c010a2c4a5f19936f428a`, the one the queue names.
`W=--with26`, and `--http` on the `phone_qa` lines. Machine: a fresh two-core cloud machine, each run alone on it.

## Done
| run | time | result |
|---|---|---|
| setup | 61 s | READY; rules_fair 589 passed, check_packed 62 ok |
| 1. random play, 360x640, seed 43001, the test as it came | 1049 s | 100 games, 8113 actions: 93 clean, 7 flagged; 2 distinct failures, both C3 |
| 1 again, the same hundred games, after mend A | 1000 s | **100 clean, 0 flags** |
| 2. `phone_qa fix 390`, the test as it came | 1061 s | 20 ok, 1 FAIL: Level 10 not won |
| 3. `phone_qa fix 360`, the test as it came | 1056 s | 20 ok, 1 FAIL: the same |
| 2 again, whole, after mend B | 754 s | **21 ok, 0 FAIL** |
| 3 again, whole, after mend B | 748 s | **21 ok, 0 FAIL** |
| random play, 20 new games (seed 47001), by the checker | 212 s | 1604 actions, 0 flags |

In the last run at each size: ten home and nobody lost on every level, no tap the solution needs under a menu or a hint, no console error or
warning. Random play flagged none of the "known and open" things.

### Flag A: C3, a little coat in one place and not in another. The TEST's fault
- What it said: "a coat is little in one place and not in another [coat 1]" (7 games), "more than three coats are little [5,1,8,9]" (4 games).
- TAPS C1: "until a coat's pictures have arrived its lemmings are drawn in the first coat, never blank". C3: a little one is little "all their
  lives". So while coat 9's sheet is on its way the page rightly lists its wearer as `{coat: 1, little: true}`. The test learnt from
  that entry that coat 1 is a little coat.
- Why only now and then: each game opens a fresh page, the stopped clock jumps seconds in a moment, and a sheet counts only once it is decoded.
  Caught in the act in seed 430014 (First Snow), step 2: lemming 1 in coat 1, little; one step later in coat 9, little. With the decoding held
  back 4 s the old test flags 10 games of 10 on the good page.
- On the real page, seen (`little_ones_before_and_after_their_sheets.jpg`): while the sheets are held back little ones are drawn small in the first
  coat, nobody is blank, and no size changes when the sheets come.
- **Mend A**, `tests/messy_taps.mjs`, one line in `glance()`: an entry in the first coat teaches nothing about the first coat. It still bites: a page
  with a fourth little coat is flagged in 10 games of 10; a page where coat 5 is little on nine levels but not on Dig Down, in 2 of 10.
- The price: random play no longer catches (a) the first coat being little, and (b) a little coat whose pictures never come (the old test
  flagged that page, by its wrong reading). Other tests do: two of the C3 scenarios go red for (a), 13 checks of C1 for (b).

### Flag B: Level 10 not won by `phone_qa`. The TEST's fault
- What happened, 8 times of 8 on this machine, at both sizes: the solution's Tunnel is meant for a lemming walking LEFT at x 340, in a chamber
  where four to six lemmings stand within 12 pixels of the finger. Recorded in the page, five runs: when the touch was handled, 0.40 to 0.45 s
  after the step fell due, lemming 8, walking RIGHT, was 0.2 to 0.9 px from it, and the one aimed at 2.2 to 3.1 px. Lemming 8 got the Tunnel, as
  TAPS L1 says ("the nearest lemming in reach that can take it"), and dug into the right-hand wall as far as the level's edge.
- The test then counted the step as done, because a Tunnel had gone, and never used the second one: 0 home at its limit of 420 s.
- It hangs on hundredths of a second, which is the likely reason why this level was won in the runs of the afternoon of 31 Dec (not shown).
- **Mend B**, `tests/phone_qa.mjs`, part `fix`: when a job goes to a neighbour who is not as good as the one wanted, and there is one to spare, the
  step stays due and is tapped again, as a player would. As good means: the step's own condition holds for it too, or it walks beside the one
  wanted the same way. The note of taps now says who got a job (`got`).
- It still bites: on a page where Level 10 has ONE Tunnel the mended test fails (one run, 360); so it does on a page that gives jobs to
  the furthest lemming within 12 pixels. Nothing was found that the old test shows and the new one hides.
- The mend had a first form, which tapped again even when the neighbour was as good (Level 10 alone 6 of 6, Level 8 2 of 2). The
  final file is the narrower one: it won Level 10 in both full runs and 4 times of 4 alone.

## Not done
- Nothing of list D is left open.

## Checked (what, how, by whom, the numbers)
- The runs: one detached chain, nothing beside it. The flags were judged, and both tests mended, by a Sonnet helper and this chat, from replays and
  controlled trials.
- An Opus helper that built none of it tried to show eight claims false. It counted every number again; replayed three flagged games with the
  old and the new test (same actions, same answers); recorded the Tunnel touch in the page; ran the mended tests on pages broken on purpose;
  looked at all 25 end pictures; and played six scenes at 360x640 by real touches (Level 10 won, Level 1 stuck, Level 2 lost and once
  ended with "Finish here", Level 5 stuck with a guard, Level 9 lost): every touch answered once, nothing cut off or overlapping. It found
  both verdicts right, corrected four sentences of this note, and showed that mend A could be one line stricter (below).
- I looked at the sheets of the ten wins at both sizes and of the play by hand: all ten levels stand on their path-traced pictures.

## Not checked
- A real phone; sound by ear; 430x932; the other parts of `phone_qa`; its `--order lemming` and `--order every` since mend B.
- The page the lead mended at 22:15 (`preview_final2`): everything here is on the page named above.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge: `burrow/game/tests/messy_taps.mjs`, `burrow/game/tests/phone_qa.mjs`, `burrow/playtests/2026-12-31-fulltest-d/`, this note. Lists A and B changed
other files.
1. YOUR RETEST OF THE MENDED PAGE: if it runs the ten wins with the old `phone_qa.mjs` and Level 10 fails, look for flag B first: run it with this file.
2. `phone_qa` ends with exit code 0 even when a line says FAIL: count the lines.
3. One hair of a fault, TAPS A6 ("it is never cut off"): in Level 9's name the tail of the y in "Way Round" loses its lowest 0.7 pixel (12 px
   letters on 13 px lines with `overflow: hidden`; `level_9_name_tail_of_y.jpg`).
4. For your judgement, no fault by TAPS:
   - Level 10's first Tunnel is easy to waste for a real player too: several lemmings under one finger, and one that walks right takes it into
     the wrong wall. The second Tunnel saves the level once.
   - The stuck card says "No way on from here." also when a job that would help is still in the tray (Level 10 with a Tunnel and three Digs
     left: `level_10_tunnel_went_to_a_neighbour_390.jpg`; Level 1 after 49 s with three Digs). S1 gives it that one wording.
5. Holes in the tests, for your open list:
   - Nothing in the suite sees a little one drawn FULL size until its sheet comes and then jumping to 0.8. The page does it right. One more line in
     `messy_taps.mjs` closes it: `one_line_more_for_C3.diff` (0 flags in 10 games on the good page, 10 of 10 on a page broken that
     way). Not taken: it is a new check, and it has not run on the hundred games.
   - For Dig, Tunnel, Slant and Build random play accepts anyone within 12 pixels as "nearest"; a page that picks the wrong one is shown
     there only when a Guard is given, and by the WIN scenarios.
- By eye, in `burrow/playtests/2026-12-31-fulltest-d/`: `ten_wins_360.jpg`, `ten_wins_390.jpg`, `played_by_hand_360_1.jpg`, `_2.jpg`. Logs in `logs/`, the
  checker's scripts in `check-tools/`.
- No pull request was opened: the branch is the handover, and a pull request would send James a notice.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
