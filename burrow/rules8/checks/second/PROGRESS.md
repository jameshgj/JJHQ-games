# PROGRESS check2 (second checker)
In hand: reading
- G1.sh (rules_fair, breaks, sims, replays) and AB.sh (first checker's A, B with snap3) running one after the other; P.mjs (B: made rooms/real levels, snap3 vs getsIn-always-yes) written
- A on snap3: identical to snap2 in every row (532/299/121 bored, 0 slivers, 0 refused in reach; followers 825 of 825)
- B2 (first checker's B) on snap3: slivers+partials 0/0/0 (snap2 0/4/20); the 19+9 refusals at leaning walls: forced tunnel slivers (g 144-188) = right; L10 x19 "hard" ×7 + L9 seed 3020: lemming OFF the stair on an icy slope, ice in its bite where it stands; the snow wall its way leads to bores 378/798 when forced. Same as this morning
- 15 random "unclear": all 15 refusals right. 2 unclear refusals (L9) where forced tunnel took 271 cells: to look at
- P rooms 3000 (seed 5): NO sliver taken by snap3; but getsIn refuses thin walls the tunnel would open (29 'thin wall opened, more beyond', 34 bored 190-399, 10 small-out). Looking for a clean case: thin wall beside a shaft
- P on real levels (seed 9; 1200 each on First Snow, 9, 10; 500 each on the other seven): 0 slivers taken; refused by getsIn alone 59: forced = 56 slivers + 3 of 190-399 (Level 9). Thin wall of 1-2 columns beside a gap up to 16 wide with snow beyond: refused off stairs (this morning opened); 3 columns or more fine
- G: rules_fair snap3 1693/0; with pristine rules 987/706; sims identical, 10 home in all ten; 7 replays exit 0; breaks all caught: getsIn yes 337 fails, no 753, begin no look 406, no8 undone 18, bit for stair 15 (6 if only the tidying path), never back 23
- C: 900 games (300 each L9, L10, First Snow, extra jobs, 19,797 cutting/building gives): highest begin() count 4 (L9 seed 81045, a real way of four falls); longest aim 16.6 s; no aim after 60 s; no double return; count never above level's
- D: ice in bite on a stair: rooms 1842 hits, 463 now taken, smallest stop on ice 5 (136-189 cells); real levels 239 hits, 14 now taken, none under 190 cells
- F3: REGRESSION found by re-running first checker's C2: two lemmings 0/1/8 apart both given a Tunnel at once before a gap: snap2 gave the second back, snap3 spends BOTH (total ground the same, 1344). Measuring how much the second takes
- F3 numbers (F3.mjs): made, gaps 3/6/9 x 7 distances = 21 pairs: snap2 spends two in 0, snap3 in 19, second takes 21-168 cells; gap 0: 5 of 7 on both. Real 2000 pairs: spent two old 312, snap2 110, snap3 119; lesser one under 190 cells 37/29/30
- FAULT candidate: OFF stairs, wall up to 8 thick with a pit/shaft up to ~16 wide behind it and snow beyond: from >24 away snap3 refuses ('noWall'), this morning and snap2 opened it. E2.mjs, E4.mjs
- FAULT confirmed (E4.mjs): wall 1..8 thick before a pit/shaft 8-16 wide with snow beyond, walker >24 away (or on a stair with a gap): snap3 refuses, morning+snap2 opened it; a shaft dug by the rules' own Dig (14 wide) too; the same wall 4-8 thick from 22 away is taken. Cause getsIn line 590
- scratch mend (brk/mend: at floor loss, 'the wall it was in is behind it, or open body-room begins within 7 beyond it' = yes): fair 1693/0, all E4 cases opened again; 5 slivers of 3000 in my jagged rooms, so a sketch only
- R.mjs, 3,400 real tries in random play with digs: the thin-wall refusal met twice (First Snow seed 517 t29.4 lem 9, wall 1 thick between two dug holes; turn-back once); all other new refusals are slivers. snap3 0 slivers everywhere
- morning's rules_fair: 480 pass, so 1213 new checks today, 706 fail on this morning's rules
- P rooms seeds 21, 22 (6000 more): 3 slivers taken by snap3 (looking); refused by getsIn alone 885: 753 slivers, 68 thin walls, 54 of 190-399, 10 small-out, 0 of 400+
# SECOND CHECK of rules 8. Rules: snap3/critter/engine/rules.js unless said; "morning" = pristine, "snap2" = what the first checker saw
**Verdict: not ready to hand on. The two old faults are gone on every real place I tried, but `getsIn` brings a new fault that touches every level, off stairs too: a thin wall in front of a shaft is refused.** One smaller step back since snap2: a second tunneller at a gap is now spent on leftovers.

## A. The first checker's probes again
Its classes: *bored* = spent, no tall face left within 9 columns; *sliver* = spent, face still there (its SLIVER and PARTIAL together); *refused in reach* = refused though 10 rows of ground stand within 10 columns; *unclear* = something else lies in the gap.

Up-and-over, 1,796 tries on each of the rules: snap3 is the same as snap2 in every row.
| morning / snap2 / snap3 | bored | sliver | refused in reach | right refusal |
|---|---|---|---|---|
| builder | 3/532/532 | 73/0/0 | 456/0/0 | 45/45/45 |
| builder, low stair | 279/279/279 | 0 | 0 | 0 |
| on the stair, facing | 30/299/299 | 26/0/0 | 243/0/0 | 41/41/41 |
| before it, facing | 27/121/121 | 9/0/0 | 85/0/0 | 9/9/9 |
| facing away (both) | 0 | 0 | 0 | 470/470/470 |

Followers: snap2 and snap3 825 of 825, morning 30 of 115.

700 random tries a level:
| morning / snap2 / snap3 | First Snow | Level 9 | Level 10 |
|---|---|---|---|
| refused, no wall | 511/511/511 | 407/407/407 | 501/501/501 |
| refused, ice/stone | 0 | 78/97/97 | 13/13/13 |
| bored | 167/169/167 | 62/68/90 | 102/113/113 |
| sliver | 0/0/0 | 0/4/0 | 5/20/0 |
| refused in reach | 2/0/0 | 37/28/9 | 36/10/30 |
| ice/stone, other words | 0 | 22/3/3 | 0 |
| unclear, refused | 16/16/16 | 62/58/62 | 6/6/6 |
| unclear, bored | 0 | 0/3/0 | 0 |
| given back | 3/3/5 | 0 | 0 |
| bored, its test saw no wall | 1/1/1 | 0 | 0 |

I left out 32 tries on Level 9 and 37 on Level 10 where the lemming had already become a builder, guard or slanter (the first checker counted them as refusals).

My better test: I lay a floor to the wall by hand, start the tunnel there by force and see what it takes; I also run the rules with `getsIn` always yes. Every snap3 try that is not "right":
- **Level 10, 20 refusals at the left wall (y 249 to 278): right.** Forced tunnels take 145 to 173 cells and stop with the wall ahead. Doubt on two (seed 4129, y 255): forced from the stair 155 cells, but 407 when I start it by hand a little differently. (I did not trace it.) The answer seems to hang on a fraction of a unit.
- **Level 10, 3 refusals (4046 twice, 4055), face leaning back:** not from `getsIn`. Forced: 280 to 306 cells, then the level's edge. No loss.
- **Level 10, the 7 "hard" at x 19: now traced.** The lemming stands OFF the stair on the icy slope at x 93 to 158, y 297 to 302, and the ice is in its bite there. Its way leads down to snow at x 19, where a forced tunnel takes 378 cells. This is what number 8 mends, but on plain ground. Same as this morning.
- **Level 9, 9 refusals:** 3 at x 151 to 160, y 306 to 313 (forced 144 to 163, right); 5 at x 14, y 348 (forced 159 to 165, right); 1 "hard" off the stair (seed 3020, x 275; forced at the key wall 798), as on Level 10.
- **Level 9, 3 "other words":** the wall is ice, refusal right, but it says "no wall" or "nothing there".
- **First Snow, 5 given back:** another lemming had cut the wall first. Right. (Two of these were spent on leftovers in snap2, one of them on 45 cells.)
- **Unclear, 84:** 15 at random, all rightly refused: 5 ice at or over the stair's end, 3 only a roof ahead (First Snow), 3 only a snow ceiling (Level 9, x 148 to 155), 4 a wall 13 or more columns away. Four of the 84 fall to `getsIn` alone; forced, they nibble a ceiling or take a sliver (163 to 271 cells).

## B. getsIn against the real tunnel
Classes: *sliver* = spent, under 190 cells, wall still ahead, not stopped by ice/stone/edge. *Thin wall opened* = under 190 cells, but the wall is cut through and more ground stands further on. Steps 1/60, 1/30, 1/20, an odd length, and changing lengths.

**(i) Taken, then a sliver:** real levels 0 of 10,500 tries (7,100 at random places on all ten levels; 3,400 in random play with many digs on seven). Morning: 40 and 25. Made rooms: 3 of 9,000 (seed 21 no. 1893, 147 cells; seed 22 no. 2237, 152, and no. 2400, 9). In all three a low lip lies before the wall.

**(ii) Refused by getsIn alone, then forced:**
| | tries | refused by getsIn alone | forced: sliver | 190 to 399 cells | thin wall opened | small, came out | 400+ |
|---|---|---|---|---|---|---|---|
| First Snow | 1200 | 6 | 6 | 0 | 0 | 0 | 0 |
| Level 9 | 1200 | 5 | 2 | 3 | 0 | 0 | 0 |
| Level 10 | 1200 | 34 | 34 | 0 | 0 | 0 | 0 |
| the other seven | 3500 | 14 | 14 | 0 | 0 | 0 | 0 |
| made rooms | 9000 | 1314 (1 given back) | 1108 | 88 | 97 | 20 | 0 |

By your measure (400 cells or more) no refusal was wrong. The Level 9 three only nibble a ceiling. Most made-room 190 to 399s I looked at were one big bite too. **The thin walls are wrong refusals: FAULT 1.** Worst clean case, a shaft dug by the game's own Dig, wall 5 thick, walker 40 away:
```
 .....................xxxxx..............xxxxxxx
 .@...................xxxxx..............xxxxxxx
 xxxxxxxxxxxxxxxxxxxxxxxxxx..............xxxxxxx
```
snap3: "No wall ahead to tunnel." Morning and snap2: 105 cells, through into the shaft.

## C. begin() calling giveTunnel()
900 games (300 each on Levels 9, 10, First Snow; extra jobs), 19,797 jobs given. Highest count of `begin` for one job: 4 (Level 9 seed 81045; the lemming really fell from place to place). Longest time with an aim 16.6 s; none after 60 s. No job given back twice; no count above the level's. By reading I also find no endless round: each new place is further on, and a blocked lemming finds no place.

## D. Number 8
Gives on a stair where the rules without number 8 say "hard": 1,842 in made rooms, 239 on five real levels.
- Real: 14 now taken (10 on Level 9), none under 190 cells.
- Rooms: 463 now taken. 5 stop on ice under 190 cells (52, 136, 168, 189, 189), 17 at the level's edge under 190.
- Made cases: way to snow, taken (1260 cells); to ice, off a drop, a gap of 12, turned by a guard, snow 2 thick over ice: all refused and kept; a gap of 6, taken (1134). I could not break it.

## E. Line by line
- **590** (`!floorAt(x)` ... `open && !lintel(x)`): FAULT 1. It cannot tell "through the wall, and something more beyond" from "the wall is still there".
- **591 and 708:** the second is counted from the first ground met, so the start matters. The same wall 4 to 8 thick is taken from 22 away (it starts at once) and refused from 26 away (judged from the wall's face).
- **581, 583:** any first ground at all, then ice or the edge, counts as getting in. So 1 to 63 cells can be spent: 40 of 7,100 real tries. Exactly as this morning.
- **580** matches `endsAtStair`. If pieces end the tunnel before any ground it is given back, not spent. `hardIn` and the order (stair, edge, ice) match `cut`/`carve`. `floorAt` and `laySill` agree on the piece over ground. I found no other reason why `tunnel()` would stop at its first step on yes.
- **394:** a stair that carries it up more than 9 gives the Tunnel back before it looks again (DOUBT 4).
- **706:** ice off a stair is still answered before the wall is asked (DOUBT 3).
- **722, 725:** at a wall that leans out it says "There is nothing there to dig." or "No wall ahead to tunnel." with a wall in plain view.

Changes OFF stairs, other than 4 and 5, each with a made case (E2, E4, E6.mjs):
1. Thin floor (6 deep), wall 9 or 40 thick: spent 147 cells, now refused. Meant.
2. Thin wall before a pit or shaft: FAULT 1. Not meant, I think.
3. Two walls 3 thick, 6 apart, on a thin floor: the first was opened (63), now refused.
4. **The wall is gone when it gets there, another stands 80 further on: was given back, now it walks on and is spent on the second wall (1050 cells).** Not in your list; new in snap3 (snap2 gave it back).
5. A tunnel begun on plain ground whose floor becomes a stair goes on (798 cells, now 2730). Already so in snap2.

## F. The doubts that were left
1. **Face leaning back: still so.** Real stairs, 3 of 12 refused (leans 1 in 12 from 60 and 63; 2 in 12 from 66). Kept, not spent. I would hand on with it.
2. **Dig and Slant slivers: still so, same on all three rules.** Dig 4 to 24 ground cells (with 32 to 48 stair cells), Slant 22 to 154, within 5 of the stair's end. I would hand on with it, noted.
3. **Close second tunneller: worse than snap2 where there is a gap.** See DOUBT 1.
4. **The painted twig: still so.** The piece is painted on a layer above the holes, and only cells marked as wood are wiped. If the wall's foot under it is dug later, that bit of twig, 5 high and as wide as the foot, stays hanging before the hole; nothing stands on it and lemmings pass through it. A tunnel along the piece never cuts there; a later Dig or Slant can. Up-and-over: at least 197 of 784 pieces lie partly on ground, mostly by one cell. Random tries: 9 of 14. Harmless to play; a small blemish. I would hand on with it.

## G. Numbers
- `rules_fair`: snap3 1693 pass, 0 fail. Morning's own file: 480 pass. So 1213 checks are new; on the morning's rules 706 fail.
- Ten sims: identical in snap3 and pristine, ten home in each.
- Seven replays: none fails.
- Fuzz seed 6421, 300 games each on the five levels: 0 failed games.

| break | rules_fair fails |
|---|---|
| getsIn always yes | 337 |
| getsIn always no | 753 |
| begin() gives back at once | 406 |
| number 8 undone | 18 |
| `cut` sets b.bit for stair pieces | 15 (6 if only in the tidying) |
| jobOver never gives back | 23 |

All caught. Nothing in it catches FAULT 1: a mended copy passes the same 1693.

## FAULTS
1. **A thin wall before a pit or shaft is refused, on plain ground and stairs.** Wall 1 to 8 thick, pit 8 to 16 wide, snow beyond; walker more than 24 away, or on a stair with a gap (E4.mjs). Closer, or flush against a stair's end, only walls up to 5 thick are refused, and some of those are taken. Snap2 opened every one; the morning's rules too on plain ground. A dug shaft is 14 wide, so players make this place themselves. Met twice in 3,400 real tries: First Snow seed 517, 29.4 s, lemming 9 between two holes, wall 1 thick; and Turn Back once. Rare, but "none refused where a tunnel could get in" is broken. A sketch of a mend is in `check2/brk/mend/engine/rules.js` (yes also when the wall it was in is behind it, or clear body room begins within 7 beyond it): `rules_fair` 1693/0 and all these walls opened, but 5 slivers in 3,000 made rooms where snap3 has 0. Add thin walls to the tests.

## DOUBTS
1. **Second tunneller at a gap (I would mend this too).** Two lemmings 0 to 40 apart, both given a Tunnel, gaps 3, 6, 9: snap2 spent two in 0 of 21 and gave the second back; snap3 spends both in 19 of 21, the second on 21 to 168 cells of leftovers. From "looks again". Flush walls: 5 of 7 on both. Real levels, 2,000 pairs: both spent 312 / 110 / 119 (morning/snap2/snap3); the lesser under 190 cells 37 / 29 / 30.
2. **The Tunnel wanders to a second wall** (E, change 4). Decide whether that is wanted; it can be far from where the player tapped.
3. **Number 8's trouble remains off stairs:** 8 of 2,100 tries (7 on Level 10, 1 on Level 9). As this morning.
4. **Carried up more than 9 by a longer stair:** given back, though a Tunnel given on that very spot is taken (3 of 3; E5.mjs, gap 10). R3 allows it; number 7 says otherwise.
5. Taken or refused seems to hang on a fraction of a unit in 2 tries (seed 4129), or on how far off the lemming is (FAULT 1).
6. 3 slivers in 9,000 made rooms; none on real levels.
7. The words at a wall that leans out (E, lines 722 and 725).
8. 1 to 63 cells spent before ice or the level's edge: 40 of 7,100 real tries, as this morning.
9. TAPS.md does not have today's rules yet.

## NOT CHECKED
The page in a browser (F4 is from reading). The sweeps and the fuzz seeds now running. Whether the band can follow anywhere but up-and-over. Refusals on snap3 where the first checker's own test said "no wall" (counted, not looked at). 69 of the 84 unclear tries one by one (only sorted by machine). Most of the 88 made-room refusals of 190 to 399 cells. The mend sketch beyond the runs named. The new checks one by one.

What I decided: I kept the first checker's classes so the tables compare, and added mine beside them. I did not always keep to one run at a time: early on two of my scripts ran together, and later probes ran beside my fuzz. Nothing outside `/home/claude/work/out/rules8/check2/` was changed.

DONE
