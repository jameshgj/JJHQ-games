# Critter Escape: the path-traced picture of Level 14 (`the-scout`)
READY: the picture fits the ground, the packed page plays the level on it with all ten home, and an Opus helper that made none of it passed it and the tool's patch in two rounds (1 Jan, 19:55 Pacific). A second complete picture lies beside it.

## For the lead, first: two pictures, yours to choose
- **In the level folder: the drop dark, its foot lit.** The deadly shaft goes black as on Levels 7 to 10 (lightness down its middle 55, 55, 48, 43, 26, 15, 5 of 100; Level 10's 62 to 4), but the snow on the slope at its foot keeps its sun (89), and so do the cave's edge and the
  crack between them: that is where the scout lands and works. The note of this level's ground warned that `--deep` would bury exactly these. In the page the critters, the twig steps and the glider's pale seed stand out better than on a pale wall. The checker, asked as the player's advocate, would take this one too.
- **Beside it: the drop left pale**, in `burrow/playtests/2027-01-levels-11-20/the-scout-pale-drop/` (copy its three files over; no render needed). Same camera and ground; outside the shaft the two are the same picture. The ground note's "none". Its weak point, named by two viewers on their own: the fall looks only
  half as dangerous as it is (45 and 50 of 100; the dark one 82), and a player who has learned from Levels 7 to 10 that deadly drops are black may take it for safe.
- **Look at** `burrow/playtests/2027-01-levels-11-20/the-scout-compare.jpg`: both, the sketch, and the three ways that were not taken.
- **The tool.** `handoff/critter-escape-picture-14-render.diff` goes on `studio`'s tool as it is since 16:58 (`git apply`; if the tool has moved again, `git apply --3way`). It can be your one tool: every older option draws as before. It holds
  1. Level 10's `--pit`, which was still missing: this shaft is open to the sky, and the tool as it is hangs a bank of sunlit snow in its mouth (lightness 86; the cut snow is 89), the case your brief names;
  2. `--pit-gloom G`: how much of a big cavern's gloom a pit's back wall keeps. Level 10's option takes it all away (0, as before). Here a cave opens off the pit and has that gloom: the two walls met in a straight upright edge (65 beside 73). With 1 they pass into each other;
  3. `--deep-floor`, one condition on your own `--deep`: the floor at the foot of the drop is not darkened and keeps its sun.

## For the chats that render the levels still to come
- **A pit open to the sky** (the surface broken over a shaft): take the patch of this note and `--pit`; add `--pit-gloom 1` if a cave opens off the pit.
- **A deadly drop with work to do at its foot** (a glider lands there): `--deep --deep-floor`. A weaker dose of plain `--deep`, tried by mixing two previews, only turns the shaft into a grey plate.
- **Bedrock beside the play area?** (Stone that reaches the bottom of the level.) Its joints come out as rows of dots at the tool's usual mesh. `--mesh 0.5` makes clean cracks of them. Price: up to a quarter more time and 5.6 GB of the machine's 8: run nothing heavy beside it. Give `--no-check`: the
  tool's last pass, which measures the fit, does not fit into memory for a whole level at this mesh (killed twice, after the picture, the door and `level.json` were written). Measure a window afterwards: the same command without `--tiles --no-check`, with
  `--view 0,<top>,480,<height> --check-only --out <another name>`, the window holding every edge of the map (4 minutes).
- **Will a row be lost?** (Level 17 met it: 2328 rows instead of 2329.) This level is such a one: at the tool's own camera height (300.50) the topmost row of sky would be missing, at `--camy 300.35` all are there. The Level 16 chat's `rows.py` (in its kit) says it before you render; a script of my own,
  which I left out again for theirs, agreed with all seven pictures it could be compared with.
- **`--fine`** is not needed where no scratch of sun shows: here it only took the sun off the last ten units of the cave's floor, the edge the steps have to reach.

## Done
In `burrow/game/levels/the-scout/` on this branch (the ground and every other file there are untouched):

| File | What | Size (the pale picture's) |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 82: the highest that fits (83 is 407,312 bytes) | 390,915 bytes (391,682) |
| `door.webp` | 430 by 214: the door ajar and open | 8,738 bytes (8,738) |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added by the tool; nothing else differs, no number set by hand | 1,364 bytes (the same file) |

- Render time on two cores: 1,413 s the picture, 102 s and 79 s the door, **1,802 s in all** (30 minutes). The pale one: 1,709 s, 88 s and 88 s.
- **Misalignment** (the tool's own measure; the same for both): **1.80 level units at worst** (limit 3), map edge to picture edge, at the run's left end, x 34, y 400; the other way 2.00, at x 284, y 599. Median 0.5, 99 of 100 within 1.5.
  That leaves out the tip of the crack, a sliver of 7 map cells (x 283 to 284, y 597 to 601), one cell wide at its end: with it the worst is 3.04, at x 283, y 602. No picture can show it, as with the specks of Levels 8 and 9.
- `node tests/sim.mjs the-scout`: ten home, 74.772 s, as before. `check_packed` on the page for twenty levels packed with the ten levels, Level 11 and this one: **72 ok, 0 FAIL**, each picture; The Scout: home 10 of 10 at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 72% of its size and takes 10% of it at most, 1.8 units off one side, over 1 unit for 0.03 s (Level 7: 75%, 12%, 2.3, 0.05 s; Level 9: 78%, 17%, 3.4, 0.07 s).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `the-scout.jpg` (the sheet you asked for, with Levels 7 and 10 beside it), `the-scout-compare.jpg`, `the-scout-in-the-page.jpg` (nine page shots, and the nine coats at three heights of the shaft and on the slope).

## What is still not quite right, most serious first
- **The dark ends in a soft upright edge in open space**, between shaft and cave (x 273 to 290; lightness 62 to 33 within 12 units), "like a curtain", both viewers said on their own. No other level has this: on Levels 7, 9 and 10 the dark lies between walls. The checker: "ugly, but it misleads nobody".
  A wider fade (the tool's `smooth(8.0, 14.0, _far)` taken to 40, 60 and 90 units, mixed by hand from previews, not rendered) smears grey over the safe cave, and the edge stays.
- **The shaft's top does not read as open at once:** a straight line, with the snowfield running on behind it, "like a lid" (open 55 of 100). The same as on Level 10: it comes from where the camera stands on every level. Nothing in play depends on it.
- On the low run the critters' heads stand before the ice roof: the map's run is only 20 high. The ground's, not the picture's.
- The pale picture only: a faint upright line in the wall at x 286, y 470 to 570 (a step of 2 to 3 in lightness), which the checker saw at phone size; and the shaft is a little darker (52 to 60) than the cave (63 to 69), lighter again just above the slope (68).

## Checked (what, how, by whom, the numbers)
- **By a fresh Opus viewer**, told only what kind of game it is, cold, on three small previews at phone size: the plain dark drop (foot black), the pale one, Level 10's option as it is. Fall dangerous 90, 45, 35; landing visible 30, 85, 85; the gap seen 60, 50, 50. It put the pale one first, and wrote: "What is missing is one's
  darkness with two's snow strip still showing at the bottom." That became the picture in the level folder.
- **By an independent Opus checker**, from its own clone with its own scripts. Round 1, the pale picture: files pass; fit pass (the colour step nearest the map's line never over 2.4 units off, 2,342 points); play pass (77 ok, 0 FAIL on its own pack of 13 levels; won by its own touches, ten home, 72.98 s, no errors); in the page pass (feet on
  the drawn floors, critters plain everywhere, nothing cut straight at the door, no seam when it opens); "same snow, ice, caves, slab and light". It said NOT READY for one reason outside the picture: the patch had been cut from this morning's tool.
  Round 2, the dark picture, before it read a word about it: danger 82 at phone size and 85 at full size (the pale one 50), landing seen 70 and 85, the gap 55 and 88; the shaft open air 78 and 85, water 12 and 5. Then files, fit (nothing a critter meets over 3 units; worst 2.8, the cave's floor by the crack, x 276, y 562),
  play (its own touches: ten home, 72.98 s, no errors), page (critters plain on the slope, in the crack, on the steps, falling, and all ten stood in the darkest part) and the patch on today's `studio`: all pass. It found two lines of this note wrong; they are mended.
- **By me and the measuring helper's scripts:** everything under "Done"; the page shots, each looked at; the lightness quoted here.
- **The tool:** the patch gives my tool byte for byte on `studio` at 250cc2c (18:38); with the new options off it draws what `studio`'s draws (0 of 60,000 pixels differ, one window with `--shade --lining --deep`); the pale picture's window comes out the same from it as from the tool that made it (0 of 78,000).

## Not checked
- A real phone, sound, WebKit, other screen sizes than 390 by 844. Either picture rendered a second time. `--deep-floor` on any other level.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** the three files in `burrow/game/levels/the-scout/`, the three sheets, `the-scout-pale-drop/` if you want it on `studio`, and from `handoff/` this note and the patch.
2. **Look at** `the-scout-compare.jpg`, then `the-scout-in-the-page.jpg`.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 230 s. The render tool on this branch is untouched too: its change is the patch.

## To make it again
On a machine set up from `studio` (about 35 minutes), in the clone: `git apply handoff/critter-escape-picture-14-render.diff`; copy `burrow/game/tools/render_level.py` into `/home/claude/work/critter/tools/`; there run
`python3 tools/render_level.py the-scout --width 1075 --tiles --no-check --shade 32 --lining 2 --pit --pit-gloom 1 --deep --deep-floor --camy 300.35 --mesh 0.5 --out <a new png>` (the pale one: without `--deep --deep-floor`), and save the PNG with Pillow as `start.jpg` with
`quality=82, progressive=True, optimize=True`. `--tiles` writes `door.webp` and `level.json` afresh. The full-size PNGs (4.3 MB each) are not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "Invent no cure of your own": both new switches set the reach of a cure that exists (Level 10's `--pit`, your `--deep`), and both are off unless asked for.
- The dark picture in the level folder, although the ground note says "only a little of it, or none": its reason was that the foot would be buried, and the foot is not. Your brief says `--deep` where there is a deadly drop.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- Budget: the job went well past the 300,000 tokens (helpers alone over 380,000: a viewer 67,000, the measuring helper 151,000, the checker's first round 162,000, and its second). The second picture cost mostly machine time.
