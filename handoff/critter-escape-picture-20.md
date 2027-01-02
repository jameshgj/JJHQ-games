# Critter Escape: the path-traced picture of Level 20 (`last-light`)
NOT READY: the picture is made, measured and played (ten home); its independent check is running (1 Jan, 18:50 Pacific).

## Done
In `burrow/game/levels/last-light/` on this branch (the ground and every other file there are untouched):

| File | What | Size |
|---|---|---|
| `start.jpg` | 1075 by 2329, progressive JPEG, quality 83: the highest that fits (84 is 408,492 bytes) | 396,235 bytes |
| `door.webp` | 430 by 214: the door ajar and open | 15,410 bytes |
| `level.json` | `wayIn`, `doorPicture`, `doorway` added; nothing else differs (`pictureWidth` was 1075 already) | |

- Made with the tool on `studio` plus the patch `handoff/critter-escape-picture-20-render.diff` and
  `--width 1075 --tiles --shade 36 --lining 2 --deep --deep-by 175 --pit`. 1,307 s the picture, 39 and 37 s the door, 1,555 s in all.
- Misalignment 2.50 units at worst (limit 3), but 6.58, 6.18 and 6.02 at three specks of the map, one or two cells thin: a thread of soil under the ice wall (x 408, y 761 to 765) and the closed tips of two cracks between rock and ice
  (x 207 to 209, y 549 to 553; x 105 to 107, y 517 to 521).
- `node tests/sim.mjs last-light`: ten home, 123.76 s, as before. All twenty levels packed from `studio` at de01b6c: `check_packed` 112 ok, 0 FAIL.
- Sheets in `burrow/playtests/2027-01-levels-11-20/`: `last-light.jpg`, `last-light-compare.jpg`, `last-light-in-the-page.jpg`.

## Not done
- The independent check.

## Tools added
- None. `toolkit/` and the render tool on this branch are untouched; the change to the tool is the patch.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
