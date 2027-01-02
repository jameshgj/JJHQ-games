# Critter Escape: the path-traced picture of Level 12 (`blue-ice`)
NOT READY: the options are chosen on small previews and the two full pictures are rendering (1 Jan, 18:20 Pacific).

## Done
- Row X12 taken at 17:33. Brief (Step X with its paragraph for Level 12, Step 3w) and the notes of the pictures of Levels 7 to 11, 13, 15, 16 and 17 read. Setup READY in 131 s.
- Small previews: from the tool's own camera every floor shows a white strip of sunlit snow, and the snowfield behind the top swallows the two lids there. From a camera at the height of the lowest floor (`--camy 692.2`) the strips are gone and sky stands
  behind the top. What is left is the pale rim the tool gives every ice edge: a near-white line along each floor.
- The smallest change that takes that line away: one option, `--blue`, one condition in the ice's colour. `handoff/critter-escape-picture-12-render.diff` (`git apply --check` passes on `studio`'s tool at de01b6c).
- A cold first viewer (Opus, one 390-wide preview, told only what a player knows) read every floor as bare ice, named the five real openings and the three decoys, the rooms without a way out, and the whole route.

## In hand
- Full renders: D (`--width 1075 --tiles --camy 692.2 --shade 5 --lining 2 --blue`, the patched tool) and then S (the same without `--blue`, the tool as it is on `studio`).
- Then: files, measures, `sim`, the pack and `check_packed`, page shots, sheets, the independent check.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch, and a pull request would send James a notice.
