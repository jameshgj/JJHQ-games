# Critter Escape: the path-traced picture of Level 16 (`over-the-ice`)
NOT READY: begun (1 Jan, 16:05 Pacific); the first test crops are rendering.

## Done
- Row X16 taken at 15:55. Brief (Step X, Step 3w), the notes of the pictures of Levels 7 to 11, 13 and 17 and of Level 16's ground read. Setup ran.

## In hand
- Test crops of the caves (the standard look, and with `--fine`), then the full render, the measures, the page shots, the independent check, the sheets.

## Decisions I made and why
- `--camy 254.4` instead of the tool's own 254.5: a tenth of a unit, nothing to be seen, but the picture then comes out 2329 rows high and not 2328 (the fault the Level 17 chat met).
- No `--deep`: nothing here dies of a fall. The option would find the tall cave behind the ice wall (229 units from roof to floor) and blacken it beside the door.
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a message.
