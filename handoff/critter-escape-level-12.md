# Critter Escape: Level 12, "Blue Ice" (`blue-ice`), queue job L12 (made by helpers in the lead's chat)
READY (lead, 1 Jan, 19:37 Pacific): ten home in 77.1 s; two rounds and two independent checks; tray Dig 2, Tunnel 4, Slant 2; nobody can be lost anywhere.

## What it is
A block of blue ice with three floors of rooms in it. The band walks in on top of the ice. Five openings of white snow lead
home in one chain: a lid in the top ice (Dig), a white wall (Tunnel), a lid in the floor (Slant or Dig), a white wall (Tunnel),
a lid (Dig). Three more white places lead nowhere:
- decoy A: a lid in the top ice, x 54 to 80, right beside the burrow, over a sealed room. It is the first white the band crosses.
- decoy B: a white wall, x 76 to 108, on the second floor, into a blind room. The band goes in and comes out again.
- decoy C: a lid, x 116 to 142, on the second floor, over a sealed room beside the door's room.
Three small pockets of snow are shut inside the ice: they look soft and cannot be reached.
Start words: "Blue ice will not be dug. Look where the snow leads. Eight must get home. Try for all ten."

## The idea, to tell a player after winning
White snow gives way and blue ice does not, but not every patch of snow leads somewhere: look where it goes before a job is given.

## How it came to this
- Round 1 (a Sonnet designer): the five openings only. Its independent check (Opus) called the ground fair and found one line of
  the brief not met: a player who taps about at random won 93% of games.
- Round 2 (a fresh Sonnet helper, one retry with notes): the three decoys; burrow 84 to 24, door 104 to 244. Tapper down to 2.8%.
- Second independent check (Opus, its own scripts): all eight targets pass, and NOT READY by one number: with three Tunnels a second
  tap at the first wall and then one Tunnel into decoy B stranded the level (185 of 200 such games), silently, because a Dig could
  still be given at C and so no card came.
- The lead: Tunnel 3 to 4 (the ground unchanged to the byte) and new start words (the old "Find the soft snow" pointed at decoy A).
  The whole proof was then run again with four Tunnels: the numbers below.

## Checked, on the final ground (mask.bin md5 5a1b3930...) with Dig 2, Tunnel 4, Slant 2
D = round 2's designer with three Tunnels, C = the second checker with three, L = the lead's run of the designer's scripts with four.
| what | number | who |
|---|---|---|
| the solution (`demo.js`) | ten home, nobody lost, 77.1 s | D, C, L |
| a player who knows nothing, one tap a second / every 4 s | 2.8% / 4.0% wins (0.6% at two a second, 7.7% every 2 s); C, 600 games: 4.3% / 5.7% | L, C |
| a player who knows the idea, aim 8 units off, taps again 3 times in 10 | 100% pass (worst case tried, aim 15 off: 99.8%) | L |
| one stray job, every job on every walker | 126,357 tried, 31,109 taken: strands the level 0 times outside a decoy, 4,201 times at A or C; B 7,315 taken, all can be finished | L, C |
| nobody lost | 0 in 4,000 random games on three trays; longest fall landed 130 (the limit is 175); nobody home before five openings | L |
| the sweep (`--all --spare`) | 126 stuck rows, replayed: A 20 and C 18 have no way back; B 32 and the 56 at no decoy all finish ten home | L |
| fuzz, 1,000 games each | seeds 13, 59, 17, 71: 0 failed (C: 314 and 8086, with three Tunnels: 0 failed) | L, C |
| the solver, 20,000 games | 9 job sets win, the cheapest with 5 jobs, none with fewer; a player 0.5 s late on every tap still wins | L |
| the two dead ends the second check found | 0 of 200 and 0 of 200 with four Tunnels (185 and 30 of 200 with three) | C |
| the mask | close any one of the five openings and the door is cut off; no decoy room leads anywhere | D, C |

## Known and accepted
- A Dig or Slant at decoy A or C ends the game: all ten walk into a sealed room, nobody dies, every job is then refused, and
  the card "No way on from here." comes about 27 s later (55 s at worst seen). The second check calls it a fair lesson, just,
  and only if the picture shows those rooms plainly sealed. "Step X" of the briefs asks exactly that of the picture.
- Two Dig or Slant wasted at real gaps (a second one on a gap already open) strand the level, as in round 1: careless, and plain.
- The solver's late player: every tap 1 s late passes 69% of games, 2 s late 5%. The tightest tap is the Slant (0.5 s safe).

## Not checked
- The page, a phone, real taps (the lead's page test of the new levels and the full test cover the page), a person playing, the
  path-traced picture (job X12).

## Where everything is
- The level: `burrow/game/levels/blue-ice/`. Its scripts, tables and both checkers' work: `burrow/levels11-tools/12/`
  (`round1/` with `check/`, `round2/` with `gen.py` and `build.sh`, `check2/`, `tray4/` = the proof with four Tunnels).
- The two check reports: `handoff/critter-escape-level-12-check.md` and `-check2.md`.
