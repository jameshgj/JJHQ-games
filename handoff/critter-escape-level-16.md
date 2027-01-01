# Critter Escape: Level 16, "Over the Ice" (`over-the-ice`)
READY (ten home; nobody can be lost anywhere in it; the idea cannot be skipped; every single wrong tap tried still has a way to eight or more; an Opus helper that built nothing of it checked it with its own scripts: a to f all PASS)

The tray is the table's, unchanged: Guard 1, Build 2 (spare 1), Tunnel 2 (spare 1). Eight of ten pass. There is no water and no deadly drop.

## Done
Everything is in `burrow/game/levels/over-the-ice/` (the level) and `burrow/levels11-tools/16/` (generator, scripts, tables, both briefs, the check).

**The idea as built, in words for a player who has won:** The blue wall beside the door is ice from top to bottom, so nobody gets through there. The other wall is snow standing on ice: a stair begun far back in the room lifts you over the ice, and from it a tunnel goes through. Beyond the wall everybody walks on towards the pit, so the one Guard belongs on the ridge: it turns the band back into the shaft under the ledge, and the shaft leads to the door.

**The shape** (`gen16.py` writes the blueprint; `cells.mjs` checks every number that matters in `mask.bin`): three caves side by side, the way home below.
- The room in the middle, 128 wide, closed. Right wall all ice, with the red door just behind and below it. Left wall snow on an ice step 23 high that sticks out 10 into the room.
- Beyond the left wall the ice comes out as a ledge. Walkers step off it, drop 30 on to a ridge and walk left into a pit. Right under the ledge a shaft leads down to the door: only who walks RIGHT on the ridge falls into it. That is what the Guard is for.
- The pit hurts nobody. Its way out is the idea a second time, a little smaller (an ice step 11 high): a Build, then a Tunnel from that stair. That is what the spare Build and the spare Tunnel are for.
- An ice curtain hangs over the ridge: it stops a stray stair from the ledge, which would otherwise carry the whole band over the Guard into the pit.

**The solution** (`demo.js`; ten home in 50.4 s by `sim.mjs`): Build to the first one coming back from the ice wall (x 352); once the stair stands, a Tunnel to anyone low on it (it walks up and starts at the wall); Guard to the first one on the ridge; the guard sent walking last. Each of these taps may come 3 s late and ten still get home.

**Why it is not easier.** My first shape was passed by random tapping in 34% of games: in the pit one Tunnel was enough. With the ice step in the pit it is 1.1% (the same player passes Level 7 in 1.8%, Level 9 in 0.5%, Level 10 in 0%, Level 8 in 7.8% of games).

## Not done
- The path-traced picture (job X16): `start.jpg` is a copy of the flat picture.

