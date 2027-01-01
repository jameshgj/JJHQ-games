# Level 19, "The Long Winter": the independent checker's report

Scripts are in this folder; `bot.mjs` is my own sensible player (not demo.js), `lib.mjs` my own harness. Run from this folder.
Lemmings are #0 (first out) to #9. Places are x in level units.

| claim | verdict | in one line |
|---|---|---|
| a. the idea cannot be skipped | **PASS** | by the ground itself, and 27,395 random games found no way round |
| b. no taps | **PASS** | first loss 15.07 s; every tap held back to 8.63 s still brings ten home |
| c. wide windows | **MISS in two corners** | Dig: #1 ten, #3 eight everywhere; #2 nine, but eight on the last 3 units. Guard: ten everywhere but under the hole itself |
| d. "Guard at the top" fails plainly | **PASS in the gallery, MISS on the ledge** | on the ledge the scout is locked in too, and sending the guard walking kills nine |
| e. no near miss is deadly | **PASS** | every Build, Slant and Dig taken works; the rest is refused and kept |
| f. two slips have a way back | **PASS (two pits); slip 1 only just** | two pits: 81 of 81 pairs. First one digs: a 2 second window, and the stuck card says there is none |
| g. my own slips | see the list | none surprising but those under "Faults" |
| h. 20, 30, 60 frames | **PASS** | demo and my bot: ten home at 15, 20, 24, 30, 45, 50, 60, 90, 120 |

## 1. The first-time player (only start.jpg and the tray looked at; ideas written down first in `part1-notes.md`)
- Try 1, what my hands do after 18 levels: Glide on the first, **Guard on the second in the gallery**. The scout floats off the ledge, turns at the far
  wall and Builds left off the slope on to the ice shelf; Guard sent walking; scout digs the lower patch. Every step works, and then all ten walk
  right along the last passage into the hollow. Home 0, lost 0, the stuck card at 85 s. Plain why: the door is seen to the left, they are seen
  walking right, the one Guard is spent. `node p1b.mjs`
- Try 2: the same, the Guard kept, the second one digs in the white patch. Nine are penned on the stone; the scout builds, digs, drops into the last
  passage and is himself the Guard; one in the pit Tunnels right. Nine home at 118.7 s, the guard tapped twice, ten home at 129 s. `node p1c.mjs`
- Try 3, no hold: a Build off the ledge's end is refused at every place (low roof); with nobody held nine go off the ledge. `node p1d.mjs`
- Surprises: one. The ledge ends 4 units beyond the ice shelf's edge 162 below; the eye says "he lands on the shelf", he drops past it into the crack
  (194 deep). Seen once and understood.
- A temptation seen in the picture before anything else: the stone diagonal under the patch looks like a road for the Slant. Taken by #1 without a hold it
  sends nine off the ledge. Plain, and fair (`node faults.mjs slant`).

## 2. The claims, with numbers
**a. PASS.** Why it holds (`accept.mjs`, every standable place, both ways, every job):
- The last passage (y 680, x 103 to 335) takes no Build, Dig, Tunnel or Slant; its only way in is the hole at x 212, where everyone falls walking right. So
  only a guard or a builder could turn them, and no builder can stand there. Out of the hollow: one Build reaches y 719, two 698, three 692; the lip is 680
  and a step is 9 (2,126 games, nobody out). One Build is always needed for the crossing, so at most one is left.
- The gallery and the ledge take no Build. With no hold the nine fall at 15.6 to 27.7 s; the earliest stair under the lip stands at 27.6 s (`race.mjs`).
- A twig cannot close a hole or the shaft either: a walker at the wall drops through it (R2). Tried in the low room, x 196 to 212: ten home each time.
- Hunts (`a1.mjs`, `a2.mjs`): no hole at the top, six Builds instead of two, the Guard only in the last room: 12,024 games, at most two
  home. Pit and crossing as they should be, NO Guard, everything else doubled or more (Build 6, Dig 4, Slant 3, Tunnel 4): 1,691 games, nobody home. The true
  tray, the Guard anywhere but in the last passage: 11,554 games, nobody home. With the 2,126 in the hollow: 27,395. (The first "mode T" run in `a1.log` is
  void: I had given it no Guard at all; `a2.log` is the good one.)
**b. PASS.** `t0.mjs`. Glide and Dig both at 8.63 s (x 246 and 226) bring ten home; with the Dig to #2 up to 10.0 s nine, to #3 up to 11.0 s eight.
**c.** `c.mjs`, `c2.mjs`, same at 20, 30, 60: Dig to #1, x 180 to 229: ten. To #2, 180 to 226: nine; **226.5 to 229.5: eight**. To #3, 180 to 229: eight.
  To #4: seven. Guard to the scout, x 212.5 to 334: ten; **in the frame he lands (x 212.1): seven, level lost**.
