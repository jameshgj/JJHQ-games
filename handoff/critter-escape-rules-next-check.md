# Critter Escape: rules, the independent check of the next base (queue job N1b)
READY: `work/critter-escape-rules-next` (at `c69d11e`) can be the base of 2.8 as it stands. I found no fault that the merge made. Three of
its draft sentences for TAPS need a few more words, and the offered cure for icy floors must not go in as it is.

Checked by the lead of this chat alone (on Opus, nothing of it built by me; no helper judged anything). "Studio" is the delivered
`rules.js` (d97580ad...), "line b" the branch `rules-8b`, "joined" the branch under check (98135c63...).

## Done
- Every item of `BRIEF-O-check.md`, with probes written from the sentences in TAPS, not from N1's scripts; and N1's own runs done again on
  trees I froze myself.
- `burrow/rulesN1b/`: `my/` (the probes; `setup.sh` makes the trees they compare), `results/`.

## Not done
- Nothing of the brief is missing.

## Checked (what, how, by whom, the numbers)

### The claims of the N1 note
| claim | verdict | what I did |
|---|---|---|
| One `rules.js` with both lines; from line b it differs only by A, B and a comment; three game files touched | PASS | diff, line by line: seven code lines (A, and B in `carve`, `digClips`, `bite`) and comments |
| The two conflicts are resolved rightly; git missed no other clash | PASS | `bite()` has both lines' parts. Every use of `hard`, `wood`, `stair` read. `rules_fair.mjs`: nothing of line b removed; of studio's, three lines changed, all for the settled word |
| "No check of one line contradicts the other line's rule" | PASS with advice | no check does; one sentence does: finding 1 |
| The table commit by commit | PASS | run at each commit: 621, 768, 788, 788, 788; failing on the rules just before: 24, 122, 14, 29 |
| `rules_fair`: 589 and 788; A out 3 red, B out 22 red | PASS | my own take-outs: 3 and 22. Each place of B alone is guarded too: `carve` 2, `digClips` 2, `bite` 18 |
| A job that took nothing is given back | PASS with advice | finding 3. Take-out: 26 red |
| On a stair a Tunnel is for the wall the stair leads to | PASS with advice | findings 1, 2, 4, 5. Take-out: 112 red |
| No Tunnel from a stair into a wall with the side close behind | PASS with advice | finding 4. Take-out: 14 red |
| The word of a Tunnel refused on a stair | PASS | 8,265 refusals on stairs (real ground and random ice), none says "There is nothing there to dig." Take-out: 29 red |
| Ten sims, stair cells of the demos | PASS | the ten times to the thousandth. More: each demo at four frame times under studio, line b and joined: every lemming's path and all the ground the same |
| Sweeps: 7,956 rows before, 7,955 after; 57 changed, only in the words of a refused Tunnel; none newly lost, stuck or timed out | PASS, but the count is 62 | all twenty run again and compared by a script of mine: Level 9, 26 reworded; Level 10, 35 reworded and one gone; the other eight levels not one row. N1's script keeps only one of rows printed twice: counted so, I get its 23, 33 and 1 |
| The stair proofs and the checker's probes | PASS | 36 runs: the same text, or the same totals, as N1 saved |
| "Nobody was lost" among the 48 lost followers of `survey.mjs` (36 traced) | PASS | all 48 traced: each went home through the door |
| Fuzz, 22,000 games, 0 failed | PASS | the same games again, and 10,000 on a seed of mine (509): 32,000, 0 failed |
| The fuzz check's `cuttableIn()` | PASS | one caller (line 244); `!hard[c]` is right for it and can raise no false alarm |
| The page: 62 and 45 | PASS | the same |
| The cure for icy floors "applies cleanly" | MISS | it applies, but fails: finding 6 |
| Merges cleanly with `studio` | PASS | with today's `c161ec6` too |

### My own probes, on Levels 7, 9 and 10
| probe | size | result under the joined rules |
|---|---|---|
| Four corners (`corners.mjs`): one tap from the same moment of play under base, studio, line b and joined, 16 s each, at 1/30, 1/60 and .05 | 31,093 taps (11,554 Tunnels, 8,522 of them on a stair) | no ice cut (line b alone: 776 taps cut some); no job spent for nothing or returned after taking ground; no Tunnel on a stair loses anybody. The two lines meet 14 times (10 answers, 4 only in the words): finding 1 |
| The same with random patches about the stair turned to ice or snow | 17,671 taps | no ice cut (line b alone: 474); the lines meet twice, the same way |
| Two to four lemmings put to work on one ground (`two.mjs`), with my own count of who cut what | 16,161 games, 42,557 jobs, a third of them on random ice | none spent for nothing, none returned after taking ground (studio, in 3,093 of the games: 286 spent for nothing) |
| Where should a Tunnel go? (`oracle.mjs`): the same lemming walks on alone, and its own way says what the answer must be | 32,605 Tunnels, 15,558 of them on a stair | on a stair all as the sentences say, but findings 4 and 5 and some refusals that say "ice" where "no wall" would do as well. 29 more "ice" answers on random ice I had not expected are right: the ice lay 2 to 7 columns ahead, inside the tunnel's first bite (R1). On studio's rules the same test finds hundreds of faults |
| 33 made cases (`crafted.mjs`) at 1/30, 1/60, .05 and the page's 4x | 132 runs | all as the sentence says; list with what studio and line b do: `results/crafted_all.txt` |

