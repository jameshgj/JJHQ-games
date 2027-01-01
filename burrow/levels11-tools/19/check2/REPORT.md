# Level 19, "The Long Winter": the second independent check

Scripts are in this folder (run them from here). `w.mjs` names the places; `bot.mjs` is the first checker's sensible player with the places moved;
`hunt*.mjs`, `X.mjs` are my own random players; `replay.mjs fps job:id:time ...` replays taps. #0 is first out. x and y in level units.

| | verdict | in one line |
|---|---|---|
| A. fault 2 (the scout locked in) is gone | **PASS**, but for one 1/60 s | 20 and 30 frames: 0 bad of 13,086. 60 frames: bad only in the very step he lands on the ledge |
| B. the new ground opens no way round and no trap | **PASS** | 6,000 random games without the pit or without the bottom Guard: none over 1 home; nobody left behind on top |
| C. claims a, c, e, f, g, h again | **PASS, c MISSES at the last landing** | the last drop is **32, not 28**: fault 1 is NOT mended |
| D. ten taps of my own | see the list | only fault 1 costs a level that was going well |

## Faults
**1. The last drop is still over 30, so they still crouch where they land (fault 1 of the first check stands).** In `gen19.py` the roof of the last passage,
`rect("stone", dx1, YF - gap - 12, XM, YF - gap)`, is 12 thick and is drawn over the low way's ice floor: the floor is at y 612, not 616, and the drop to 644 is 32.
Rules: over 30 they crouch for 0.2 s. All nine who fall crouch at x 216.0 to 216.3 (`node lastdrop.mjs`, `node col.mjs 210 222`).
- A Guard given to one of the band in those 0.23 s (14 steps of 1/60) lets 1 to 4 land behind him: first of the band 5 or 6 home, second 6 or 7, third 4 or 5; one
  step later 9, 8, 7 (`node landBottom.mjs 60`). Tapped again and again as he falls: under eight home in 5 of 5 (`node D.mjs 30`, line 8).
- Replay, 6 home, level lost: `node replay.mjs 30 glide:0:3.000 dig:1:7.567 build:0:24.433 tunnel:2:24.433 slant:0:39.700 guard:3:58.300 release:3:69.533`
  (the same with guard:3:58.550: 9 home).
- Smallest mend: that roof `slab` (8) thick instead of 12. Tried on a copy of the mask (`mend1/`, put `LEVELDIR=$PWD/mend1/` before any command): drop 28, no crouch,
  the replay above brings 9, tapping again and again 9 in 5 of 5, demo and all windows as before. Only the very first 1/60 s stays bad (see 2).
**2. Landing exactly behind a standing guard (small; no shape cures it).** The chute's end is 28 above the ledge; they land at x 315.0 to 315.4. At 60 frames, a Guard made
of #1 in the one step he lands (12.52 s, x 315.2) lets six land in front of him, and they walk off the lip: six dead. A step later nobody.
- Replay: `node replay.mjs 60 glide:0:3 guard:1:12.517` (6 lost); `guard:1:12.533` (0 lost). Tapping again and again at 60 frames hits it in 2 of 15 (`node D.mjs 60`, line 9).
- The same one step exists at the last landing (scout 4 home, `node landBottom.mjs 60`, step 0). Mend, in the rules and not here: a walker that lands within a unit past a
  standing guard is turned. I would not hold the level for it.

## A (`A.mjs`, `A2.mjs`, `dbg.mjs`)
- Every frame of #1's life from the burrow to the lip, against glider moments from 0.6 s to the scout's last instant in the air: 20 frames 4,542 games, 30 frames 8,544:
  the scout gone on, nobody dead, the other nine held on top, every time. 60 frames: 9,628 games, 58 bad, all in the one step of fault 2.
- Whole games (113 places, the guard sent on when the stair and the floor are ready): nobody lost, all ten in (or walking into) the last hollow.
- Sent walking at once (up to 1 s): 8 die, as if nobody had been held; the scout and the guard, who goes last, live. After 2 s 6 to 8 die, after 4 s 5 to 8, after 8 s 2 to 8.
  The ground does this, not the guard: with the Build at 24.4 s the stair is whole at 35 s. Plain.
