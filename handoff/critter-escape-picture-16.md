# Critter Escape: the path-traced picture of Level 16 (`over-the-ice`)
NOT READY: the picture is rendered, measured, played and in the level folder; the independent check is still to come (1 Jan, 16:55 Pacific).

## Done
- Row X16 taken at 15:55. Brief (Step X, Step 3w), the notes of the pictures of Levels 7 to 11, 13 and 17 and of Level 16's ground read. Setup ran.

- Full render with the tool as it is on `studio`: `--width 1075 --tiles --shade 32 --lining 2 --fine --camy 254.4` (1,316 s in all). Fit 2.12 units at worst (limit 3).
- `start.jpg` (399,095 bytes, quality 77), `door.webp` (6,616 bytes), `level.json` (three fields added). `sim.mjs` ten home, 50.391 s. The pack of fifteen levels plays this one on its picture: 87 ok, 0 FAIL.
- Two sheets in `burrow/playtests/2027-01-levels-11-20/`.

## In hand
- My own look, then the independent check, then this note in full.

## Decisions I made and why
- `--camy 254.4` instead of the tool's own 254.5: a tenth of a unit, nothing to be seen, but the picture then comes out 2329 rows high and not 2328 (the fault the Level 17 chat met).
- No `--deep`: nothing here dies of a fall. The option would find the tall cave behind the ice wall (229 units from roof to floor) and blacken it beside the door.
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a message.
