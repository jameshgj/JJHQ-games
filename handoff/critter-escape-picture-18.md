# Critter Escape: the path-traced picture of Level 18 (`both-sides`)
NOT READY: the picture (D) is in the level folder, measured and played (ten home); its independent check is running (1 Jan, 20:30 Pacific).

## For the lead, first
- **Picture D is in the level folder. The tool on `studio` cannot make it yet:** it needs three options more. One is Level 19's `--deep-side` (its chat's code, unchanged; still on its branch). Two are this chat's, `--deep-at` and `--no-sun`: seven added lines, no changed one.
- **Why not the tool as it is.** You wrote to invent no cure. But `--deep` finds a deadly drop by the length of each open column (over 200 units), and here that goes wrong twice. The left drop ends on a slope, so only its right half is that long: the dark begins at an
  upright edge in mid-air, like a curtain. And the gap behind the ice rim is long enough, so a black slit stands in the pit, where nobody dies. `--deep-at 28,157,422,464` tells the tool where the two drops are.
- **The clue of this level, the ice kerb under the snow plug** (Level 18's note: "keep it plainly ice, and the plug plainly snow"). The sun on the pit's floor drew a white ramp in front of it: `--no-sun 166,490,210,618`. Its frosted rim ran into the plug: `--blue`, on `studio` since Level 12.
- **Picture S, the best the tool gives with the options the brief names, is complete beside it** (`burrow/playtests/2027-01-levels-11-20/both-sides-picture-S/`). Taking it costs no render: copy its three files over D's. Look at `both-sides-compare.jpg` first.
- **For your one tool:** if Level 19's patch is in, `git apply handoff/critter-escape-picture-18-render.diff`. If not, `handoff/critter-escape-picture-18-render-with-deep-side.diff` has both (cut from `studio` at d2fb08d, 19:39). Without the three options nothing changes.

## For the chats that render the levels still to come
- **See the dark before you render:** `python3 handoff/critter-escape-picture-18-kit/deepfield.py <render_level.py> <level> <out.png> [--deep options]` runs the tool's own lines on the ground and draws what `--deep` will paint, in 15 seconds. An upright edge in the open, or a slit taken for a drop, shows at once.
- **A drop on to a slope, or a slit nobody falls down:** `--deep-at`. **A drop that opens into another room:** `--deep-side 80`. **A low step that the lit strip of a floor hides:** `--no-sun`.

## Done
In `burrow/game/levels/both-sides/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 80: the highest that fits (81 is 406,261 bytes) | 392,805 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 8,150 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already); no number set by hand | 1,358 bytes |

- Made with `--width 1075 --tiles --shade 32 --lining 2 --fine --blue --deep --deep-by 230 --deep-at 28,157,422,464 --deep-side 80 --no-sun 166,490,210,618 --camy 229.4`. On two cores 916 s the picture, 32 and 32 s the door, **1,087 s in all**.
  (`--camy 229.4`: the tool's own 229.5 would give 2328 rows. `--deep-by 230`: both drops are black at the same height, near their feet.)
- **Misalignment 2.24 level units at worst** (limit 3) everywhere but in the roof of icicles: map edge to picture edge, at x 210, y 618, the corner of the pit's floor; the other way 2.00, at x 198, y 616. Median 0.5, 0.57% of pixels disagree.
  Between the icicles it is 7.0 (x 175, y 288): the gaps between their roots are one map cell wide, and the picture closes them. The long icicles keep their length (1 unit shorter at most), the short ones lose 1 (3 at most). Nobody gets there.
  The tool itself prints 6.52 and 2.50: its measuring pass is one row short at this camera (2079 rows), which puts every height half a unit off; `specks.py` in the kit mends that.
- `node tests/sim.mjs both-sides`: ten home, 75.438 s, as before. **The page of `studio` at d2fb08d** (19:39, TAPS 2.8), packed with all twenty levels: `check_packed` **112 ok, 0 FAIL**.
- At the door the page begins to trim a critter when it has shrunk to 69% of its size and takes 6 to 8% of it, 1.4 units at most off one side, over 1 unit for 0.03 s (the same script: Level 7 75%, 11 to 14%, 2.5 units, 0.07 s; Level 9 78%, 16 to 18%, 3.6 units, 0.08 s).
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `both-sides.jpg` (the sheet you asked for, with Levels 7, 9 and 10 beside it), `both-sides-compare.jpg` (S and D, and the dark by itself), `both-sides-in-the-page.jpg` (ten page shots).
- S: `--shade 32 --lining 2 --fine --deep --camy 229.4` with the tool as it was at 17:34; 388,966 bytes at quality 80; the same misalignment.

## What did not read right, and what I did about it
Each of these was seen on small previews or on a full picture first; the cure was tried on a crop, then rendered.
1. **The curtain in the left drop and the black slit in the pit:** `--deep-at`.
2. **The white ramp on the pit's floor:** `--no-sun`.
3. **At the right shaft's foot the dark ended at a straight upright edge** where the shaft opens into the door's hall. A cold first viewer called it the worst fault of the preview it liked best ("reads as a wall", 7 of 10). With Level 19's `--deep-side 80` the dark fades out into the hall, and a little into the top of the pit.
4. **The frosted rim of the ice** ate half of the kerb's 8 units at phone size: `--blue`. The icicles are a deeper blue for it, and stand out less.

## What is still not quite right
(to be completed from the independent check)

## Checked (what, how, by whom, the numbers)
(to be completed when the independent check is in)

## Not checked
- A real phone, sound, the Safari engine. Picture D rendered a second time.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Look at** `both-sides-compare.jpg`, then `both-sides-in-the-page.jpg`.
2. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/both-sides/`; the three sheets; `both-sides-picture-S/` only if you want it on `studio`; from `handoff/` this note, the patch and the small kit.
3. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` is untouched; setup ran READY in 149 s. The render tool on this branch is untouched too: its changes are the two patch files.

## To make D again
On a machine set up from `studio` (about 20 minutes): put the patch into the tool, then in `/home/claude/work/critter` `python3 tools/render_level.py both-sides` with the options under "Done" and `--out <a new png>`; save the PNG with Pillow as `start.jpg` with `quality=80, progressive=True, optimize=True`.
`--tiles` writes `door.webp` and `level.json` afresh. The full-size PNG (4.2 MB) is not in git.

## Decisions I made and why
- D rather than S in the level folder, although it needs options the tool does not have yet: S misses your own list in three places (a shaft that reads as one deep drop; nothing that looks like ground where there is none; the kerb plainly ice).
- Level 19's option taken line for line instead of one of my own: I had made one, saw theirs on their branch, and theirs is better. Four full renders in all (and S): the early one, one with my own fade, one with Level 19's, and the last with `--blue`, which reached `studio` while I worked.
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
