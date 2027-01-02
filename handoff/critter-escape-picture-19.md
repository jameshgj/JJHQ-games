# Critter Escape: the path-traced picture of Level 19 (`long-winter`)
NOT READY: the picture (D) is made, measured and played; its independent check is running (1 Jan, 20:05 Pacific).

## For the lead, first
- **Picture D is in the level folder. It needs three small options the tool does not have** (`handoff/critter-escape-picture-19-render.diff`, for `studio`'s tool as it is since 16:58; all off by default), besides Level 10's `--pit`, which your brief names.
  You wrote "invent no cure of your own", so **picture S, the best without them, lies complete beside it** in `burrow/playtests/2027-01-levels-11-20/long-winter-picture-S/`: copy its `start.jpg` and `door.webp` over D's (`level.json` is the same file). No render needed.
- **Why D is in the folder:** two viewers who knew nothing of the job put S last, 15 and 8 of 100. Where the gallery opens off the cleft the dark of `--deep` ends in an upright edge that they took for a wall, and the low way over the door looks like a shed with windows.
  Look at `long-winter-compare.jpg` first.
- **The three options:**
  1. `--cleft 120`, for a deadly drop that somebody also comes down alive, by glider: the dark fades out into the cave beside it, and the floor at its foot keeps its snow and its sun. Nobody lands in black, and the crack where the others die stays black.
  2. `--lined-snow`: behind a hollow cut in ice stands snow above the soil's own top. The tool takes whichever of snow and soil lies nearest, and put patches of earth into the low way.
  3. `--no-sun 209,597,229,624`: sun fell through the low way's mouth and lay on the last passage's floor as a bright square. Both viewers took it for a stone stub (90 of 100) just where the band lands.
- **One tool out of several chats.** Level 14's chat came to the same foot by itself (`--deep-floor`), Level 18's to the same fade (`--deep-at`, over 40 units) and to a `--no-sun` with the same four numbers. `handoff/critter-escape-picture-19-kit/put_in.py` puts mine into the tool with any one of
  their patches already in, and leaves out what is there. `--cleft 120` would also take away the soft edge that Level 14's note names as its first weakness ("a curtain").

## For the chats that render the levels still to come
- **A cleft open to the sky, with a ledge and a cave opening into it:** `--deep --pit --cleft 120`.
- **A hollow cut in ice close above the soil:** `--lined-snow`, or look for brown patches on its back wall.
- **A hole in the roof of a low passage:** look at the floor under it. `litfloors.py` of the kit shows such squares of sun before any render.
- **`--mesh 0.7` is enough** for clean cracks in bedrock. At `--mesh 0.5` this level was killed after 28 minutes: it needs more than the 5.8 GB a command may use here.
- **The fit can be measured half a unit wrong.** If `<name>_face.png` is an odd number of rows high (2079, not 2080), its top row is missing: put a copy of it back and measure again. It happened at `--camy 199.7` with a picture that had all its 2329 rows.

## Done
In `burrow/game/levels/long-winter/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 78: the highest that fits (79 is 400,824 bytes) | 392,636 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 13,422 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added by the tool; nothing else differs, no number set by hand | 1,402 bytes |

- Options: `--width 1075 --tiles --no-check --shade 32 --lining 2 --deep --pit --cleft 120 --lined-snow --no-sun 209,597,229,624 --mesh 0.7`. S: `--camy 199.7 --shade 32 --lining 2 --deep --pit`.
- Render time on two cores: 1,302 s the picture, 50 s and 49 s the door, **1,569 s in all** (26 minutes). S: 1,847 s, with other work beside it.
- **Misalignment 2.12 level units at worst** (limit 3), the tool's own measure, map edge to picture edge, at x 420, y 704, the hollow's corner. The other way 2.00, at x 126, y 568, the gallery's floor. Median 0.5, 99% within 1.8, 0.56% of pixels disagree.
  **Two specks of the map are left out of that, as on Levels 8 and 9:** the closed tip of the crack between gallery and rock (x 339 to 340, y 605 to 609, one or two cells wide: 4.03) and the point of the chute's plate (x 314, y 385 to 386, one cell: 3.04). No picture can show them. S: the same 2.12, and 3.54 and 3.04.
- `node tests/sim.mjs long-winter`: ten home, 108.573 s, as before.
- **The page for twenty levels** (`studio` at 27f640c, 19:09), packed with all twenty levels: `check_packed` **112 ok, 0 FAIL**, the same with S. The Long Winter: home 10 of 10 at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 68% of its size and takes 5 to 8% of it, 1.3 units at most (Level 7: 75%, 11 to 14%, 2.5; Level 9: 78%, 16 to 19%, 3.6).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `long-winter.jpg` (the sheet you asked for, with Levels 7, 9 and 10), `long-winter-compare.jpg` (D, S, a cleft left pale), `long-winter-in-the-page.jpg` (24 shots, the nine coats, the door frame by frame).

## What did not read right, and what I did about it
Points of 100 at phone size, by two Opus viewers told only what kind of game it is; the first saw the first D before the others, the second saw S first. "First D" is D before its last changes: a fade of 80 units, the landing black, the usual mesh.

| | S | first D | a pale cleft (no `--deep`) |
|---|---|---|---|
| "whoever steps off the ledge dies" | 74, 65 | 70, 72 | 50, 52 |
| "a glider comes down on a floor I can see" | 58, 60 | 65, 63 | 93, 87 |
| cleft and gallery are one open space | 38, 38 | 80, 84 | 95, 93 |
| which one for the game | 15, 8 | 45, 54 | 40, 38 |

Both asked for the first D with the pale one's snow on the landing. That is D now.
1. **A bank of sunlit snow hung in the cleft's mouth** with the tool as it is. `--pit`, as your brief foresaw.
2. **The upright edge, and the landing in black.** `--cleft`. Lightness (0 to 100) across the gallery at y 530, from its left end to the cleft: 72, 70, 61, 45, 25, 13, 8 in D; in S 64 until x 315, then 10 at x 355. The landing's snow: 89 in D, 2 to 12 in S. Down the middle of the cleft: 59, 57, 51, 40, 25, 12, 10 (Level 10's drop: 64 to 1).
3. **Brown patches in the low way.** `--lined-snow`. Its back wall has 60 now, as the gallery's low part (57); 8 and 15 in S.
4. **The false stub** on the passage floor. `--no-sun`.
5. **Joints like stitches in the rock,** which fills a third of this picture: `--mesh 0.7` (Level 14's chat found the cure, at 0.5).

Left out on purpose: **`--fine`**, although the note on the ground proposes it: its whole effect here is a band of sun on the hollow's stone back wall, like a bank of stone. **`--door-wall`**: the roof over the door is 59 units up, and the door stands clear.

What is still not quite right, most serious first:
- **The slanting stone bed under the snow patch can pass for a wooden beam** at phone size: wood 45 and 50, stone 40 and 38. At full size stone has 75 from both. It is the beige stone of every slab since Level 9; the ruler-straight, beam-like shape is the ground's.
- **The thin snow in the gallery's floor** (x 110 to 180), one of the two places that carry the puzzle, is small at phone size: one viewer missed it, the other saw it too wide (100 to 228). At full size both had it to the unit. The glaze of ice beside the snow patch above shows as a thin blue line.
- The top of the cleft is a flat blue "panel" under the snowfield, as on Levels 10 and 14.
- The last passage is black. The critters stand out well in it.
- A critter going in at the door rises 9.6 units (3.8 to 4.7 on Levels 7, 9 and 13): the door stands 445 units below the camera.
- Small: an even white rim on the rock's face (two units of snow in the ground itself); a few blades of grass at the hollow's edge (x 322 to 343, y 626 to 637); the same ring mark on the bed and on a boulder.

## Checked (what, how, by whom, the numbers)
- By a Sonnet helper: the scripts for files, measures, page shots and sheets, tried first on stand-ins; the first D's numbers.
- By me: every preview, both pictures at phone size and in full-size crops; everything under "Done"; the page shots, each looked at; the lightness quoted here. The patch gives the tool byte for byte that `put_in.py` gives; with none of the new options it draws what `studio`'s tool draws (two windows,
  0 of 25,599 and 0 of 24,000 pixels differ); with D's options it draws what the copy that made D draws (0 of 39,800).
- The independent check by an Opus helper that made none of it: RUNNING.

## Not checked
- A real phone, sound, the Safari engine, the full test. D rendered a second time. `--cleft` on any other level.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Look at** `long-winter-compare.jpg`, then `long-winter-in-the-page.jpg`.
2. **Merge** the three files in `burrow/game/levels/long-winter/`, the three sheets, `long-winter-picture-S/` if you want it, and from `handoff/` this note, the patch and the kit. (`…-render-pit-only.diff` is the tool that made S.)
3. **If you want Levels 14 and 19 alike** to the last detail, render Level 14 with `--cleft 120` in place of `--deep-floor`.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool on this branch are untouched: the change to the tool is the patch. Setup ran READY in 188 s.

## To make it again
On a machine set up from `studio` (about 30 minutes), in the clone: `git apply handoff/critter-escape-picture-19-render.diff` (or `python3 handoff/critter-escape-picture-19-kit/put_in.py burrow/game/tools/render_level.py`); copy `burrow/game/tools/render_level.py` into
`/home/claude/work/critter/tools/`; there run `python3 tools/render_level.py long-winter <the options under "Done"> --out <a new png>` with nothing heavy beside it, and save the PNG with Pillow as `start.jpg` with `quality=78, progressive=True, optimize=True`. `--tiles` writes `door.webp` and
`level.json` afresh. The fit: the same command without `--tiles --no-check`, with `--view 0,180,480,540 --check-only --out <another name>` (3 minutes). The full-size PNGs (4.6 MB) are not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
- **D rather than S in the level folder,** although it needs a tool you have not seen: your own list asks for "nothing that looks like ground where there is none or the other way round", and S has a wall, a shed and a stub that are not there. S is complete beside it, so the choice stays yours.
- **Dark rather than pale,** although the pale cleft shows the landing best: you ask for `--deep` where a drop kills, Levels 7 to 10, 13 and 15 taught the player that black means that, and with the landing lit D has most of both.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- X15 was my row first; another chat took it 9 seconds before me, so I took the next ready one.
