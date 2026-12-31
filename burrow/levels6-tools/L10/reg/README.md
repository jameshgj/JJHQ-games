# The independent checker's scripts, made to take the level folder from LEVEL_DIR

Copies of `../check/*.mjs` (written by the Opus checker, round 1) with one line changed in `lib.mjs`: the level is read
from the folder named in the environment variable `LEVEL_DIR` (default: the live level). They are here so that the
builder can run them against a candidate as regression tests without touching the checker's own folder. Run them from
this folder; some write their tables into the folder they are run from.

    LEVEL_DIR=/path/to/home-before-dark node far.mjs      # Build and Guard right, no dig: is anybody lost in 80 s?
    LEVEL_DIR=... node dl.mjs                             # the first Dig held back until 16, 18, ... 40 s: home
    LEVEL_DIR=... node tt2.mjs                            # the spare Tunnel given beside the first: is a wall left?
    LEVEL_DIR=... node f0.mjs                             # one Build only, every frame, lemmings 0 to 5, no Guard
    LEVEL_DIR=... node noguard_full.mjs 0 2.6 9 9.033     # the checker's 8-home play with two Builds and no Guard
