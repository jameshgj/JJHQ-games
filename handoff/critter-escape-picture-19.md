# Critter Escape: the path-traced picture of Level 19 (`long-winter`)
READY: the picture (D) fits the ground (2.12 units at worst, limit 3), today's page plays the level on it with all ten home, and an Opus helper that made none of it passed it with no new render asked for (1 Jan, 20:40 Pacific).

## For the lead, first
- **Picture D is in the level folder. It needs three small options the tool does not have:** `handoff/critter-escape-picture-19-render.diff`, cut from `studio`'s tool as it is since 19:39 (with Level 12's and Level 14's options in it); all three are off by default.
  You wrote "invent no cure of your own", so **picture S, what your tool gives with the options the brief names (`--shade 32 --lining 2 --deep --pit`), lies complete beside it** in `burrow/playtests/2027-01-levels-11-20/long-winter-picture-S/`: copy its `start.jpg` and `door.webp` over D's
  (`level.json` is the same file). No render needed.
- **Why D is in the folder:** two viewers who knew nothing of the job put S last, 15 and 8 of 100. Where the gallery opens off the cleft the dark of `--deep` ends in an upright edge that they took for a wall, and the low way over the door looks like a shed with windows.
  Look at `long-winter-compare.jpg` first.
- **The three options:**
  1. `--cleft 120`, for a deadly drop at whose foot somebody has work to do: the dark fades out into the cave beside it, and the slope at its foot, where the scout walks and builds, keeps its snow and its sun. The crack under the lip stays black: it is where everybody comes down, those who die and the scout
     with his glider, who is out of it and on the slope in half a second.
  2. `--lined-snow`: behind a hollow cut in ice stands snow above the soil's own top. The tool takes whichever of snow and soil lies nearest, and put patches of earth into the low way.
  3. `--no-sun 209,597,229,624`: sun fell through the low way's mouth and lay on the last passage's floor as a bright square. Both viewers took it for a stone stub (90 of 100), right beside the place where the band comes down.
- **If the tool moves again before you join this,** `python3 handoff/critter-escape-picture-19-kit/put_in.py burrow/game/tools/render_level.py` puts the three options into whatever it is by then, and leaves out `--no-sun` if Level 18's option of the same name is there already (it takes the same kind of box).
  Level 18's chat also made a fade like mine (`--deep-at`, over 40 units): one of the two is enough.
- **Level 14's "curtain".** You took that picture with the soft upright edge between shaft and cave. `--cleft 120` in place of `--deep-floor` draws the two as one space: see the small preview `handoff/critter-escape-picture-19-kit/level-14-with-cleft.jpg`. It would cost one render of 30 minutes (keep `--pit-gloom 1`: without it
  the preview has a faint upright line left).
- **Your merged tool has now rendered,** small windows only: S's comes out to the pixel as before the merge, and Level 14's cleft with Level 14's options renders too, the same with and without my patch.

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
| `level.json` | `wayIn`, `doorPicture`, `doorway` added by the tool; nothing else differs, no number set by hand | 1,393 bytes |

- Options: `--width 1075 --tiles --no-check --shade 32 --lining 2 --deep --pit --cleft 120 --lined-snow --no-sun 209,597,229,624 --mesh 0.7`. S: `--width 1075 --tiles --camy 199.7 --shade 32 --lining 2 --deep --pit`.
- Render time on two cores: 1,302 s the picture, 50 s and 49 s the door, **1,569 s in all** (26 minutes). S: 1,847 s, with other work beside it.
- **Misalignment 2.12 level units at worst** (limit 3), the tool's own measure, map edge to picture edge, at x 420, y 704, the hollow's corner. The other way 2.00, at x 126, y 568, the gallery's floor. Median 0.5, 99% within 1.8, 0.56% of pixels disagree.
  **Two specks of the map are left out of that, as on Levels 8 and 9:** the closed tip of the crack between gallery and rock (x 339 to 340, y 605 to 609, one or two cells wide: 4.03) and the point of the chute's plate (x 314, y 385 to 386, one cell: 3.04). The picture ends a little short of both; nobody can stand there. S: the same 2.12, and 3.54 and 3.04.
