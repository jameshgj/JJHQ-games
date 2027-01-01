# Builder 2: picture 56, the job bar with an eighth job. Read common.md first.
Output: /home/claude/studio/burrow/mocks/56_job_bar_eight.jpg, 1080 px wide, portrait, under 900 KB. Title "Eight jobs: three bars". Three cards, A, B, C, each with a caption under it.
Make it as an HTML page in W/bar/ that uses the game page's own CSS for the bar, photographed with headless Chrome (puppeteer-core is in /home/claude/work/node_modules; Chrome is /usr/bin/google-chrome).
Read: burrow/game/index.html lines 12 and 81-91 (#tray, .job), burrow/game/engine/view.js line 19-32 (JOB_LOOK: names and arrows) and 517-524 (makeTray, the button's markup). Copy those rules; never edit the game.
Pictures: burrow/game/assets/jobs.webp (840 x 120: guard, dig, tunnel, slant, climb, glide, build, 120 px each). The eighth, Thump, is W/bar/thump.png (120 x 120). If it is not
there yet, make a stand-in from cell 31 (joy) of burrow/game/assets/lem.webp the way jobs_strip() in burrow/critters/kit/pack2.py cuts its tiles; write W/bar/cut_thump.py so that the lead can
cut it again from a real frame: python3 W/bar/cut_thump.py <frame.png>.
The example level gives FOUR jobs: Guard 2, Climb 1, Thump 2, Build 1; the other four are 0 and greyed, as the page greys them (.job.none). The same example in all three.
- A, caption "All eight in one row": order Guard Dig Tunnel Slant Climb Glide Build Thump; gap 3 px so the buttons come out about 44 px wide at 390 and 41 at 360; nothing may overflow or touch: the picture a little smaller if needed. The 92 px bar.
- B, caption "Only this level's jobs": the four it gives, in the same order; the buttons grow to fill the row (about 90 px); picture and name may grow a little; the same 92 px bar.
- C, caption "Two rows of four": all eight, two rows; each button has its picture at the left and its name at the right, at least 48 px high; the bar gets higher (about 130 px) and covers more of the level.
Above each bar, the same strip of a level: the bottom of a phone screen of fixed height (230 px including the bar), so that C visibly covers more: the picture burrow/game/levels/hold-the-line/start.jpg at 390/480 (or 360/480) px per unit, the big blue cave
with its snow floor (y about 300 to 460 units) well visible above the 92 px bar, and four critters walking on that floor (cells from burrow/game/assets/lem.webp and lem_4.webp, lem_7.webp; cell = 55 x 68.75 units, feet at 0.86 of its height, floor y about 437).
Each version is shown twice at true size, side by side: 390 px wide and 360 px wide, 1 CSS px = 1 image px (deviceScaleFactor 1). Above that pair, once, the 390 one again enlarged to the card's full inner width (photographed at deviceScaleFactor 2.62, not
resized): seen full width on a phone it is life size, so its words can be read. Letter badge (amber in a dark round chip) at the card's top-left corner, outside the phone screen's important parts.
Measure in the page and report: the width and height of a button for A, B, C at 390 and at 360, and that no label or picture is cut (compare scrollWidth with clientWidth). Write the numbers to W/bar/measures.json. Look at the final picture once yourself and mend what is wrong.
Keep one script that makes the whole picture again: W/bar/make56.sh.
