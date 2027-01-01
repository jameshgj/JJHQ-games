# Common to every helper on job M1 (mock-ups of Climb and Thump for the phone game Critter Escape)
- Work folder W=/home/claude/work/out/mock11 . The repository clone is /home/claude/studio (branch work/critter-escape-mockups-climb-thump). NOTHING
  under burrow/game/ may change. Do not commit, push, publish, message anyone, or touch any file not named in your brief: the lead commits.
- The repository is public: no names of private people, no links to chats, no keys.
- Two cores are shared: run nothing heavy for long; start anything over 1 minute detached (setsid nohup ... &) with a log.
- Be frugal: read only what your brief names, look at few and small pictures, no long reports. End with a report of 25 lines at most.
- Never claim a check you did not run.
- Scales: a level is 480 x 1040 "level units"; its picture burrow/game/levels/<name>/start.jpg is 1075 px wide for them: PX = 1075/480 = 2.2396 px per unit.
  A critter cell is 44 generator units wide = 55 level units (1 gen unit = 1.25 level units); its height is 1.25 x its width; the feet point is at
  (0.5, 0.86) of the cell. So on a level picture at its own scale ("1x") a cell is 123.2 x 154 px; at "2x" twice that. Our large cells are rendered
  480 x 600 px, and go into the pictures 1:1, never resized (the checker compares pixels); at that size a level picture is enlarged 8.7273/2.2396 = 3.8969 times.
- Look of the page: dark (24,28,38) behind everything, cards (34,40,54) with round corners, white and amber (#F4C152) text in Inter Bold
  (/usr/share/fonts/opentype/inter/Inter-Bold.otf). Words allowed in the pictures: the title, the letters A B C, the captions named. No other words.
