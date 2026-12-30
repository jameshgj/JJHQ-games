# Messy-player test notes

Tester's runs: headless Chrome on Linux, 2 shared cores, software drawing, picture drawn small (`#q=low&mp=.06`, a documented option of the page).
Manager's runs (second machine, Apple M2, full size, `FULL=1`, page e6ec1f1) are marked "manager"; the tester has not seen their logs.

Pages: OLD = round 4 as published (`ada1762`). MENDED = the builder's worktree `/home/claude/wt/r4b`, which kept changing: 449acdb (07:5x), e6ec1f1 (about 08:17), 81f3a45 (09:43).

## Results on the mended page (latest run of each id)

| id | result | one line of evidence | run, page |
|---|---|---|---|
| F1 | PASS | six touch-downs moved the target 0 m; the same 60 px drag gave 9.6 / 8.64 m from two places | run_a, e6ec1f1 |
| F2 | PASS | still finger 3 s: x, height, roll, screen position all 0 change | run_a, e6ec1f1 |
| F3 | PASS | 1650 frames of drags off every edge: 0 off screen, 0 m into rock | run_new1, 449acdb |
| F4 | PASS | roll 90 deg at five places, level 0.15 s after lift; on its side from cruise height 3 s: sideways 0 m, hull 4 to 4, wings 0 damage | run_a, e6ec1f1 |
| F5 | PASS (see fuzz) | 8 finger orders, 44 events, 0 jumps; kept places after RESUME, START AGAIN, FLY AGAIN | run_a, e6ec1f1 |
| F6 | PASS | pointercancel of one and two fingers; one of two (made-up event) leaves the other steering | run_new1, 449acdb |
| F7 | PASS | button-start drag never steers; lift over START AGAIN, RESUME, SOUND, GUNS presses nothing | run_new1, 449acdb |
| F8 | PASS / SKIP | no scroll; touch-action none, user-select none on four screens; pinch and long press do nothing in this browser even on a plain page | run_new2, 449acdb |
| F9 | PASS | ALWAYS fires with any finger (18 to 20 shots in 1.2 s), 0 with none; ON LOCK 0 shots high over open ground, 286 / 282 with a target held | run_a, e6ec1f1 |
| P1 | PASS | 3 taps on LOADING started nothing; the 4th landed on TAP TO LAUNCH and started the flight, which is allowed | run_mend_p1a4, about 81f3a45 |
| P2 | PASS | 0 game seconds from release to stop; 2 s paused: no field and no pixel changed; no pause button in the beat or on the card | run_a, e6ec1f1 |
| P3 | PASS | every button one tap and double tap, also with another finger down | run_a, e6ec1f1 |
| P4 | PASS | ON LOCK mid-flight 0 shots high up; survives START AGAIN, FLY AGAIN, reload | run_new1, 449acdb |
| P5 | PASS / SKIP | output rms 0 with SOUND OFF through restart and card; not heard on a phone | run_new1, 449acdb |
| P6 | PASS | START AGAIN from five flying moments equals a fresh start; first scout t 2.78 s every time | run_a, e6ec1f1 |
| V1 | PASS / SKIP | another tab in front (real visibilitychange) in four states: paused, silent, nothing changed; screen lock not tried | run_new1, 449acdb |
| V2 | PASS | 8 turns (flying, finger down, paused, card): all on screen, finger-down jump 0 m, no error | run_new1, 449acdb |
| E1 | PASS | card SHIP LOST, reason, FLY AGAIN; one tap gives score 0, hull 4, shield 3 | run_a, e6ec1f1 |
| E2 | PASS | card CLEARED, 3,800 equal to the game's score; FLY AGAIN clean | run_a, e6ec1f1 |
| E3 | PASS | touches in the beat and on the card: no restart, panel, steering, shot, hit or score; lifts over FLY AGAIN do nothing | run_a, e6ec1f1 |
| A1 | PASS, one message once | 0 errors in run_new2; run_new1 had one console message (below) | 449acdb |
| A2 | PASS | clock ran at 0, 25, 50 s; panel and card matched state | run_new1 and run_mend_p1a4 |
| A3 | PASS | nothing drawn outside the picture at four sizes, nothing over pause (68 sampled moments a size) | run_new1, 449acdb |
| A4 | PASS | 20 restarts: lists 0, nodes 62, GL objects flat; frame 147.9 then 143.2 ms | run_mend_p1a4 |