The 33 cases cover the brief's list: foot, middle or end of the stair on ice; the twig over water, over ice and beside it; ice at the
wall, behind one column of snow, as the tunnel's floor and one row higher; a Build on the last half units of ice; Dig and Slant on
that first piece and on the twig; two Tunnels or two Digs in one frame with ice beneath; stairs that cross, a stair on a stair;
cracks of 0 to 17; the side 22 to 27 behind; a guard or a builder in the way; who gets the longer stay at the door.

### Findings (none of them stops the base; replays below)
1. **The one place where the two lines meet.** A Tunnel tapped *before* a stair whose foot lies on ice that stands higher than the
   lemming's feet is refused, "Ice and stone cannot be dug.", and kept. Line b alone would take it (the lemming walks up and tunnels
   the snow wall), because the stair's foot hid the ice; since B it does not. 10 of 7,699 Tunnels on Level 10, none on 7 and 9. It is
   the known icy floor fault, now under stairs too, and it is what studio does. But the draft sentence "Wherever on the stair it is
   given, *or on the way to it*" is then not true.
2. **Given within 8 units of the wall "it starts at once"** is true only with no crack between: else it first walks to the stair's end.
3. **"Taken nothing" means not one cell of ground.** A job handed back may have cut stair pieces on the way (they stay cut: 50 of 27,038
   jobs), a handed-back Tunnel may leave its twig (2), and a second worker may still be spent on a crumb: 309 of 8,910 jobs took under
   20 cells (studio: 287 of 8,213).
4. **Low on a stair close to the picture's side the "edge" answer is missed.** Within 9 units of the floor the floor itself counts as the wall, so
   the side behind is not seen: the Tunnel is taken and spent on the side (Level 9, east room, a stair begun at x 424: 3 of 5,798).
   The same with a bump in the floor under the stair; then the stair's last piece is cut too. It breaks the 2.8 sentence "a wall with the
   level's side close behind it ... refused, and so kept". Studio does the same.
5. **A thin skin of snow before ice, at a stair's end.** On the known open list, but line b makes it easier to meet: studio refused such a
   Tunnel for want of a floor, the joined rules take it and spend it on the skin. None on the real levels (0 of 11,554); 18 on random ice.
   Worth curing before new levels put ice walls near stairs.
6. **The offered cure (`rules8b/offered/ice-floor.patch`) is not ready.** On the joined rules 6 checks fail: its own two (they fail on line b's
   own files too: they ask for x above 225, the tunnel ends at 222) and four of B's, which want a Tunnel at ice under a stair refused. In
   play it does what it says: on Level 10 all 245 wrong "ice" answers of my oracle are gone. So first a decision: refused as ice (B), or
   walk on up the stair (line b)?
7. **Four conditions of change 4 have no check**: taken out, 788 still pass. A crack under water; going on to the wall first when it is within
   24 units (out, 73 Tunnels of 4,480 start short of the wall instead of 7); the wall's distance off the stair's end; the twig's overlap of 4.
8. **Old, in every version, the delivered one too, and on no list yet.** (a) A lemming that has just turned back from a wall, with a crumb of
   it overhanging its own column: a Tunnel tapped then is spent on that crumb, facing away (Level 9, 2 cells; once in 11,554). (b) A Build tapped
   on a stair exactly in step with its pieces climbs the same stair again, lays nothing new and is spent (100 of 3,808 Builds, 95 of them on the stair, 5 beside it).

**Replays.** `node my/look.mjs "<where>" <time> <lemming> <job> <step> <joined, a or bA>` plays and draws them. Six lemmings are set down
30 units before the Build and come every .9 s; the first one builds at the x in the name.
| finding | where, as `look.mjs` wants it | tap |
|---|---|---|
| 1 | `home-before-dark/west room/right/181` | 22.9 s, lemming 5, tunnel, 1/30 (with `bA`: taken) |
| 4 | `long-way-round/east room/right/424` | 13.367 s, lemming 1, tunnel, 1/30 |
| 4, with a bump | the same | 12.95 s, lemming 1, tunnel, .05 |
| 8a | `long-way-round/east room/right/335` | 25.033 s, lemming 0, tunnel, 1/30 |
| 8b | `home-before-dark/over the pool/right/356` | 11.367 s, lemming 2, build, 1/30 |

## Not checked
- The page beyond N1's own run (62 and 45), random taps on it, `solve.mjs`, a real phone.
- My probes stand on Levels 7, 9 and 10 only, with every job to hand, also those a level does not give.
- Findings 1 to 5 were not cured, as the brief asks.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- **To merge: `work/critter-escape-rules-next`**, as its own note says. From this branch only this note and `burrow/rulesN1b/`; no game file
  is changed here.
- **Words for TAPS 2.8**, to put into N1's draft (`handoff/critter-escape-rules-next-taps.md`):
  - R3: "Wherever on the stair it is given, the lemming walks on ..."; then "Given on the way to the stair it does the same, unless ice or stone
    stands at the height of its body close ahead, under the stair's foot or not: then it is refused as ice (R1)."
  - R3: "Given within 8 units of that wall, with no crack between, it starts at once."
  - R1 to R4: "A job that ends having taken no ground is given back (stair pieces it cut on the way stay cut)."
- **For the open list:** findings 4, 5, 7 and 8. In N1's draft, the line on the offered cure should say that it fails the checks (finding 6).
- **A slip of mine, the same as N1's:** my commit that took this row on `studio` (`e08552b`) carries a link to this chat. The task's prompt has
  the row taken before `WORKERS.md` is read. I did not rewrite `studio`. None of this branch's own commits has one. One line at the top of
  `QUEUE.md` would spare the next chat the slip.
- You closed the queue at 03:25, after I had taken this row; I read that as "no new jobs" and finished this one.
- This chat cannot read its own token use. My estimate is that it went past the brief's 200,000 while the last runs (the sweeps) were going.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
