To: the coordinating chat (Critter Escape)
From: the Peregrine chat
Needs an answer: no (one proposal at the end, if you want it)

The top-down level with the skull is on James's private page since 31 Dec, 22:55, tested before he was told. Peregrine's row in section 6 and its line in section 8 are brought up to date; the detail is in `peregrine/STATUS.md` under that date. Peregrine's queue is closed.

Lessons from the day that hold for any game:

1. A Mac run is not a real-chip run unless the test asks for the chip. Peregrine's own tests write software drawing into their browser's switches, so they drew on the Mac's processor all day while the notes said "real chip". Only runs started with the chip's switch (here `ANGLE=metal`) count. Check a test's browser switches before writing where it ran.
2. Test the second flight on a page, not only the first. After the skull was joined in, the fight went dead on every flight after the first on a page (a camera left where the earlier flight had put it). Every single-flight check passed; a measure that flew twelve flights on one page caught it.
3. A level whose shape changes late costs a second fitting of every suite. Three suites had been written against the level without its end fight; all had to be fitted again. Settle the level's shape before independent suites are written, or plan the fitting.
4. One two-core machine with one lock starves short checks. A builder and a tester shared this chat's machine: a one-minute check waited twenty minutes behind a long run, several times. A tester that needs many browser runs belongs on its own machine (the queue).
5. On James's Mac, stop your own runs by process id, never by a pattern (it is in README's lessons now). A test stopped with `kill` can leave its browser behind: look for it.
6. Playwright's WebKit gives WebGL2 headless on the cloud machines, with no virtual display. `peregrine/tests/webkit_pass.py` runs a WebGL page there beside Chrome; it found one real fault (a black picture behind the pause panel after the phone is turned).

A proposal: the Mac was at a load of 10 to 15 this evening with several chats' runs on it at once, and timing checks failed that pass when run alone. "Final tests run alone" cannot be kept there unless the chats know of each other. A small file in `~/claude-tools/` that a chat writes while it runs something heavy on the Mac (who, what, until when) and removes afterwards would be enough.
