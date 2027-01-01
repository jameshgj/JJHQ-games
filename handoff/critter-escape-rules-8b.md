# Critter Escape: rules 8b (four small things in one pass)
READY: all four changes are built, proved and checked by an Opus helper that built none of them; with them come one
small change the mended fuzz check asked for and two that the Opus check asked for. You have the first three on
`studio` already; the rest is four commits on top (31 Dec, 19:40 Pacific).

Your log of 19:17 puts the last ones into the next version. They close three lines of TAPS's "Open after 2.7": two
workers on one ground, the words of a Tunnel refused on a stair, and the Tunnel at the wall a stair leads to.

**One thing concerns the build you are packing now.** Change 3, which is in it, moved one sweep row of First Snow from
"lost" to "stuck": a Build at x 155, y 506, heading left. The stair used to leave a crack at its foot, and the band
dripped through it down the only hole. Now it is joined to the bank and covers the hole, as a Build at any x from 156
to 184 always has. Nobody gets home in either. The player has a way out: one more Dig or Slant by the stair's foot
brings all ten home (29 of 124 places tried; the neighbouring places have 29 and 31: `burrow/rules8b/wayout155.mjs`).
I left it.

## Done, commit by commit
Only `engine/rules.js`, `tests/rules_fair.mjs` and `tests/fuzz_rules.mjs` in `burrow/game/` are changed. `rules_fair`
gives 753 passed, 0 failed: your 480 and 273 new.

| commit | what it does | functions | checks added (of them failing on the rules before) |
|---|---|---|---|
| `467e5fa` 1 of 4, on `studio` | the fuzz check charges a cut to the lemming whose cut it was | `justCut`, `charge`, `settle` in the fuzz | game 1700358 fails before, passes now |
| `b1f69a1` 2 of 4, on `studio` | a stair, or a thin floor, is a floor to a tunneller | `floored`; `bite`, `tunnel`, `endsAtStair` | 26 (13) |
| `8fba87d` 3 of 4, on `studio` | a stair begun at the brink joins the ground its builder stands on | `reachBack`, `roomAtFoot`; `nextPiece`, `build`, `roomToBuild` | 48 (32) |
| `f17f8c4` extra | a job that ends having taken nothing is given back; so is a Build that cannot lay its first piece after all | `untaken`, `cut`; `stopDigging`, `dig`, `tunnel`, `endsAtStair`, `breakCrust`, `build` | 32 (24) |
| `6a4e0e4` 4 of 4 | on a stair a Tunnel is for the wall the stair leads to | `underfoot`, `crackAhead`, `tunnelBite`, `wallAtStair`, `boreFrom`, `thereAlready`; `wallAhead`, `giveTunnel`, `begin`, `bite`, `atHand`, `wallClose` | 147 (122) |
| `df124ac` after the check | from a stair, no Tunnel into a wall with the level's side close behind it | `tunnelBite`, `giveTunnel` | 24 (14); 4 of this branch's own went |
| `fc99fb9` after the check | a Tunnel refused on a stair says "No wall ahead to tunnel." (TAPS 2.7) | `giveTunnel` | three of the 480 look for the settled word now |

- Thing 1, the cause: the builder stops when its next piece has no room, so a stair that ends against a wall nearly
  always stops short of it, by a crack of 1 to 10 units. The rules took that crack for a drop.
- Thing 2 is real (fuzz game 5900532). `tunnel()` looked for its floor in one place, ten units under the feet. Under a
  stair that is air, so the tunnel ended after one step (your 14 slivers), and the next lemming's tunnel at the same
  place took nothing at all. On its level shape the game passes now.
- The extra one: with the exact charge the fuzz showed jobs spent for nothing in about 1.5 games of 100, always two
  lemmings on one ground. The old check hid it. It is also your checker's advice a and c.
- The three of the 480 with a new expected word: "R2 tunnel is refused high on a stair", "tunnel heading 1 mid-stair
  over water" and "... over air". Nothing else in the 480 is touched.

## Checked (what, how, by whom, the numbers)
On today's levels, the final Level 10 included. "Before" is this morning's rules.

| | before | now |
|---|---|---|
| the checker's stair table, 201 tries (`tunstair2.mjs`) | 26 right, 161 refused, 14 slivers | 201 full tunnels |
| stairs built from every third column, both ways, that end within 24 of a wall, on First Snow / Level 9 / Level 10 (`survey.mjs`) | tunnelled 150 / 59 / 89, slivers 23 / 16 / 41 | tunnelled 222 / 116 / 328, slivers 0 / 0 / 0 |
| last x at which a first Build brings ten home, Level 7 / Level 9 (`fine.mjs`) | 355.9 / 238.9 | 357.9 / 240.9, the brink itself |
| `fine.mjs` from the start of the window to the brink by tenths, and the last 3 units by hundredths | from 356.0 / 239.0 on, 1 home | 2,300 Builds, ten home each |
| the ten sims, and the stair cells of every demo, cell for cell | ten home each | the same homes, times and cells |
| fuzz, 1000 games a level: all ten on 23 and 67, `level1` also on 311 and 733 | see the extra one above | 22,000 games, 0 failed |
| the packed page: `check_packed --http`; browser scenarios R1, R2, R3 at 390x844 | not run here | 62 ok; 27 of 27 |

Sweeps, `--all --spare`, row by row (`burrow/rules8b/sweeps_before_after.txt`):

| level | rows | what changed |
|---|---|---|
| `level1` | 2,531 | the one row above |
| `up-and-over`, `hold-the-line` | 51 and 174 | nothing |
| `long-way-round` | 453 | the Build at x 240, lost before, brings ten home; 5 refusals have the new word |
| `home-before-dark` | 1,301 | the Build at x 240, lost before, brings ten home; 6 refusals have the new word |

