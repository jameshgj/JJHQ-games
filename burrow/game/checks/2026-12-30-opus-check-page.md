# Opus check of the page (TAPS 2.4), 30 Dec 2026, about 19:05 to 19:33 PT
Build checked: out/preview_next7 as packed 19:02:55 (index.html sha256 69f81fcdbada3102). 193,798 tokens, 24 tool calls.
Verdict: no breach of a 2.4 rule found. Items 1 to 6 of the brief all PASS at 390x844 and 360x640.

## To act on
- rules.js changed after this pack (the rule mender was still working): pack again and re-run before release.
- The page asks fonts.googleapis.com for Inter at start, also with ?qa=1 (older than 2.4, no rule forbids it). Blocked in the checker's runs: the one console error per run comes from that.

## Passed (checker's own scripts, in this folder)
S3/R5 no level ends with a lemming out except "Finish here" (40 s stuck: no end). S5 card about 0.5 s after the third loss, play goes on, jobs still given.
A1/W2/A6 no opening words, hints or "Lesson" anywhere, labels included. W1 no ordinary line over 4 s, pause holds it.
G1 tap on a walker 6 to 7 px from a guard chooses the guard (Guard, Slant or nothing in hand); Glide to a guard with no glider works. G5 bright/faint moments, arrow, taps on the mark.
B1 clean climb out, cut at the rim; First Snow draws no hole. X1 chips and line on ice by real taps (level edge by script).
P4/A7 bar one line, 44 px buttons, taps between buttons reach the level, "All games" there always asks, no lemming under the bar 1 s after any of 4 pauses a level.
Played by real taps: five levels won with ten home; James's Slant on Turn Back at x 178.4 breaks through, ten home; Stand Guard three lost then played on: 6 home 4 lost, ended only after the last guard was released; "Finish here" gave "9 of 10 home."; guard released under a walker with a job in hand.
"Show me" on all five: ten home. No navigation under ?qa=1; without it "All games" on the start card leaves.
Breaking it: fast double tap on a guard while paused; Start again and Show me on the hopeless card; level arrows with the hopeless card up; jobs to a lemming still climbing out; 160 random actions a level at 390: nothing broke.
Landscape 844x390: narrow centred strip, playable; pause bar covers much of the field, job bar can cover the door; turning back recovers.

## Taste, for the manager (decided 19:40: none changed for this build; all four go to the next pass)
1. A second tap on the same job button wipes that job's words for the visit (Soft Landing: 0.9 s). James asked for fewer words: left.
2. With only a guard left after the pass mark, the stuck card ("No way on from here." + "Or tap a guard twice to send it walking.") and the line ("Only your guard is left. Tap it twice to send it home.") say the same thing.
3. The end card of a lost level repeats the first reason ("only 7 left") even when more were lost later. Wants a spec change (R5) and test changes: next pass.
4. "x2" touches the badge's right edge in close-up with the fallback font (Inter was blocked): look on a real phone.
Also: the line shown when a dig or tunnel walked to its spot and could not start is not in W1's list: add it to TAPS.

## Not run
The newer rules.js; a real phone; real-time play (stepped clock used); a burrow with flip or a missing picture; R2, R3's walk to the wall, the remembered slow-time setting; random mashing at 360; G1's exact 12 px limit (read in code only).
