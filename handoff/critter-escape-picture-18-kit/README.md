# The scripts behind picture 18
`deepfield.py` works for any level and any version of the tool. The others have this level's name and places and the folder `/home/claude/work/out/pic18` written in, and need the kits of pictures 11, 16 and 17 beside them (`common.py`, `pageshots.mjs`).

| script | what it does |
|---|---|
| `deepfield.py` | what `--deep` will paint, in 15 seconds and without a render: it runs the tool's own lines on the level's ground, prints the drops they find and draws the dark. Shows at once an upright edge in the open, or a slit taken for a drop |
| `specks.py` | the fit, as the tool measures it, with everything; without features thinner than a picture can show; and outside the roof of icicles. Mends the measuring pass when it is one row short (2079 rows). Says how much the picture shortens each icicle |
| `moments.mjs` | the ten moments of the page shots, for `pageshots.mjs` |
| `sheet_what_changes.py` | the comparison sheet |