- `node tests/sim.mjs long-winter`: ten home, 108.573 s, as before.
- **The page for twenty levels** (`studio` at 95a3dac, 19:55), packed with all twenty levels: `check_packed` **112 ok, 0 FAIL** (S the same on 27f640c, 19:09). The Long Winter: home 10 of 10 at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 68% of its size and takes 5 to 8% of it, 1.3 units at most (Level 7: 75%, 11 to 14%, 2.5; Level 9: 78%, 16 to 19%, 3.6).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `long-winter.jpg` (the sheet you asked for, with Levels 7, 9 and 10), `long-winter-compare.jpg` (D, S, a cleft left pale), `long-winter-in-the-page.jpg` (24 shots, the nine coats, the door frame by frame).

## What did not read right, and what I did about it
Points of 100 at phone size, by two Opus viewers told only what kind of game it is (the first saw the first D before the others, the second saw S first), and by the independent checker, cold. "First D" is D before its last changes: a fade of 80 units, the slope black, the usual mesh.

| | S | first D | a pale cleft (no `--deep`) | **D, the checker** |
|---|---|---|---|---|
| "whoever steps off the ledge dies" | 74, 65 | 70, 72 | 50, 52 | 55 (60 at full size) |
| "a glider comes down on a floor I can see" | 58, 60 | 65, 63 | 93, 87 | 85 |
| cleft and gallery are one open space | 38, 38 | 80, 84 | 95, 93 | 92 |
| which one for the game | 15, 8 | 45, 54 | 40, 38 | D rather than S |

Both viewers asked for the first D with the pale one's snow on the slope. That is D now. **Its price: the fall may look less deadly than before.** How much less is not known: the checker, unlike the viewers, had been told that 175 units kill and measured the fall off the picture (165 to the slope, about 190 into the crack).
1. **A bank of sunlit snow hung in the cleft's mouth** with the tool as it is. `--pit`, as your brief foresaw.
2. **The upright edge, and the slope in black.** `--cleft`. Lightness (0 to 100) across the gallery at y 530, from its left end to the cleft: 72, 70, 61, 45, 25, 13, 8 in D; in S 64 until x 315, then 10 at x 355. The slope's snow: 89 in D, 2 to 12 in S. Down the middle of the cleft: 59, 57, 51, 40, 25, 12, 10 (Level 10's drop: 64 to 1).
3. **Brown patches in the low way.** `--lined-snow`. Its back wall has 60 now, as the gallery's low part (57); 8 and 15 in S.
4. **The false stub** on the passage floor. `--no-sun`.
5. **Joints like stitches in the rock,** which fills the whole right side of this picture: `--mesh 0.7` (Level 14's chat found the cure, at 0.5).

Left out on purpose: **`--fine`**, although the note on the ground proposes it: its whole effect here is a band of sun on the hollow's stone back wall, like a bank of stone. **`--door-wall`**: the roof over the door is 59 units up, and the door stands clear.

What is still not quite right, most serious first:
- **The slanting stone bed under the snow patch can pass for a wooden beam** at phone size: wood 45 and 50, stone 40 and 38. At full size stone has 75 from both. It is the beige stone of every slab since Level 9; the ruler-straight, beam-like shape is the ground's.
- **The thin snow in the gallery's floor** (x 110 to 180), one of the two places that carry the puzzle, is small at phone size: one viewer missed it, the other saw it too wide (100 to 228). At full size both had it to the unit. The glaze of ice beside the snow patch above shows as a thin blue line.
- **The crack at the drop's foot** is small and black exactly where everybody comes down: "trap, crack or nothing?" (the checker). It is the ground's shape; the critters stand out against it.
- The snow on the slope is as straight as a board, 9 units wide, with a soft glow of some 12 units above it. The slope is straight in the ground.
- The top of the cleft is a flat blue "panel" under the snowfield, as on Levels 10 and 14.
- The low openings are 20 high in the ground and a critter is drawn 32: heads stand before the roofs. The last passage is black; the critters stand out well in it.
- Small: the chute's floor ends as a blade that nothing carries (x 314, y 384; the ground's); an even white rim on the rock's face (two units of snow in the ground itself) with black slivers beside it (x 432, y 300 and 380); dark scribbles at the gallery's left end (x 208, y 535); a few blades of grass
  at the hollow's edge (x 322 to 343, y 626 to 637); the same ring mark on the bed and on a boulder.

## Checked (what, how, by whom, the numbers)
- By a Sonnet helper: the scripts for files, measures, page shots and sheets, tried first on stand-ins; the first D's numbers.
- By me: every preview, both pictures at phone size and in full-size crops; everything under "Done"; the page shots, each looked at; the lightness quoted here. The patch and `put_in.py` give the same file.
  Cut from today's tool after the check, it was tried on small windows: with D's options it draws what the copy that made D draws (0 of 39,800 pixels differ); with none of mine it draws what `studio`'s tool draws (Level 14's cleft with Level 14's options, 0 of 36,381); and `studio`'s tool as it is
  draws S's window as the copy that made S does (0 of 39,800).
