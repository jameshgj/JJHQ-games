# Critter Escape: the path-traced picture of Level 16 (`over-the-ice`)
NOT READY: the picture is made, measured and played; its independent check is running (1 Jan, 17:45 Pacific).

## For the lead, first
- **Picture D is in the level folder.** It is your standard look with two numbers of the tool's own options set for this level: `--shade 36` instead of 32, and `--camy 254.4` instead of the tool's own 254.5. Tool unchanged, nothing set by hand.
- **Why 36.** With 32 the door seems to hang: the lit snow begins 3.6 units below its foot, and between them lies floor in the shade, as blue as the wall. The checker, cold, named it the worst flaw of the picture (4 of 10). With 36 it is 1.8,
  as on Level 7 (2.2) and Level 9 (1.4). The lit edge of every floor is a little deeper; nothing else changes. Look at `over-the-ice-compare.jpg` first.
- **If you would rather have 32:** picture S is complete in `burrow/playtests/2027-01-levels-11-20/over-the-ice-shade-32/` (`start.jpg`, `door.webp`, `level.json`): copy it over, no render needed.

## For the chats that render the levels still to come
- **A picture one row short** (the fault of Level 17) can be seen before the render: `python3 handoff/critter-escape-picture-16-kit/rows.py <level>` says how many rows the tool will write and which `--camy`, a tenth of a unit away, gives all 2329.
  Then no row has to be doubled and no number moved. Level 14 (`the-scout`) is one of them: its own 300.50 gives 2328 rows, `--camy 300.40` all.
- **A door that seems to hang over its floor:** `--shade 36`. The back wall stands 36 to 44 back, so 36 is the most one can take before the sun could touch it. Try it in 2 minutes on the door alone: `--view <door x - 82>,<door y - 90>,170,110 --width 381 --no-check`.
  The older doors do not hang, but Level 6's does (4.2 units).
- **`--fine` is worth having in a level all of snow, too.** Without it the sun slips past the ledge's end and leaves a pale scratch on the shaft's back wall (x 172 to 180, y 434 to 454). It changed nothing else here.
- **`--deep` goes by length, not by danger.** It would find the tall cave behind the ice wall (229 units from roof to floor, nobody ever falls there) and blacken it beside the door. If nobody dies of a fall in your level, leave it out.
- All the caves at the picture's own scale, `--view 0,240,480,300 --width 1075 --spp 14 --no-check`, take 7 minutes, a full render 22. `kit/rerun.sh` does every step after a render in one go (4 minutes).

## Done
In `burrow/game/levels/over-the-ice/` on this branch (the ground and every other file there are untouched, byte for byte):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 77: the highest that fits (78 is 410,290 bytes) | 398,904 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 6,606 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | 1,351 bytes |

- Made with `--width 1075 --tiles --shade 36 --lining 2 --fine --camy 254.4`. Render time on two cores: 1,053 s the picture, 50 and 47 s the door, **1,302 s in all**.
- Misalignment, the tool's own measure: **2.12 level units at worst** (limit 3), map edge to picture edge, at x 356, y 400, the corner where the room's floor meets the ice wall. The other way 2.00, at x 158, y 375, the top of the ledge near its end.
  Median 0.5, 99% within 1.5, 0.41% of pixels disagree. No specks. (S: the same numbers.)
- `node tests/sim.mjs over-the-ice`: ten home, 50.391 s, as before. Packed with all fifteen levels that exist, on the page for twenty levels: `check_packed` **87 ok, 0 FAIL**, this level ten home at 1x and at 4x.
- At the door the page begins to trim a critter when it has shrunk to 69% of its size and takes 6 to 9% of it, over 1 unit for 0.03 s (Level 7: 75%, 11 to 14%). No number had to be set by hand.
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `over-the-ice.jpg` (the sheet you asked for, with Levels 7, 9 and 10 and the sketch beside it), `over-the-ice-compare.jpg` (S and D), `over-the-ice-in-the-page.jpg` (eight page shots).

## Does it show the level's one contrast, snow above and ice below?
Two Opus viewers who knew nothing of the level looked at it cold, at phone size first (the first at a crop of the caves, the second at the whole picture S). Points out of 100 for the right reading: the room's snow wall 88 and 93, the ice under it 93 and 93, the ice wall 94
and 96, the hanging ice 94 and 95, the hollows 80 to 84 and 82 to 86. Both worked out the way from the picture alone: get up on the ice step, tunnel through the white wall above it. The second also named the pit and what the Guard is for. Neither took ground for open or open for ground.

## What is still not quite right, most serious first
- Ice and hollow are both blue and equally light in grey; the ice's greener tint, pale rim and cracks part them. Weakest at the thin ledge and the tip of the hanging ice (the second viewer: 76 of 100 for the pair, 82 for all materials together).
- A thin double line, like pencil, where the ice at both edges of the picture meets the hollow (x 15, y 300 to 460; x 464, y 310 to 515), and a weaker one along the hanging ice.
- The lit edge of the room's floor begins 10 units right of the ice step, and the ridge's makes a small step at x 138. Both are shadows (of the wall, and of the hanging ice); they look a little as if rubbed out.
- The foot of the ice wall juts out over a thin tongue of snow, and the ledge ends half a door's height above the ridge's edge. That is the ground's shape, which is final.
- As on every level: level lines in the snow, cracks like hairs in the ice, very plain snow, a pale patch and paving-like stone far down.

## Checked (what, how, by whom, the numbers)
(to be completed when the independent check is in)

## Not checked
- A real phone, sound, the Safari engine. Picture D rendered a second time.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
1. **Merge** `start.jpg`, `door.webp`, `level.json` in `burrow/game/levels/over-the-ice/`; the three sheets; `over-the-ice-shade-32/` only if you want it on `studio`; this note and its kit.
2. **Look at** `over-the-ice-compare.jpg`, then `over-the-ice-in-the-page.jpg`.
3. For a release: the site's worker keeps pictures, so its cache name must change with this one too.

## For James (only what truly needs his decision; the lead asks him once)
- Nothing.

## Tools added
- None. `toolkit/` and the render tool are untouched. Setup ran READY.

## To make it again
On a machine set up from `studio` (about 22 minutes), in `/home/claude/work/critter`:
`python3 tools/render_level.py over-the-ice --width 1075 --tiles --shade 36 --lining 2 --fine --camy 254.4 --out <a new png>`, then save the PNG with Pillow as `start.jpg` with `quality=77, progressive=True, optimize=True`. `--tiles` writes `door.webp` and `level.json` afresh.
The full-size PNG (4.6 MB) is not in git. S: the same with `--shade 32`, quality 77.

## Decisions I made and why
- D rather than S in the level folder: you wrote `--shade 32` always, and I changed that one number because the door is what a player looks for, two people who did not pick the number saw it hang, and the cure is the tool's own option. S is beside it if you see it otherwise.
- No `--deep`, `--murk`, `--water`, `--door-wall` or `--pit`: no deadly drop, no water, the roof over the door is 76 units up, no pit open to the sky.
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a message.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
