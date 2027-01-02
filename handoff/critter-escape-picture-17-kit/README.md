# The scripts behind picture 17
As they were used. `facts.py <level folder's name>` works for any level with a `blueprint.json` (it reads `/home/claude/work/critter/levels/`; First Snow has none); the others have this level's name, its places and the folder
`/home/claude/work/out/pic17` written in.

| script | what it does |
|---|---|
| `facts.py` | what the render tool will see: what lies behind each water, which caves are joined and what they lie in, the longest open column (`--deep` starts at 200), threads of ground, the height of the room over the door |
| `encode.py` | `start.jpg` from the full PNG at the highest quality of at most 400,000 bytes; puts back the top row if the tool wrote 2328 rows and moves `doorPicture` with it |
| `pageshots.mjs` | eight page shots, each at a moment found from the game's own state |
| `sheets.py` | the three sheets |