Manager, full messy_test on e6ec1f1: 114 PASS, 2 FAIL (P1 and A4, both faults of the checks, mended since and passing here), 5 SKIP, under 8 minutes. The mended P1 and A4 have not been run on the M2 as far as the tester knows.

## Faults in the page

### Open

None reproduced.

### Seen once

- 449acdb, `run_new1.log`: console error "Ignored attempt to cancel a touchend event with cancelable=false ... scrolling is in progress". Not seen in the rerun of F5, F8, P2, E1. Section not identified.

### Found on OLD or an early MENDED build, and passing since (worst first)

1. A finger steering on the picture, lifted over a button that had appeared under it, pressed it. Steps: hold a finger where START AGAIN will be, open another tab, come back, lift: the flight restarted (t 6.13 to 0.17 s). RESUME, SOUND and GUNS the same. F7, `run_mend3.log` (OLD).
2. First finger lifted with a second down: roll stayed on, guns stopped, the finger left did not steer. Steps: finger 1 down, finger 2 down, lift 1, drag 2. F5, F6, F9; fuzz seeds 1000, 1001 (OLD).
3. A finger held through START AGAIN or FLY AGAIN neither steered nor fired afterwards. Fuzz seeds 1000, 1001 on 449acdb.
4. Pause, RESUME and FLY AGAIN ignored a tap while another finger was down. P3 (OLD).
5. Ship on its side at cruise height: wing struck the ground, ship pushed about 7 m sideways, hull 4 to 1. F4 / F2 (OLD).
6. Score labels and an edge distance drawn partly outside the picture at all four sizes; at 844x390 one over the pause button. A3 (OLD).

## Run 1 failures: the page's or the check's?

