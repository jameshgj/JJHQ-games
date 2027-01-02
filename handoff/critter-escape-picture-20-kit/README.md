# The scripts behind picture 20
As they were used: the level's name, its places and the folder `/home/claude/work/out/pic20` are written in; `probe.py`, `sunmap.py` and `rules_prove.py` take any level.

| script | what it does |
|---|---|
| `probe.py` | what `--deep` would darken in a level, in ten seconds and without a render: each drop it finds (place, width, length) and a small map of the dark. Usage: `probe.py <level> --shade 32 --lining 2 --deep` |
| `sunmap.py` | where the sun gets in through the cut with `--shade`, drawn without a render. Usage: `sunmap.py <tool> <out.png> <level> <options>`: white is lit floor; a thin white strip on a wall is a flake of sun |
| `rules_prove.py` | every picture drawn with `--deep`, its own options: dark, gloom and sun from two versions of the tool, compared cell for cell, no render |
| `rules20.py` | puts this note's two rules for `--deep` into the render tool in any state (tried on `studio`'s of today and on Level 19's). Usage: `rules20.py <tool in> <tool out>` |
| `encode.py` | `start.jpg` from the full PNG at the highest quality of at most 400,000 bytes, and what differs in the level's folder |
| `pageshots.mjs`, `sheets.py` | the fourteen page shots, each at a moment found from the game's own state; the three sheets |
