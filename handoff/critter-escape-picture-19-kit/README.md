# The scripts behind picture 19
| script | what it does |
|---|---|
| `put_in.py` | puts `--cleft`, `--lined-snow` and `--no-sun` into `tools/render_level.py` (and Level 10's `--pit` first, if it is missing), whatever else the tool has got by then. Tried on `studio`'s tool at 95a3dac (Level 12's and 14's options in it: this is the patch), and on the tool of 27f640c with the patch of Level 12's, 14's, 18's or 20's picture chat put in (as they stood at 19:10 on 1 Jan; that those start and list the options was all I tried). It stops, changing nothing, if it does not find its places |
| `litfloors.py` | without Blender, in 20 seconds: which floors the sun lights with `--shade 32`, drawn where they appear in the picture, and what a `--no-sun` box would take away. This level's name and folder are written in |
| `shots_page.mjs` | 24 page shots, each found from the game's own state, with the guard sent walking by two real taps; the nine coats stood by hand in the cleft, the gallery, the last passage and the hollow. This level's places are written in |
| `level-14-with-cleft.jpg` | Level 14's cleft as it is on `studio`, and a small preview of it with `--cleft 120` |

The rest (files, door, strips, sheets) is Level 11's and Level 13's kit with names and boxes changed.
