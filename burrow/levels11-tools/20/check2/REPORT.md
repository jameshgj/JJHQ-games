NOT FAIR, by one small hole: at the mouth of the scout's tunnel a Slant is TAKEN AND WASTED, and the level is then stuck for good. A strip of ice closes it (tried). All else holds: nobody got eight home without the idea.

Commands run in `/home/claude/studio/burrow/levels11-tools/20/check2/` (real `engine/rules.js`; x is the PICTURE's x, burrow on the right). "Number 1" is the first lemming out.

## FAULTS, worst first
1. A SLANT WASTED: `node mouthslant.mjs` (any case: `node mouthslant.mjs 157 7 60`; how wide: `node slantmouth.mjs`). If the second stair is begun in the mouth of the scout's tunnel (x 151 to 159: its first
   0.4 s after coming out, where a player who waits with Build in hand taps first; it is a good stair, ten home), the band walks down it into that tunnel. Standing 3 to 6 above its floor, their Slant
   bites a sliver of the snow ceiling and is spent in one step (0.03 s). Any of the nine, walking either way, x 154 to 166, 2.4 to 4.9 s of the 26 s in which they pass. Nobody is lost, all sit in the
   ice room, no way back. In 400 sensible lines of play (`node unexpected.mjs 400 21 240`) it showed in 142, all with such a stair, and nothing else of the kind showed. It is the same sort of fault as 5 and 6 of the first report.
   CURE, tried on a copy of the map only: ice over that tunnel, rows 462 to 469, x 133 to 158 (in `gen20.py`: `rect("ice", X2, yb - 29, B0 - 4, yb - 21)` after the ledge's snow wall; 208 cells). Then the Slant is
   refused and kept there; every place of both stairs, the Slant, the demo and 499 of 500 unsteady plays still bring ten home. Replay: `CHECK_MASK=/home/claude/work/out/level20/check2/mask_lintel.bin node mouthslant.mjs` (`lintel.mjs` made that map).
2. Tiny, no cure needed: (a) a first stair begun at x 90 to 95 is a single twig, and for 0.03 to 0.07 s after it the scout takes the SECOND Build too: wasted, stuck (`node digonstair.mjs`, its line with `build R in rocks 1`).
   (b) While the Dig is under way, one that has stepped into the hole takes a Slant, Build or Tunnel; with number 2 digging only for a Dig at x 249 to 251, for 0.2 s (`node holewrong.mjs 1 1`).
   (c) A Guard given in the burrow's mouth (x 385 to 409) sends the others back into the chamber, where a Build is taken (`node runsweep.mjs 6`). (d) A Guard at x 382.8 to 385 pens them in a strip 2 wide at the
   burrow's step, where they twitch on the spot (`node stepguard.mjs`). In (c) and (d) the Guard has already cost the level.

## The builder's "known and accepted": my view
- The first one's Dig, the hollow opened too soon, the glider to one in the hollow, any wrong Guard: acceptable. The band lives in all of them (with the glider misplaced the first one falls) and the reason is in view.
- The Guard in the fifth of a second of landing: for the scout (one frame) and for the second Guard (8 or 9 home) acceptable. For the FIRST OF THE BAND (the scout let go) it is not harmless: in those 0.2 s
  5 to 8 die and 1 to 5 get home, from 0.24 s on ten (`node holdtest.mjs`). A falling one answers "It is busy falling", so who taps again and again hits just that moment: 88 of 200 such players lost the level
  (`node impatient.mjs 200 band`; to the scout 3 of 200, the second Guard 5 of 200). Nothing in the picture tells why. I see no shape that cures it: it is the rules' crouch after a fall, so it belongs on the rules' list.
  I do not count it against this level.

## 1. The idea again: about 49,000 plays, no win without it
- The lip: a Guard holds the band, the scout's first stair from every place, the Guard sent walking: 213 games, 1,917 falls, nobody came down alive; the shallowest is 181.0 (175 is survived), 6 to spare (`node lipfall.mjs`).
  Two Builds in that room reach no higher. So the first checker's two cheats are dead: `node topguard2.mjs` (750 plays: Guard to number 1, 2 or 3 at ten places, sent walking at three moments or never, or given the glider): 2 home at most.
- Random search with a Guard first up in the run, other orders moved, dropped or doubled, Guards sent walking at any time: 11,053 plays (`node mutate.mjs 100000 101 1 - 570`), in about 7 of 10 of them the
  Guard really stood (538 of 762 counted): no win in any of those. The 67 wins are plays in which its lemming never came to the Guard's place, so that both Guards were kept.
- The same with one to four orders changed and no Guard forced: 5,511 plays, 432 wins, every one the idea, all nine jobs used. With one job less in the tray: 12,022 plays (guard, dig, tunnel, slant, glide, build), no win.
- One new thing: with ONE Guard below, those who turn at the slope digger's face and walk back up just as it breaks through fall out walking RIGHT, to the door, with no second Guard. 10,949 plays made to find it: 4 home at most
  (12 times), 3 in 1 of 100 (`node oneguard.mjs 1000000 2 330`). Eight would need seven of them on the last 7 units at once: out of reach, and no harm in the real solution.
- Every place, one Guard less, from the scout on the ice floor (`node ends3.mjs oneGuard 4 5 170`): 47,089 taps, 7,385 plays, two jobs deep complete, the third cut by time (100 of 1,158): 4 home at most.
- Why it holds (`node acceptmap.mjs`, every 0.25 units, both ways): each room takes one kind of job only, so Glide, Dig, both Tunnels and both Builds are gone before the ice room, and two Guards and the Slant are left for two turns.

## 2. The new run: PASS
- `node runsweep.mjs 6` and `node runsweep.mjs 1.7 60`: 940 games, no Guard or a Guard at every place to number 1 to 4, 103 million offers of a job to walkers both ways: only the Dig on the patch (x 248 to 298) is taken, and 2(c).
  Nobody turned without a cause, sank, fell through or got past a Guard; 2(d) is the only place where anyone sticks. A Guard at the very lip, to x 102.2, holds all (`node lipguard.mjs`).
- Digs in the run with others in the hole: 143 digs, 311,577 offers (`node holejobs.mjs 4`): 2(b).

## 3. One wrong tap: PASS but for fault 1
- Every place, walker and stage: Dig, Tunnel, Slant, Build, Glide along three lines of play (`node onewrong.mjs dig,tunnel,slant,build,glide`, also with `ALT=1`, `ALT=2`): 37,863 taps, 3,980 taken and played out; Guards and
  releases, along the first of those lines only (`node onewrong.mjs guard,release 4`): 3,476 played out. Beside the accepted ones only faults 1 and 2(a). But for the landing moment no wrong Guard killed anyone there; an upper Guard sent walking before all are down kills up to 7 (plain).
- The sensible places (`node windows.mjs 20`, `30`, `60`: 738 plays): both stairs, the glider (also in mid-fall), the hollow's Tunnel and the Slant ten home everywhere. Dig by number 2 / 3 / 4 / 5: 10 / 9 / 8 / 7
  (number 3 at the patch's far end 8). First Guard to the scout ten; to the band's 1st / 2nd / 3rd / 4th 10 / 9 / 8 / 7, one more or less by the place. Second Guard 10 / 9 / 8 / 7.
- An unsteady hand, every tap at a random sensible place: 998 of 1,000 ten home, one nine, one eight (`node jitter2.mjs 1000 5 30 200`).
- No Slant is taken going down the bank, no Tunnel in the last room: the builder's cures (2) and (3) PASS.
- Remark: after a Guard first, who then sends it walking loses up to nine at the lip (row 20 says "nobody is lost"). The open drop is in view and the last Guard can stop it, so I accept it.

## 4. The demo: PASS
- `node tests/sim.mjs last-light`: ten home, 123.76 s. Same film loop at 1/20, 1/25, 1/30, 1/50, 1/60 and 43 more step sizes from 1/15 to 1/144: always ten (`node demo2.mjs 20 25 30 50 60`).
- Longest fall survived: 146.6 to 148.3 in the demo, by step size. The limit is 175.

NOT CHECKED: the page, touch, pictures (run and hollow are 20 high, a lemming is drawn about 32 tall), sound; the repo's own sweep, solve and fuzz; the cure beyond the runs named. `node odd2.mjs 400 3 50` (400 random games): all end or are
called stuck; in four of them one hangs in the air for a few frames while the ground is dug from under it, as the first checker saw. The random searches are wide, not complete.
MY SLIPS: two searches of mine ran side by side for half a minute, then I stopped one; over the hour and the token aim; one line I typed ended in a `git status`, but it was cut off before git ran. `mouthslant`, `windows`, `onewrong` and the rest take their rules and map from the installed level, unchanged.
