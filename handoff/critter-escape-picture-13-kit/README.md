# What Level 11's kit does not have

Put these beside the scripts of `handoff/critter-escape-picture-11-kit/` in your own folder.

| script | what it does |
|---|---|
| `door_before_render.py` | before a full render: would the page cut a critter badly as it goes in at the door? Needs one crop render of the door (80 s); its first lines say how |
| `sheet2.py` | the sheet to decide by: two pictures and Level 7 at phone size, the place where they differ at full size, and what the options do |
| `sheet3.py` | the page shots on one screen: six phones, six close-ups, the falls and the coats, the falls in the second picture, the door's frames. It reads `shots_new/page1/` and `shots_new/page2/` |
| `common.py` | Level 11's, with the level's name and folders at the top (`R`, `N`): change them there and in `lib.mjs` |

The boxes in level units are this level's: change them for yours.
