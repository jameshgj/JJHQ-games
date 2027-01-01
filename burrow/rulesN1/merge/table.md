# Rules next (N1): the four commits of rules 8b on top of changes A and B

Each row: that commit's `tests/rules_fair.mjs`, run with the `engine/rules.js` of the commit before it (scratch copies of the game).

| commit | what it does | checks added | passed / failed after the pick | checks failing on the rules before |
|---|---|---|---|---|
| `23e7994` (from `f17f8c4`) | a job that took nothing is given back | 32 (589 to 621) | 621 / 0 | 24 |
| `1872a0a` (from `6a4e0e4`) | on a stair a Tunnel is for the wall the stair leads to | 147 (621 to 768) | 768 / 0 | 122 |
| `49011fe` (from `df124ac`) | no Tunnel from a stair into a wall with the level's side close behind it | 20 net (768 to 788) | 788 / 0 | 14 |
| `2d0bb6d` (from `fc99fb9`) | a Tunnel refused on a stair says "No wall ahead to tunnel." | 0 (words expected changed) | 788 / 0 | 29 |

The two commits of this job (a comment in `rules.js`; `cuttableIn()` in the fuzz) add no checks.