## Checked (what, how, by whom, the numbers)
On the final ground (`mask.bin` sha256 71bf756d...); a dagger (†) marks what was run just before three blemishes were cleaned (see under the table) and not again. B = the builder (Sonnet), C = the independent checker (Opus), W = this chat.
| what | result |
|---|---|
| `sweep.mjs --all --spare` (W) | Build: 15 all home, 8 refused, 31 stuck. Tunnel: 19 all home, 83 refused. Guard: 18 all home, 5 refused, 164 stuck. Lost: 0 |
| the 195 stuck tries | each has a way back proved by a play. Build (the wrong way, or begun too near the ice): the second Build from the far half of the room. Guard anywhere but on the ridge: let it go, go on, then Build and Tunnel out of the pit: 8 or more in all 164 (`sweeprows.txt`, `tworows.txt`) |
| first Build, every unit (B, C) | a left-walker at x 291 to 355 always works (65 units, 2.7 s of each lemming's walk, and they pass there again and again); 281 to 286 too; nearer not |
| Tunnel on the finished stair, every 4 units, 14 stairs (W) | 490 places, every one taken: 468 times ten home, 22 times eight (one stair, after which two walked ahead of the Guard side by side) |
| Guard (B, C) | on the first one on the ridge, x 67 to 153 (3.6 s): ten. On the second 8, the third 7, the fourth 6; each time all ten with the way out of the pit |
| no Guard at all (C) | Build, Tunnel, Build, Tunnel: ten in 72 s. A full second solution, 20 s longer |
| one extra wrong tap, any job, anyone, every quarter or half second (C) † | 2,667 taps: all still 8 or more (2,581 ten, 70 nine, 16 eight) |
| points a to e | no water and no deadly drop, so nobody can die: 0 deaths in about 9,400 games (C) † and in 3,000 random games on the final ground; longest fall 114, where more than 175 kills. Until the player opens the wall no tap is needed at all; from then the Guard has 3.6 s, and being late costs only the way round through the pit |
| `solve.mjs report --sims 20000` (W) | 20,000 games tried, 4,538 won, with 6 different job sets; the cheapest is the solution's own, Guard + Tunnel + Build; the others use the spares beside the Guard or in its place; none wins without a Build and a Tunnel. A player whose every tap comes up to 1 s late passes 100% of 200 games, all ten in 97% |
| can the idea be skipped? | no. By the cells: every way out of the room meets ice but for feet at y 377 or higher, which only a stair reaches (C). By search: one win of each of the solver's job sets and all 32 wins of 3,000 random games replayed: in every one a Tunnel was begun over the ice, after a stair (`skip.txt`); C's own 4,100 games †: none left the room any other way |
| fuzz, 1000 games each on seeds 13, 59, 17, 71 (W) | 0 failed games in all four. (In 2 of the 4,000 the game's "stuck" was withdrawn with no help given, as happens on Level 10; the fuzz does not count it as a failure.) |
| in the real page (W) | packed in a scratch folder with the ten finished levels: ten home at 1x and at 4x; 65 checks ok, 2 FAIL that come from the test and not the level (it expects exactly ten levels, and calls the eleventh "Level 11") |

After C's check W cleaned three blemishes of the ground (257 cells: a sliver in the pit's ice, a square corner under the room's floor, a nub on the pillar), none where anybody walks; then the sweep, the solver, the fuzz, B's mistake tests and C's window tests and 21 awkward taps were run again on the final ground: the same results.

**What a first-time player will try, and what happens** (each played by C before it had read anything but the bare picture): a Tunnel at the nearest wall: refused and kept, "Ice and stone cannot be dug.", at the other wall too. A stair up to the blue wall: it leads nowhere, one Build gone, one left. A stair begun too near the other wall: it runs into the ice below its top, one Build left. What the Guard is for shows last: my guess is that most will first see the whole band walk over the ridge into the pit. C itself won at the first try, but it measured the picture in units; its guess: two or three goes for an adult, several for a ten-year-old, and perhaps a word about the Guard.

## Not checked
- No phone, no real touches: how easy it is to hit one lemming in the crowd on the stair.
- The rows with a dagger, and B's grid of second Builds after 150 wrong first ones (all answered), were not run again after the three blemishes were cleaned.
- More than two wrong taps in one game. Two wrong taps: at least 28% of 358 tries still pass (C); most others end with the band in the pit or the room, and the game is begun again.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
To merge: `burrow/game/levels/over-the-ice/` and `burrow/levels11-tools/16/`. Look at `page_in_play.jpg` (four moments in the real page), `page_whole.jpg` and the level's `sketch.png`.
1. **The stuck card works against this level (the page, S1; not touched).** "No way on from here." with "Start again" comes at about 30 s if nobody has tapped yet, and again when the whole band is in the pit with the Guard, a Build and a Tunnel left: just when all ten can still be saved by the level's own idea. A child will believe it. Suggestion: while a job that somebody could take is left, say "They need your help." and keep today's words for when nothing is left. It touches every level with a closed room (Level 6 shows it too).
2. **A strip four units wide (the rules; not touched).** When a stair's last twig ends 8 below an ice top, walkers get up if it touches, and do not if 1 to 4 units are missing. Here: a first Build at x 287 to 290 (costs the spare), and in the pit the last Build at x 34 to 37 (ends the game: 4 of the 31 units where it is taken). No shape removes it. The cure, if you want one: a builder that stops at a wall whose top is within a step lays one more twig across, as R3 does for a Tunnel. C would let the level go out without it; so would I.
3. **Words (the rules):** a Tunnel tapped while the stair is still being built is refused and kept with "No wall ahead to tunnel."; the builder in the way is the reason.
4. **For Levels 18 to 20, numbers proven here:** an ice step H high and 10 deep before the snow wall; a stair begun D from the ice works for every D above 10n+2, where n is the smallest whole number with 3(n+1) at least H-2 (H 23: D above 62; 26: 72; 29: 82; 32: 92). The depth of 10 matters: a stair stops up to 5 short of a wall, and with 10 one more twig fits over the step. The room is at most 128 from the ice to the far wall, and its roof at least 92 above the floor (a second stair is often begun on a wrong first one). Where a Guard is to stand under a drop, the drop is at most 30: after more a lemming crouches where it lands, a Guard tapped then stands exactly where the others land, and about half of them walk on past it.
5. **For the picture (X16):** the level hangs on one contrast: snow above, ice below, on the left wall of the room. No `--water`, no `--deep`. Exact in the ground: both ice steps, the ledge, the ridge's two ends, the ice wall's face, the curtain's tip (`BRIEF-builder.md` says which and why).
6. In the pit, a last Build given to one walking LEFT leads nowhere (up against the picture's side), and the game is begun again: a third mistake after a late or wasted Guard. Left as it is.
7. How this chat worked: the add_repo tool does not exist in a scheduled run (the repository was attached already). No pull request was opened: you fetch the branch, and a pull request would notify James. Budget: the two helpers used 365,000 tokens (158,000 the builder, 207,000 the checker), past the brief's 300,000 before this chat's own; I let the check finish rather than cut it.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