**d.** `d.mjs`. Guard to #1 at nine places from x 72 to 262: nobody lost, all ten in the hollow. **On the ledge, x 266 to 336: see fault 2.** To #2: #1 is lost first.
**e. PASS.** `e1.mjs`, `e2.mjs`. Build on the slope walking left, x 348 to 430: ten home, every one; 337 to 347 and every Build going up: refused and kept. The
  longest fall on to the stair is 170 (x 348) at 20, 30 and 60; 175 kills. Slant left 106 to 172, right 98 to 164; Dig left 99 to 172, right 98 to 171: ten
  home. In the pit Dig, Build and a Tunnel to the left are refused and kept; Slant or Tunnel right lets them out. One random extra job in a sensible game
  (`e3.mjs`, 824 taken): under eight only where the pen was opened before the stair stood, where #0 dug the pit, once where my bot wasted the last Tunnel in a
  half-dug second pit, and three times where the Build stood in the door's room just after the guard was sent walking (he turns those behind him: 7 to 10 home).
  One single tap ends the level: the Guard spent a floor too early, in the low room (x 150 to 211). That is plain.
**f.** Slip 2, two pits (`f2.mjs`): 81 of 81, whichever pit is opened first. Slip 1, #0 digs (`f1c.mjs`): see fault 3.
**h. PASS.** `h.mjs`, `e1.mjs 20,60 3`, `c2.mjs`. Loose play (`jitter.mjs`: every tap anywhere in its window, Tunnel 1 to 45 s after the Build): 400 of 400 ten home.

## 3. Faults, worst first (`node faults.mjs <name>` replays each)
1. **A Guard made right where he lands lets others land behind him** (`landing`, `landing2`). Followers come down at x 212.0 to 212.4; those to the right of the
   guard walk on into the hollow. Scout (glider): only in the very frame of landing, 54.4 s: 7 home, lost. The more likely case: the scout has run into the
   hollow, and the player taps the next one again and again as he falls; he crouches 0.2 s where he lands: Guard at 64.1 to 64.3 s, 5 home, lost; at 64.4 s, 9.
   Smallest mend: I found no shape that cures it (every drop has it). For the rules' list: a lemming that lands within a unit of a standing guard is turned.
2. **Guard to the second one on the ledge locks in the scout** (`ledge`). A glider takes 2.5 s down the first shaft, a faller 0.8 s, so #1 is ahead of the scout there.
   Guard to #1 at x 300, 12.7 s: all ten behind him, nothing else to tap; the stuck card says to send him walking, and that kills nine. #1 spends 3 of the 12 s
   he walks before the lip on the ledge, so it will happen. Nobody dies by the guard itself. Smallest mend: none cheap (by reckoning the shaft would have to be
   under about 45 deep; or the band 2.5 s apart, not 1.5: `spacing.mjs`). I would leave it and correct the claim's words.
3. **Slip 1's way back is real but narrow** (`slip1`). All ten penned: Tunnel right, Glide to the tunneller, then Dig for somebody 3 to 8 units beyond the pit's wall
   **1.75 to 3.25 s after the Tunnel**: 9 of 9 pits. A second earlier or later, or further in, mostly fails; aimed at random 15 of 20 at the best moment. Three taps in
   about 3 s; pausing helps. At 30.5 s the stuck card says "No way on from here.", so most will start again: cheap, half a minute in. No mend needed.
4. **Dig to #2 at x 227 to 229 brings eight, not nine** (`dig2`): he steps left off the ice first, and #3 walks over him. Still a pass; no mend needed.
5. Three slips together can strand all ten: two pits, then Tunnel tapped twice in the left one (`twice`): both go into the right pit, none is left. Not counted.
6. Housekeeping: `start.jpg` is still the flat stand-in (same bytes as `start_flat.jpg`); the pack tool will stop on it.

## 4. Claim g: my own slips (`g.mjs`, `g2.mjs`, `g1.mjs`)
| slip | end |
|---|---|
| Glide to #1 instead of #0 | 9 home |
| Glide only when the scout is already falling off the ledge | 10 |
| Build tapped again as soon as the first stair is done | 10 |
| Tunnel 1, 2, 3, 4, 5, 6 or 8 s after the scout's Build | 10 each |
| Tunnel at 11.6 s, before any stair | 0 home, 9 lost: plain |
| Tunnel doubled, 0.1 to 5 s apart, one pit | 10 in 84 of 84 |
| Slant lets the pit out, the spare Dig opens the gallery | 10 |
| Slant by #1 on the patch; the same with #2 digging in its floor 1.5 s later | 0 home, 9 lost: plain |
| spare Build in the tunnel; on the ledge; in the low room | 10 each |
| Guard for the first of the band at x 214 to 320, the scout in the hollow | 9 each |
| Guard sent walking with the band half home | 10 |
| Guard sent walking by mistake 1 s after he took the post | 0 home, all in the hollow: the one Guard is gone |
| Guard in the low room, 1 s too early | 0 home |
| spare Build in the door's room just after the guard was sent walking | 7 to 10 (32 games) |

## 5. Not checked
The page itself (real touches, which lemming a crowded tap picks, the stuck card's look), the painted picture, sound, `sweep`, `solve` and `fuzz_rules` (the builders' own
runs), four or more slips together beyond the random games, and any change of shape: I changed nothing.
