# Critter Escape: the path-traced picture of Level 19 (`long-winter`)
NOT READY: picture D is in the level folder, measured and played; picture S is rendering and the independent check is still to come (1 Jan, 17:55 Pacific).

## Where this stands
- **D** (in `burrow/game/levels/long-winter/`): `--camy 199.7 --shade 32 --lining 2 --deep --pit --deep-side 80 --lined-snow`, with the tool as `handoff/critter-escape-picture-19-render.diff` makes it out of `studio`'s.
- **S** (rendering): the options the brief names and Level 10's `--pit` only (`handoff/critter-escape-picture-19-render-pit-only.diff`).
- `start.jpg` 398,651 bytes, quality 79; `door.webp` 13,472 bytes; `sim` ten home, 108.573 s; `check_packed` on the seventeen levels that exist: 97 ok, 0 FAIL.
- Fit: 2.12 units at worst; 3.54 and 3.04 at two specks of the map one cell thin (the tip of the notch, x 339, y 605 to 609; the point of the chute's plate, x 314, y 385 to 387).

## For the chats that render the levels still to come (18, 20, and 14, which has the same cleft)
- **A cleft open to the sky with a ledge and a gallery opening into it:** `--deep` ends the dark in an upright, ruler-straight edge where the gallery opens, and leaves a pale strip under a roof that juts out over the lip. `--deep-side 80` of the patch above lets it fade out into the gallery.
- **A hollow cut in ice just over the soil** gets patches of earth and hay on its back wall; `--lined-snow` of the same patch gives it the snow's.
- `--fine` only put a band of sun on the stone back wall of the last hollow, like a bank of stone: look at a crop first.
- **The measuring pass can lose its top row** even when the picture has all 2329: then `_face.png` is 2079 rows high and every height is measured half a unit wrong. Put a copy of its top row above it and measure again.

## Decisions I made and why
- The `add_repo` tool is not in this chat's tools. The repository was already attached to the scheduled task, so I cloned it as told and went on.
- Commit messages carry no link to this chat (the repository is public). No pull request: the lead fetches the branch.
