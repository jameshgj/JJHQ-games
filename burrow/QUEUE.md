OPEN
# Critter Escape: job queue

The lead chat (the Critter Escape chat) keeps this file. The hourly scheduled task "Critter Escape: queue", which James
approved on 31 Dec 2026, starts a new chat each hour on its own cloud machine. That chat takes the FIRST row below whose
state is `waiting` and whose "waits for" is `nothing` or names only rows that are `done`; it changes that one row to
`taken`, does only that job by the rules in `WORKERS.md`, and hands it back on its own branch. If no row is ready it
stops at once. Only the lead writes `done`, after checking the work and joining it into `studio`. Rows whose state begins
`lead` are the lead's own steps that other jobs wait for: nobody takes them. When the first line of this file says
CLOSED, the task turns itself off. A worker never publishes, deletes, spends money or messages anyone.

| id | job | brief | waits for | branch | handoff note | state |
|---|---|---|---|---|---|---|
| L10 | Level 10 gets its deadly drop back | `burrow/PLAN-LEVELS-6-10-briefs.md`, section "## Step 2d" | nothing | `work/critter-escape-level-10` | `handoff/critter-escape-level-10.md` | done (joined 31 Dec 16:34: the level, twice checked; its files copied, not its commits) |
| P6 | The picture of Level 6 (`up-and-over`) | same file, "## Step 3w"; that level only | nothing | `work/critter-escape-picture-6` | `handoff/critter-escape-picture-6.md` | done (joined 31 Dec 13:49: picture C in the level folder; D, offered beside it, not taken) |
| T1 | The browser tests brought up to date with TAPS 2.6 | same file, "## Step 5b" | nothing | `work/critter-escape-tests` | `handoff/critter-escape-tests.md` | done (joined 31 Dec 14:06: the tests, `tests/FULL_RUN.md` with lists A to D, the note) |
| R8 | Rules: the Tunnel on a stair, and two small things | `burrow/PLAN-LEVELS-6-10-briefs.md`, section "## Step 1b" | nothing | `work/critter-escape-rules-8` | `handoff/critter-escape-rules-8.md` | done (dropped: nothing pushed after its first note of 10:05; replaced by R8b on 31 Dec 12:52) |
| KIT | lead: the cuter critter's bake kit (`burrow/critters/kit/`) and the chosen look (1.3, "rounder", with woollies) are on `studio`, with the brief "## Step K3" | | | | | done |
| KA | Cuter critters rendered: coats asnow, smallcap, longcape (in that order) | same file, "## Step K3"; those three coats | KIT | `work/critter-escape-coats-a` | `handoff/critter-escape-coats-a.md` | done (joined 31 Dec 14:16; the seven sheets were installed at 13:32) |
| KB | Cuter critters rendered: coats rusty, golden, palebib (in that order) | same file, "## Step K3"; those three coats | KIT | `work/critter-escape-coats-b` | `handoff/critter-escape-coats-b.md` | done (joined 31 Dec 13:49; the six sheets were installed at 13:32) |
| KC | Cuter critters rendered: coats winter, brown, summer (in that order) | same file, "## Step K3"; those three coats | KIT | `work/critter-escape-coats-c` | `handoff/critter-escape-coats-c.md` | done (joined 31 Dec 13:25; READY at 13:16, passed by two checkers who did not build) |
| LV7 | lead: the ground of Level 7 is final (the independent check, round 2, passed it on 31 Dec) | | | | | done |
| P7 | The picture of Level 7 (`hold-the-line`) | `burrow/PLAN-LEVELS-6-10-briefs.md`, section "## Step 3w"; that level only | LV7 | `work/critter-escape-picture-7` | `handoff/critter-escape-picture-7.md` | done (joined 31 Dec 18:52: picture D; its change to the render tool is kept as a patch in `handoff/` until all pictures are in) |
| LV89 | lead: the ground of Levels 8 and 9 is final (the checker's four cures installed and confirmed on 31 Dec, 12:25) | | | | | done |
| P89 | The pictures of Levels 8 and 9 (`two-ways-down`, `long-way-round`), and the older five | same file, "## Step 3w"; those two levels "and the older five" | LV89 | `work/critter-escape-pictures-8-9` | `handoff/critter-escape-pictures-8-9.md` | done (joined 31 Dec 19:54: both pictures; the older five at 16:05) |
| LV10 | lead: the ground of Level 10 is final (job L10 checked and joined into `studio`) | | | | | done |
| P10 | The picture of Level 10 (`home-before-dark`) | `burrow/PLAN-LEVELS-6-10-briefs.md`, section "## Step 3w"; that level only, and its paragraph "FOR LEVEL 10" | LV10 | `work/critter-escape-picture-10` | `handoff/critter-escape-picture-10.md` | done (joined 31 Dec 19:54: picture D) |
| R8b | Rules: four small things in one pass (the Tunnel on a stair, a stair begun at the brink, and two more) | `burrow/PLAN-LEVELS-6-10-briefs.md`, section "## Step 1d" | nothing | `work/critter-escape-rules-8b` | `handoff/critter-escape-rules-8b.md` | done (READY 31 Dec 19:34; its first three changes were joined at 17:05; its last four are proved on its branch and wait for the next version) |
| PACK | lead: the finished ten-level build is on `studio`, with `burrow/game/tests/FULL_RUN.md` | | | | | done (31 Dec 20:10: `studio` holds the finished build; pack it as `FULL_RUN.md` section 0 says; its `index.html` has sha256 0720bc7a38a778c4…) |
| FA | Full test, list A | `burrow/game/tests/FULL_RUN.md`, list A | PACK | `work/critter-escape-fulltest-a` | `handoff/critter-escape-fulltest-a.md` | done (READY 21:49, joined 22:14: 1210 of 1210 scenario checks, 39 of 39 on the real clock, packed 62 and 62; one mend to a test) |
| FB | Full test, list B | `burrow/game/tests/FULL_RUN.md`, list B | PACK | `work/critter-escape-fulltest-b` | `handoff/critter-escape-fulltest-b.md` | done (READY 21:50, joined 22:14: 1004 of 1004 scenario checks at 360x640, 16 clip sheets whole; the same mend, and the clips script) |
| FC | Full test, list C | `burrow/game/tests/FULL_RUN.md`, list C | PACK | `work/critter-escape-fulltest-c` | `handoff/critter-escape-fulltest-c.md` | taken (31 Dec 20:13 Pacific, by the hourly queue chat) |
| FD | Full test, list D | `burrow/game/tests/FULL_RUN.md`, list D | PACK | `work/critter-escape-fulltest-d` | `handoff/critter-escape-fulltest-d.md` | taken (31 Dec 20:15 Pacific, by the hourly queue chat) |
| M1 | Mock-ups: Climb and Thump (research, then light pictures; nothing goes into the game) | `burrow/PLAN-LEVELS-11-20-briefs.md`, section "Step M1" | nothing | `work/critter-escape-mockups-climb-thump` | `handoff/critter-escape-mockups-climb-thump.md` | done (handed back NOT READY at its budget, 31 Dec 21:21: the research note and picture 56 exist; the lead finishes pictures 54 and 55 with a helper in its own chat, step M1b in `PLAN-LEVELS-11-20.md`) |
| N1 | Rules: the next base (two lines of 31 Dec joined and proved; the delivered build is not touched) | `burrow/PLAN-LEVELS-11-20-briefs.md`, section "Step N1" | nothing | `work/critter-escape-rules-next` | `handoff/critter-escape-rules-next.md` | taken (31 Dec 22:03 Pacific, by the hourly queue chat) |