| id | verdict | why |
|---|---|---|
| F5, F6 (one of two) | PAGE | fault 2 |
| F5 "ship jumped" (2 events) | CHECK | the rolled ship struck the ground during the check; climbing first gave 0 jumps in 44 events |
| P3 (3) | PAGE | fault 4 |
| A3 (5) | PAGE | fault 6 (zero-width rectangles were also counted; now ignored) |
| P1 | CHECK | the check waited after each tap, so 7 of 8 landed after loading, on the live button. Later also classed by `__ready` instead of the button's label |
| P2 | CHECK | start time never recorded (`target.id` missed the button's child); then timed from touch-down, not release |
| P4 | CHECK | flew low with rock and scouts ahead; high over open ground: 0 shots |
| P6 (3) | CHECK | only the `toastT` countdown differed, `toast` null in both: no leftover to see |
| V1 | CHECK | broke on a missing RESUME (its own lifted finger had pressed START AGAIN, fault 1), then read stale samples of a suspended audio context. A hidden page did pause on OLD |
| V2 | CHECK | the autopilot was left steering |
| E1 | CHECK | card judged after the check's own fingers had restarted the game |
| E3 (3) | CHECK as written | the card's arrival was not controlled. The page fault behind it is fault 1 |
| A4 | CHECK | one-off GL object of four kinds when the mirror first shows; later `du` 84 against a limit of 60 |

## Random play

| log | page | seeds | outcome |
|---|---|---|---|
| fuzz_old | OLD | 1000, 1001 (800 actions) | both fail F5 and F9 (fault 2) |
| fuzz_new_first_two | 449acdb to e6ec1f1 | 1000 to 1010, 400 actions each (1002 and 1010 cut short, 1006 did not start: browser closed) | F5/F9 failures on 1000, 1001, 1002, 1003, 1008; clean on 1004, 1005, 1007, 1009 |
| fuzz_new | e6ec1f1 (a weaker fuzz, lenient about fingers held through restarts) | 1000 to 1004 | 1001 to 1003 clean; 1000 and 1004 cut short (browser closed) |
| fuzz_replay | e6ec1f1 | 1000, 1001 (800) | both clean |
| fuzz_accept | e6ec1f1 and builder edits in progress | 2000 to 2003 (1600), then stopped on the manager's word | 2000, 2001 clean; 2002, 2003 fail F5/F9 |
| fuzz_final | 81f3a45 | 2002, 2003, 1008 | all three clean (1200 actions, 0 failures) |
| manager | e6ec1f1 | BASE=5000, 30 sessions | 5 of 5 clean when last reported |

Seeds 2002, 2003 and 1008, which had failed, all pass with the mended fuzz. 2002 and 1008 first failed on a finger put down beside the pause button, at (325,36) and (358,64); the button is x 332 to 376, y 14 to 58. A probe at both points shows the browser gives such a touch to the button (`pointerdown:pause`), so by F7 it must not steer or fire. The fuzz had classed it by what lay under the point. Mended: it now takes the browser's answer.

The sessions seeded 1000 to 1003 above ran on 449acdb or earlier builds (fault 3). The 30-session run asked for at first was never completed on the mended page by the tester.

2003 failed at a second tap ("tap again"); the exact cause was not traced, and it did not recur on replay.

Last actions before a failure are in each log under "replay:".

## The clip

`Starskull-messy-play.mp4` (18.5 s of game time, 390x844, fingers as yellow dots) and `Starskull-messy-play.jpg` (12 frames). Real CDP touches; the page's own loop is held so game time moves only when a frame is filmed.

One tap starts; one finger steers over open ground; a cut to before the squeeze at 2125 m; the finger takes the ship down to about 4 m; a second finger rolls it to 89 deg (height rises to 14 m); the first lifts and the second steers while the ship levels (hull 4 to 3, a wall strike); another finger down and a third taps pause; RESUME (hull 3 to 2, a block); the thumb drags right and stays down until the ship is lost; card; the thumb lifts and the card stays; FLY AGAIN, score 0, hull 4.

Seen in the frames, not failures of any spec item: the in-flight captions ("SHIP LOST", "NARROW GAP 0 m") stay drawn behind the card; "SCOUT DOWN +450" lies over the score at 4.0 s (filmed at about 09:38 on the builder's working copy; a commit about pop-up placement, 5ec892a, followed at 09:41, and the clip has not been remade). The off-screen drag shows no dot.

## Gaps or mistakes in the spec

- F7 against F9: the browser gives a touch up to some pixels outside the pause button to the button, so a thumb there neither steers nor fires, and lifting it did not pause. The spec does not say how big the button's area is.
- F7/E3 say a card button needs a tap that starts and ends on it; F7 does not say it for the pause panel's buttons (the page does it).
- F2/F4: height on its side is left open; nothing says how far it may rise or sink (the roll took it from 4 m to 14 m in the clip).
- F8: says nothing about the iPhone's own gestures that a web page cannot stop.
- V1: nothing about losing focus without the page being hidden (notification shade, call banner).
- V2: lying down, the picture is a 242x390 column with lettering about 6 px high; "everything on screen" still passes.
- E1: the card's heading is "START AGAIN" above a button "FLY AGAIN".

## Not tested, and why

- A real phone, iPhone Safari, a real thumb: none here.
- Sound by ear: only the signal at the audio output was measured.
- Screen lock and a call over the app: only tab switching could be made.
- Pinch, long press selection and the context menu by gesture: the gestures had no effect even on a plain page.
- Frame cost on a phone chip: software drawing only.
- Two full runs on one page with the final files: not done by the tester (the manager said not to run the full test again here). Differences between the runs that were made came from mended checks, the changed spec, and the one console message.
- F3, F6, F7, F8, P4, P5, V1, V2, A3 were last run by the tester on 449acdb, not on the newest build.

## How to run, and how long it takes here

- `PAGE=<index.html> node peregrine/tests/messy_test.mjs` (`ONLY=F5,P6`, `OUT=<dir>`): about 32 minutes here (sum of section times in run_new1), under 8 on the M2.
- `PAGE=... node peregrine/tests/messy_fuzz.mjs` (`SEED=a,b`, `SESSIONS=`, `ACTIONS=`, `BASE=`): 3 to 8 minutes a session of 400 actions here.
- `PAGE=... OUT=<dir> node peregrine/tests/messy_clip.mjs`, then ffmpeg at 15 frames a second: about 7 minutes.
- On a real chip: `ANGLE=metal NOSANDBOX=0 FULL=1` (added after the manager's M2 runs; not run by the tester).