## B
- Jobs taken (`accept.mjs`, both ways): on the chute only the Guard, and a Build at x 271 to 272 walking UP it (288 games: harmless, `B1.mjs`). On the ledge and in the hollow no
  Dig, Slant or Tunnel from the floor; Build right at x 264 to 309, left at 281 to 329. Upper run: Guard and Dig only; a Slant on the patch is refused.
- Hollow under the chute: Guard on the chute or ledge, then up to 3 Builds, 3 Tunnels, 2 Slants, 3 Digs from stairs there, then the guard sent on: 1,000 games, nobody left up there, nobody killed while he stood
  (`hunt.mjs T`). Spare Build there in a good game: 96 of 96 ten home. Two odd taps anywhere on the new ground (`X.mjs`): 567 of 593 ten, 26 under eight. The 14 I read all had the spare Dig in
  the tunnel's floor, 12 with the spare Tunnel wasted within about a second of it, 2 where my player gave the last Tunnel while that pit was still being dug: its floor then ends 10 above the pit's and
  the rest stay in (`X2.mjs`; 4 s later: ten). Two slips each. The Dig alone there, the Tunnel given with sense: 45 of 45 ten (`B4.mjs`).
- Niche: Build left at x 55 to 86 only. By the first to come home ten; by the second eight; by the fifth nine (`B3.mjs`).
## C
- a: no hole on top and the Guard kept for the bottom (500, best 1 home; nobody walking right can Build up there, so nothing else holds them); no hole, the Guard used on top or nowhere (2,650);
  pit but no Guard in the last passage (2,650; in a sample of 150 eight or more got down there in 66), four Builds in the last hollow (200): nobody passes. Control, the same wild player with the Guard at the bottom: 54 of 150 pass.
- c: Dig to #1, x 180 to 229: ten; to #2 nine, but eight from 226.5; to #3 eight. Guard to the scout, x 216 to 334: ten (60 frames: not in his first step). To one of the band: fault 1.
- e: Build on the slope walking left, x 352 to 432: ten, all; 340 to 351 and every Build going up: refused, kept; longest fall on to the stair 168. Slant left 118 to 177, right 110 to 169; Dig left 111 to
  180, right 110 to 179: ten, all; the rest refused, kept.
- f: two pits 52 of 52 (also at 20 and 60). First lemming digs: 101 of 138 pass, 78 with ten; good for every pit from 1.75 to 2.0 and 2.5 to 3.75 s after the Tunnel (`F.mjs`). Wider than before.
- h: my player at 20, 30, 60 and demo.js at 15 to 120 frames: ten home; the windows above are the same at 20 and 60.
## D (`D.mjs`)
| tap | end |
|---|---|
| 1 Dig, Slant, Tunnel, Build on #1 on chute or ledge (24) | refused, kept; 9 home (he was already past the patch) |
| 2 Guard to the first out of the tunnel, sent on or left (12) | 0 home, none lost: the one Guard is gone, plain |
| 3 the pit opened by the Slant (6 pits) | 10 |
| 4 spare Tunnel in the hollow or on the ledge (8) | refused, kept; 10 |
| 5 Dig by #1 at x 228 to 262, then #2 in the patch (18) | taken at 228: 10; else refused, 9 |
| 6 glider on the chute, off it, on the ledge, off the lip (23) | 10 |
| 7 glider to #1 on chute or ledge, #2 digs (4) | 9 |
| 8 Guard tapped again and again on the first of the band in the last drop (5) | **5 or 6: fault 1** |
| 9 the same on #1 as he drops on to the ledge (15) | 0 home as with any Guard on top; at 60 frames 2 of 15 kill five: fault 2 |
| 10 Tunnel 0 to 10 s after the scout's Build (6) | 10 |
## Not checked
The page (touches, card, picture), `sweep`, `solve`, `fuzz_rules`; the glider's every moment at 60 frames (every fourth); the mend as a real build (only as a changed copy of the mask).