By whom: each change by its Sonnet builder; the joined rules by me; then two rounds by an Opus helper that built
nothing, with probes of its own. Its report, faults and all, is `burrow/rules8b/opus/REPORT.md`. In short: of 24,600
random Tunnels none was spent on a sliver or taken without a wall; 8,000 Builds within 6 units of a brink left no gap
and lost nobody (before, 1,572 of those places lost somebody); in 11,200 games of two or three lemmings on one ground
nothing was handed back wrongly. It found that change 4 let Level 9 be won with no Guard (25 of 102 tries). `df124ac`
cures that: 0 of 102, and 0 of 6,900 random games.

**With your own two changes.** The wave and the ice under a stair were not on `studio` in `rules.js` yet, so I wrote
them from the words of your log on a scratch copy of this branch: 753 pass, the table and the survey are the same, the
ten solutions bring ten home, and 1,200 fuzz games have one failure, which is old (`level1` 13100110, below). We
change no line in common.

## Not done, not checked
- The sweeps of `level1`, `up-and-over` and `hold-the-line` were run on `6a4e0e4` and not again: they give no Tunnel,
  and only the Tunnel changed after it.
- Not run: `solve.mjs`, the rest of the scenario suite, random taps on the page, a real phone.
- The fuzz hardly ever taps a Tunnel on a stair, so it does not guard change 4: with every such Tunnel refused it
  still says 0 failed. `rules_fair` does guard it. A small job for the next pass: let some games start from a stair
  built up to a wall.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
**To merge:** merge this branch (`studio` at f532066 is merged in), or pick `f17f8c4`, `6a4e0e4`, `df124ac`, `fc99fb9`
in that order. `fc99fb9` can be left out alone. `df124ac` belongs with `6a4e0e4`. Once your ice change is in,
`cuttableIn()` in the fuzz can say `!hard[c]`; today it also counts ice under wood, which is too lenient but never a
false alarm.

**By eye,** in `burrow/rules8b/look/`: `six_top.jpg` (old and new, a stair to a wall, with the twig), `six_midway.jpg`
(tapped half way up), `seven_brink.jpg` (Level 7, the Build at x 357.5). The twig reads as the next piece of the
stair. The page needed no change.

**What I chose where TAPS was silent**
1. The crack: the tunneller lays one more twig across it, up to 14 units, the length of a stair piece. Letting it drop
   and tunnel at the wall's foot fails over water and deep pits; tunnelling with no twig leaves a hole the band falls
   through.
2. From a stair, a wall with 24 units or less between its face and the level's side is no way through. The check
   looked at 432 places this refuses: every tunnel there had ended at the side.
3. From a stair, ice at hand behind a hanging lump of snow is refused as ice, not spent on the lump (two places on
   Level 9).
4. Given within 8 units of its wall the tunnel starts at once. At a stair's foot lying on the ground it may nick a
   piece, as one of the 480 asks.
5. The stair's foot joins over harmless drops too, as your brief says ("always"). At 30 of 47,000 places a follower
   who used to drop safely through the hole now walks up the stair and dies off its end; on Level 9 a Build begun 3 to
   6 units further back does the same. I tried the other way, joining only where the fall would kill: 4 checks fail,
   two of them places on First Snow where the followers are then lost.
6. A Build handed back says "It never reached the spot, so the build is given back.": the page shows only lines that
   end so.

**Offered, not built in:** `burrow/rules8b/offered/ice-floor.patch`. Where an icy floor rises by one row just ahead, a
Tunnel is refused with "Ice and stone cannot be dug." though the wall ahead is snow. It is an old fault, and on Level
10's second floor about one tap in six meets it. The patch is one line with two checks and cures all 770 places found.
But it turns 35 refused sweep rows of Levels 8 and 10 into "stuck, the demo's own tap still wins" (and 12 into ten
home), so it is yours to decide.

**Old, found on the way, not touched**
- A Slant at the end of a stair can cut pieces for nothing (`level1` 13100110; this morning's rules too).
- A wall with a thin skin of snow before ice is taken, and the Tunnel spent on the skin.
- A Dig on a stair's end that touches ground can cut it, the new twig too.
- A lemming in a pocket at the picture's edge may read "No wall ahead to tunnel." for the edge's line; seen only on
  levels given jobs they do not have.
- `check4/fine.mjs` never ends if its last x is past the place where the walker drowns (357.9 on Level 7, 240.9 on
  Level 9).

**Sentences for TAPS**
- R3: "On a stair a Tunnel is for the wall the stair leads to. Wherever on the stair it is given, or on the way to it,
  the lemming walks on as any walker would to the place where the wall stands in its way, and starts there, at that
  height; the stair stays whole. A stair that ends against a wall mostly stops a little short of it, because the
  builder had no room for another piece. A crack no wider than a stair piece is long (14 units) is not a drop to a
  tunneller: from the end of the stair it lays one more twig across it and goes into the wall, and those behind can
  follow. Ice or stone there: refused and kept (R1). A wall with the level's side close behind it (24 units or less):
  'That is the edge of the level.', kept. No wall within a tunnel's reach of the stair's end (24 units), or none with
  a floor to go on to at that height: 'No wall ahead to tunnel.', kept."
- R1, R3: "A Dig, Tunnel or Slant that ends without having taken any ground, because another lemming had it first, is
  given back; where ice, stone or the edge stopped it the line says so. A Build that cannot lay even its first piece
  after all is given back too."
- R2, one thing to add to yours of today: "Where there is no room to stand on the piece at the edge, the Build is
  refused and kept."

**Evidence:** `burrow/rules8b/` holds the briefs, every script (the paths in them are this machine's), `run_before/`,
`run_final/`, `opus/`, `brink/`, `stair/` and `A/`.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
