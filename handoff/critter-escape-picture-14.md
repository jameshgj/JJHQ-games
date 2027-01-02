# Critter Escape: the path-traced picture of Level 14 (`the-scout`)
NOT READY: the picture is made, measured and played; its independent check is running (1 Jan, 18:05 Pacific).

## For the lead, first
- **The shaft is a pit open to the sky, and the tool as it is on `studio` hangs a bank of sunlit snow in its mouth** (lightness 86 of 100, the cut snow is 89): the case your brief names. So I joined Level 10's `--pit` into a copy
  of today's tool by hand: `handoff/critter-escape-picture-14-render.diff` applies to `studio`'s tool as it is and can be your one tool.
- **One number is new: `--pit-gloom 1`.** Level 10's option also takes the gloom of a big cavern off the pit's back wall. Right there, where the pit stands alone. Here a cave opens off the shaft: its wall keeps the gloom, and the two met in
  a straight upright edge (lightness 65 beside 73), while the shaft got LIGHTER towards its foot (62 to 72). With 1 the wall keeps its gloom, and shaft and cave are one space (55 to 59, Level 7's cave 56). Without it (0) the option is Level 10's, unchanged.
- **No `--deep`**, as the note of Level 14's ground asks. I looked at it: the drop then says "deadly" at once, but the slope, the crack and the cave's edge lie in black, and that is where the scout lands and works. A weaker dose, tried by mixing the
  two previews, turns the shaft into a grey plate with a curtain's edge beside the cave. A fresh viewer's points, at phone size: fall dangerous 90 with `--deep` and 45 without; landing visible 30 with and 85 without.
- **Look at** `burrow/playtests/2027-01-levels-11-20/the-scout-compare.jpg`: the tool as it is, Level 10's option as it is, taken, the dark drop, the sketch.

## For the chats that render the levels still to come
- **A level with a pit open to the sky** (the surface broken over a shaft): take the patch of this note, `--pit`, and `--pit-gloom 1` if a cave opens off the pit.
- **Is there bedrock beside the play area?** (Stone that reaches the bottom of the level.) Its joints come out as rows of dots at the tool's usual mesh. `--mesh 0.5` makes clean cracks of them. Price: 25% more time and up to 5.6 GB of the machine's 8.
  Run nothing else beside it, and give `--no-check`: the tool's last pass, which measures the fit, does not fit into memory for a whole level at this mesh (killed twice, after the picture, the door and `level.json` were written). Measure a window after it:
  the same command with `--view 0,<top>,480,<height> --check-only --out <another name>`, the window holding every edge of the map (3 minutes).
- **Will a row be lost?** `python3 handoff/critter-escape-picture-14-kit/rows.py <level>` says before you render whether the picture will be 2328 rows instead of 2329 (Level 17 met it), and which `--camy`, a few hundredths of a unit away, gives them all.
  It says 2328 for `over-the-ice` (use `--camy 254.45`).
- `--fine` is not needed where no scratch of sun shows: here it only took the sun off the last ten units of the cave's floor, at the crack, which is the edge the steps have to reach.

## Done
In `burrow/game/levels/the-scout/` on this branch (the ground and every other file there are untouched):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 82: the highest that fits (83 is 408,226 bytes) | 391,682 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 8,738 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added by the tool; nothing else differs, no number set by hand | 1,364 bytes |

- Made with the patched tool and `--width 1075 --tiles --shade 32 --lining 2 --pit --pit-gloom 1 --camy 300.35 --mesh 0.5`.
- Render time on two cores: 1,709 s the picture, 88 s and 88 s the door, about 2,100 s in all (35 minutes). (The same with the usual mesh: 1,686 s in all.)
- **Misalignment** (the tool's own measure, map edge to picture edge): **1.80 level units at worst** (limit 3), at the run's left end, x 34, y 400; the other way 2.00, at x 284, y 599. Median 0.5, 99 of 100 within 1.5, 0.24% of pixels disagree.
  That leaves out the tip of the crack, a sliver of 7 map cells at x 283 to 284, y 597 to 601, one cell wide at its end: with it the worst is 3.04, at x 283, y 602. No picture can show it, as with the specks of Levels 8 and 9; nobody stands in it but the scout's toe.
- `node tests/sim.mjs the-scout`: ten home, 74.772 s, as before. `check_packed` on the page for twenty levels (`studio` at cee4b26) packed with the ten levels, Level 11 and this one: **72 ok, 0 FAIL**; The Scout: home 10 of 10 at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 72% of its size and takes 10% of it at most, 1.8 units off one side, over 1 unit for 0.03 s (Level 7: 75%, 12%, 2.3, 0.05 s; Level 9: 78%, 17%, 3.4, 0.07 s).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `the-scout.jpg` (the sheet you asked for, with Levels 7 and 10 beside it), `the-scout-compare.jpg`, `the-scout-in-the-page.jpg` (nine page shots, and the nine coats at three heights of the shaft and on the slope).

## What did not read right, and what I did about it
1. **The false bank of snow in the shaft's mouth.** See above.
2. **The edge between shaft and cave.** See above.
3. **Joints like stitches in the rock**, which fills a third of this picture and borders the shaft. `--mesh 0.5`. (Level 10's strip of bedrock has them too; nobody walks beside it.)
4. **A lost row of sky.** The tool's own camera height (300.50) gives 2328 rows here; 300.35 gives all 2329.

What is still not quite right, most serious first:
- **The fall looks less deadly than it is** (45 of 100, above). The level's first words say it: "It is a long way down, and there is only one glider."
- **The shaft's top does not read as open at once:** a straight line, with the snowfield running on behind it, "like a lid" (open 55 of 100). The same as on Level 10: it comes from where the camera stands on every level. Nothing in play depends on it.
- The crack is a narrow dark slot, easy to miss at phone size until the scout stands at it.
- The seed of a glider is faint against the shaft's wall, as against every pale cave.
- A very faint upright line in the wall at x 286, y 500 to 570 (a step of 1 to 2 in lightness).

## Checked (what, how, by whom, the numbers)
- By a fresh Opus viewer, told only what kind of game it is: three small previews (the dark drop, this one, Level 10's option as it is), cold. It put this one first (90% sure against the third, 60% against the first). For the shaft: open air 50, water 30, solid 20; the
  third: solid 45. Landing visible 85.
- By the Sonnet helper that measured: everything under "Done" but the fit of the final picture, which I ran; its own ruler on the finished JPEG (406 readings, median 0.6): those over 3 are the back edges of the door's ledge and the cave's floor, which are seen going back, and the
  crack's shadow.
- Lightness (of 100) here, then on Levels 7, 9 and 10: snow 89, 90 to 91; ice 66, 66 to 76; cave 68, 56 to 64; sky 65, 66 to 69.
- By me: every preview and the picture at phone size and in full-size crops; the patch applied to `studio`'s tool gives mine byte for byte.

## Not checked
- A real phone, sound, WebKit. The final picture rendered a second time. Level 10's option as it is, in full size on this level (only the preview).

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** the three files in `burrow/game/levels/the-scout/`, the three sheets, and from `handoff/` this note, the patch and the kit (one script).
2. **Look at** `the-scout-compare.jpg`, then `the-scout-in-the-page.jpg`.
3. If you would rather have the dark drop or Level 10's option unchanged: one render, about 35 minutes: the command below with `--deep` added, or without `--pit-gloom 1`.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 230 s. The render tool on this branch is untouched too: its change is the patch.

## To make it again
On a machine set up from `studio` (about 40 minutes), in the clone: `git apply handoff/critter-escape-picture-14-render.diff`; copy `burrow/game/tools/render_level.py` into `/home/claude/work/critter/tools/`; there run
`python3 tools/render_level.py the-scout --width 1075 --tiles --no-check --shade 32 --lining 2 --pit --pit-gloom 1 --camy 300.35 --mesh 0.5 --out <a new png>`, and save the PNG with Pillow as `start.jpg` with `quality=82, progressive=True, optimize=True`. `--tiles` writes
`door.webp` and `level.json` afresh. The full-size PNG (4.3 MB) is not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
- "Invent no cure of your own": `--pit-gloom` takes nothing away from Level 10's cure and adds no new one; it says how far one of its three parts goes.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- No full render of Level 10's option as it is: it needs 35 minutes and 5 GB beside the checker's browser, and the preview shows the edge plainly.