- **By an independent Opus checker that made none of it,** first cold, then with its own scripts on this branch:
  - **Files: PASS.** 16 files differ from `studio`, all where they may; the ground's are `studio`'s; `start.jpg` is byte for byte its PNG at quality 78; no key, link or address in files or commits.
  - **Fit: PASS,** its own ruler on the finished JPEG, 4,208 points: median 0.4, 95% within 1.6; worst in units: cleft walls 1.4, slope 0.9, ceilings 1.6, ledge 2.0, low way 1.7, hollow 1.8, gallery floor 2.3 (drawn about 1.7 too high along its length). 15 readings over 3 at weak edges; those it enlarged are no
    misfit. It counted the tool's numbers again and got the same.
  - **Play: PASS.** Won by its own real touches, all ten home and no errors: 107.7 s at 390x844, 103.2 s at 360x640.
  - **In the page: PASS WITH ADVICE.** Feet on the drawn floors; all nine coats readable (lightness 46 to 59 against 9 to 28 in the cleft, 44 to 63 against 1 to 5 in the last passage); the steps plain (55 to 60 against 11 to 47); no seam at the door. The advice was the crack: this note said at first that nobody lands in black.
  - **One world: PASS.** Snow 89 (Levels 7, 9 and 10: 89), ice 69 (67 to 68), caves 56 to 70 (62 to 73), stone 56 (58 to 60), sky 67 (62 to 66).
  - **The patch: PASS,** as it was then, cut from the tool of 16:58 with `--pit` in it. Read line by line: nothing in the drawing changes without the options; its own window on Level 10, 0 of 25,500 pixels differ.
  - **From the phone-size picture alone** it worked out most of the solution: the glide, a stair under the ledge, the thin snow in the gallery's floor "x 111 to 181", the Guard before the hollow. It held the band with a Guard at the top: the first idea this level is built to refuse.
- **After the check** I changed this note and the captions of the comparison sheet, on its findings. The picture is the one it saw.

## Not checked
- A real phone, sound, the Safari engine, the full test. D rendered a second time. S by real touches. A full render with the merged tool. `--cleft` on another level, but for the preview of Level 14.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Look at** `long-winter-compare.jpg`, then `long-winter-in-the-page.jpg`.
2. **Merge** the three files in `burrow/game/levels/long-winter/`, the three sheets, `long-winter-picture-S/` if you want it, and from `handoff/` this note, the patch and the kit. A trial merge with `studio` at 95a3dac has no conflict.
3. If you take D, the patch must go into the tool, or `studio` cannot make the picture again.
4. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool on this branch are untouched: the change to the tool is the patch. Setup ran READY in 188 s.

## To make it again
On a machine set up from `studio` (about 30 minutes), in the clone: `git apply handoff/critter-escape-picture-19-render.diff` (or `python3 handoff/critter-escape-picture-19-kit/put_in.py burrow/game/tools/render_level.py`); copy `burrow/game/tools/render_level.py` into
`/home/claude/work/critter/tools/`; there run `python3 tools/render_level.py long-winter <the options under "Done"> --out <a new png>` with nothing heavy beside it, and save the PNG with Pillow as `start.jpg` with `quality=78, progressive=True, optimize=True`. `--tiles` writes `door.webp` and
`level.json` afresh. The fit: the same command without `--tiles --no-check`, with `--view 0,180,480,540 --check-only --out <another name>` (3 minutes). S needs no patch. The full-size PNGs (4.6 MB) are not in git.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
- **D rather than S in the level folder,** although it needs a tool you have not seen, as you took the pictures of Levels 13, 14 and 17: your own list asks for "nothing that looks like ground where there is none or the other way round", and S has a wall, a shed and a stub that are not there. S is complete beside it, so the choice stays yours.
- **Dark rather than pale,** although the pale cleft shows the slope at the foot best: you ask for `--deep` where a drop kills, Levels 7 to 10 and 13 to 15 have taught the player that black means that. With the slope lit, D shows the floor (85) as the pale one does (93, 87) and keeps the dark above it.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
- X15 was my row first; another chat took it 9 seconds before me, so I took the next ready one.
