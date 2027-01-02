# The scripts behind picture 20
As they were used: the level's name, its places and the folder `/home/claude/work/out/pic20` are written in.

| script | what it does |
|---|---|
| `probe.py` | what `--deep` would darken in a level, in ten seconds and without a render: each drop it finds (place, width, length) and a small map of the dark (`prev/deepmap.png`). Usage: `probe.py <level> --shade 32 --lining 2 --deep` |
| `rules_prove.py` | the dark of every level, two versions of the tool compared cell for cell (run before handing back a patch that touches `--deep`) |
| `encode.py` | `start.jpg` from the full PNG at the highest quality of at most 400,000 bytes, and what differs in the level's folder |
| `pageshots.mjs` | the fourteen page shots, each at a moment found from the game's own state |
| `sheets.py` | the three sheets |
