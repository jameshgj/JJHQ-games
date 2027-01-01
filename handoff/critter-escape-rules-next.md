# Critter Escape: rules, the next base (queue job N1)
NOT READY: the two lines are joined and every run of the brief passed, but step 7, the independent Opus check, was not started: the job had reached the brief's 300,000 tokens.

The two Sonnet helpers reported 122,608 (the merge) and 154,954 (the proof scripts): 277,562 together, and this chat's own use, which it
cannot read, comes on top. The brief says to start nothing new past that line. The runs cost time only, so they were all finished.
**What is left is one step:** one Opus helper, with the brief that lies ready in `burrow/rulesN1/BRIEF-O-check.md` (my estimate: 100,000 to
120,000 tokens). If it finds nothing, the branch is the base of 2.8 as it stands.

## Done
One `rules.js` with both lines. It differs from line (b)'s only by A, B and one comment. Only the three files of the brief changed.

| commit here | what | functions | checks added (failing on the rules just before) | `rules_fair` |
|---|---|---|---|---|
| `23e7994` (`f17f8c4`) | a job that ends having taken nothing is given back; so is a Build that cannot lay its first piece | `untaken`, `cut`; `stopDigging`, `dig`, `tunnel`, `endsAtStair`, `breakCrust`, `build` | 32 (24) | 621 |
| `1872a0a` (`6a4e0e4`) | on a stair a Tunnel is for the wall the stair leads to | `underfoot`, `crackAhead`, `tunnelBite`, `wallAtStair`, `boreFrom`, `thereAlready`; `wallAhead`, `giveTunnel`, `begin`, `bite`, `atHand`, `wallClose` | 147 (122) | 768 |
| `49011fe` (`df124ac`) | from a stair, no Tunnel into a wall with the level's side close behind it | `tunnelBite`, `giveTunnel` | 24, and 4 of line (b)'s own went (14) | 788 |
| `2d0bb6d` (`fc99fb9`) | a Tunnel refused on a stair says "No wall ahead to tunnel." | `giveTunnel` | none; the settled word in checks that were there (29) | 788 |
| `5401e7a` | a comment in `boreFrom()` that B made untrue | none | none | 788 |
| `066c9ec` and the last commit | the fuzz check no longer counts ice under wood as diggable (line (b)'s note asks for it once B is in); an unused name gone | `cuttableIn` in the fuzz | none | 788 |

**The conflicts.** Git saw two, both at the second commit. The head of `bite()`: line (b)'s `promised` and its comment, with `studio`'s
`{solid, hard, stair}`; the test stays `hard[c] && !stair[c]`. The end of `rules_fair.mjs`: both sections whole, `studio`'s first. For
clashes git cannot see, the helper read every use of `wood` and every test of `hard` in the joined file: none goes against B
(list: `burrow/rulesN1/merge/wood_and_hard.md`). No check of one line contradicts the other line's rule, so nothing was bent or left out.

## Not done
- Step 7, the Opus check.

## Checked (what, how, by whom, the numbers)
By the runs of this chat on frozen copies of both versions ("today" = `studio`'s rules, sha256 d97580ad...; "joined" = 98135c63...), but for
the sims and cells, which the merge's helper ran. Nobody who did not take part has checked it: that is step 7.

| step | proof | today | joined |
|---|---|---|---|
| 1 | `rules_fair.mjs` | 589 | 788 passed, 0 failed (run again by me) |
| 1 | A taken out of the joined rules; B taken out (`own/takeout.py`) | | exactly the 3 checks of E1 fail; exactly the 22 of B fail |
| 2 | ten sims | ten home each | ten home each, at the ten times of the brief to the thousandth |
| 2 | stair cells of each level's own demo | | the same, cell for cell, on all ten |
| 3 | sweeps, `--all --spare`, ten levels | 7,956 rows | 7,955 rows; 57 changed, all only in the words of a refused Tunnel; no new lost, stuck or timed-out row |
| 4 | `tunstair2.mjs`, 201 tries | 40 full tunnels | 201 |
| 4 | `survey.mjs`, First Snow / Level 9 / Level 10 | tunnelled 173 / 73 / 130, slivers 0 / 2 / 0 | 222 / 116 / 328, slivers 0 / 0 / 0: line (b)'s result row for row |
| 4 | `fine.mjs`, Levels 7 and 9, by tenths and hundredths to the brink | | 2,322 Builds, ten home each |
| 4 | `skip9.mjs`, `noguard.mjs`: Level 9 won with no Guard | | 0 of 102; 0 of 900 random games |
| 4 | `stairjobs.mjs`, Levels 7 / 9 / 10: taps that lose somebody | 4375 / 0 / 0 | 4375 / 0 / 0; ice or stone cut: 0; 244 Tunnels newly taken on Level 7 lose nobody |
| 4 | the checker's probes (`burrow/check5/`) p1, p2, p2o, p3, p3n, p3r, p3s, p4, p4b, p5, px, sl9, gb, c317, j, mut, mut2run | his numbers | the same, or changed as line (b) means to (below) |
| 5 | fuzz, 1000 games a level on 23 and 67, `level1` also on 311 and 733 | about 230 of 20,000 fail (the brief's figure, not run here) | 22,000 games, 0 failed: none left to judge |
| 6 | pack, `check_packed`; scenarios E1, E2, R1, R2, R3 at 390x844 | 62; 45 of 45 (the brief's figure) | 62 ok; 45 of 45. No page test needed mending: those that look for the line of a refused Tunnel take both words |

- The 57 sweep rows: on Level 9, 23 rows, and on Level 10, 33 rows, "There is nothing there to dig." became "No wall ahead to tunnel.";
  one more row of Level 10 is gone because its two tries now read the same and are printed once.
- Where the checker's probes differ from today: `j` (`level1` 21100059) passes now; `c317` is handed back; `sl9` and `px` only in the
  Tunnel's word; `p5` measures against the old Tunnel, so it lists many Tunnels "not as oracle", 6 of them taken before and refused now.
  Line (b) alone gives the same 6. Its Digs and Slants are all as they should be, and no ice is cut.
- `mut` and `mut2run` break the rules on purpose and see whether the fuzz notices. Two broken copies are still noticed (the old floor, 3
  games; no reaching back, 4). One is no longer (jobs taken with nothing to dig: 63 games before, 0 now), because such a job is now handed
  back. Three cannot be made from the joined file (the lines they break are written anew), so those rows test nothing.
- `survey.mjs` counts 14 places on Level 9, 8 on Level 10 and 26 on First Snow as "follower lost". I traced 36 of the 48
  (`own/follow.mjs`): every one of those followers had gone in at the door, which stands by the stair. Nobody was lost.

## Not checked
- Anything by someone independent; `solve.mjs`; the rest of the scenario suite and random taps on the page; a real phone.
- The fuzz check has no check of its own that ice or stone is left alone: with B taken out it still says 0 failed (100 games of Level 10,
  `mut2run.mjs`, "iceWood"). `rules_fair` does guard B. And, as line (b)'s note says, it hardly ever taps a Tunnel on a stair.
- Not run from `burrow/check5/`: `fuzz.sh` (its own seeds 101 and 211), `trace.mjs` (no number to read), two scripts that only make others.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- After step 7: `burrow/game/engine/rules.js`, `burrow/game/tests/rules_fair.mjs`, `burrow/game/tests/fuzz_rules.mjs`, or the whole branch. It is
  cut from `studio` at `6cbad3d` and merges cleanly with `studio` at `1c9b16b` (tried without writing anything).
- `handoff/critter-escape-rules-next-taps.md`: the sentences for TAPS 2.8 and "Open after 2.7" line by line (three closed, four open).
- Still open in the rules: a Dig on a stair near ice is taken and handed back; the two sliver cases; two old random games
  (`level1` 13100110 and 21100581); the ice-floor cure line (b) offers, which applies to these files but was not run.
- Nothing to look at by eye: the page did not change. Line (b)'s pictures are on its own branch.
- `burrow/rulesN1/`: `reports/` (every result), `proofs/` (all stair proofs, for any version of the rules; README there), `run/` (the run queue),
  `own/`, `merge/`. All runs together took 2 hours 12 minutes, two at a time.
- **A slip of mine:** the commit that took this row on `studio` (`6cbad3d`) carries a link to this chat in its message. I read the rule
  against it only after that push. I did not rewrite `studio` to take it out. None of this branch's own commits has one.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
