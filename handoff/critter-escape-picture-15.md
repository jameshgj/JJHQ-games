# Critter Escape: the path-traced picture of Level 15 (`waiting-pit`)
NOT READY: picture S (the tool exactly as it is) is made and complete; picture D, with the way out under the chute's foot drawn clearer, is rendering (1 Jan, 17:45 Pacific).

## Done
- Row X15 taken at 16:20. Brief (Step X, Step 3w), the notes of the pictures of Levels 7 to 11, 13 and 17 and of Level 15's ground read. Setup READY in 150 s.
- **Picture S**, complete in `burrow/playtests/2027-01-levels-11-20/waiting-pit-picture-S/` (`start.jpg`, `door.webp`, `level.json`): the tool as it is on `studio`, `--width 1075 --tiles --shade 32 --lining 2 --deep --murk 0.7 --fine`.
  1,484 s in all on two cores; worst misalignment 2.12 level units (limit 3) at x 423, y 426; 396,341 bytes at quality 82 (83 is 413,025).
- A cold viewer (Opus, told only what the game is) read everything rightly and worked out the whole solution, but for ONE thing: it took the hollow under the chute for closed (80 points of 100 at phone size, 88 closer): "the picture is wrong in the
  one place that matters". Level 15's chat had warned of it.

## In hand
- Picture D: the same tool and options, drawn from a private copy of the blueprint in which the plate's foot ends 2 units earlier and the shore's corner is bevelled by 3 units. The level's own `blueprint.json` and `mask.bin` are untouched, and the tool still measures
  the picture against the real map: 2.12 units at worst on a test crop of that place.
- Then: measures, `sim`, the pack and `check_packed`, page shots, sheets, the independent check.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
- "At most 400 KB" read as 400,000 bytes, as the other picture chats did.
