# Critter Escape: phone test of out/preview_next2

Headless Chrome with real touch input, device scale 3, 390 x 844 and 360 x 640. No job was given through a test hook.
**83 pass, 3 fail, 3 not testable here.** Pictures: `screens.jpg`; originals in `round2/shots/`; logs in `round2/logs/`.

## The fix
`engine/view.js` only (`index.html` unchanged; originals in `before_chosen/`). A tap on a lemming with no job armed now records a choice (`G.chosen`, 4 s).
`pickJob` hands the job straight to it through the same `give` call as job-first. `rules.js` untouched. A lemming already leaving by the door cannot be chosen.

## Failures

### F1. Faster breaks the self-playing demo on First Snow and Stand Guard
- Steps: open the level so it plays itself, press Faster (top right) near the start, wait. (`index.html?level=level1` or `?level=stand-guard`.)
- What happened: nobody gets home; after 1000 game seconds the level still had not ended (0 of 4, 0 of 7). Without Faster both win.
- Pictures: `round2/shots/selfplay_stuck_level1.png`, `selfplay_stuck_stand-guard.png`.
- Likely cause: `engine/view.js`, `autoplay`/`step`. The demo picks its lemming, then gives the job 900 ms later (`TAP_AT.done`), and the clock in that wait is
  multiplied by `G.speed` (2.5). The lemming walks about 23 units instead of about 9, past the spot `levels/*/demo.js` was written for.
  Confirmed with rules.js alone at 60, 30 and 20 frames a second: fails at 2.5x on these two levels only. Older code, not from this fix. A likely remedy: ignore Faster while a demo tap is in progress.

### F2. 35 seconds of nearly blank screen on a fast 3G connection
- Steps: serve `preview_next2` over http, throttle to fast 3G (1.44 Mbps, 562 ms), open the page.
- What happened: menus appear at 0.7 s over an empty pale field with no "loading" sign; playable at 35.3 s. The next level then takes 5.7 s.
- Pictures: `round2/shots/loading_5s.png`, `loading_28s.png`.
- Likely cause: `tools/pack.mjs` puts all five levels' start pictures into `index.html` as text (4.45 MB, of which about 3.3 MB remains after gzip), and nothing runs until all of it has arrived.
  The local server does not gzip; a host that does would save roughly 6 s. There is no loading message in `index.html`.

### F3. 360 x 640, First Snow: waiting lemmings sit under the top bar
- Steps: play First Snow at 360 x 640 up to the build.
- What happened: the view follows the builder and the waiting crowd is partly under the title and counters (about 250 lemming-seconds in a run). No needed tap was hidden.
- Picture: `round2/shots/fix_360x640_build.png`.
- Likely cause: `frameOn` in `engine/view.js` cannot fit both ends of the level into the short screen, and favours the most wanted. Known and left before.

## Note on the test itself
- The first lemming-first runs of First Snow lost (2 of 4). At the pool two gliders walk together; the finger got the other one, and the test program refused it and waited about 20 s for the next, too late for that level.
  It now takes either when the level's own solution would, and both sizes win. A player meets the milder version: one cannot tell which of two will be chosen.
- A first 360 x 640 "empty ground" tap landed on "Tap here to watch the demo" (a test coordinate fault, but see point 5 below). The overlap check now freezes the pair before aiming.

## What a person would notice, worst first
1. On a slow connection the page looks broken for half a minute.
2. Watching the demo with Faster on, First Snow and Stand Guard go wrong and never finish.
3. Lemming-first does not slow time (0.99 against 0.35 for job-first), so the lemming walks on while you reach for the button, and the choice also runs out while paused.
   On First Snow the pool build has little slack: by rules.js, 0.8 s late still wins, 1.2 s late loses. Job-first, or pausing, is much kinder. Not changed: not part of the request.
4. On a small phone, lemmings waiting on First Snow hide behind the top bar until you drag.
5. "You are playing. Tap here to watch the demo" sits inside the play area (about three quarters down at 360 x 640). One stray tap restarts the level without asking. The level arrows do the same, and the level they open plays itself.
6. When two lemmings stand together you cannot pick which one you get (a tap counts within 29 px).
7. While loading, the small title above the level name is cut off and crowds the arrows.
8. Speed cannot be judged here: unthrottled, First Snow drew a frame every 35 ms on average (worst 50) with no graphics chip, while an empty full-screen canvas at CPU x4 took 21 ms. It needs a real phone.

## iPhone, lower-level risks worth a look on a real device
- Canvas memory: each level change makes four new canvases (`setUp` in `view.js`) and leaves the old ones to the garbage collector; Safari is slower to reclaim them. No fallback (setting width to 0 would release them).
- Reduce Motion on: the game opens paused with a message (`view.js`, `open`). Intended.
- `text-wrap: balance` needs a recent Safari; older ones just wrap normally. No safe-area handling, which is fine for a page in Safari's own window.
- Web font comes from Google; without it the system font is used.

## All checks
| Area | Check | Result | Note |
|---|---|---|---|
| 1 Win by taps | First Snow, job first, 390x844 | pass |  |
| 1 Win by taps | Dig Down, job first, 390x844 | pass |  |
| 1 Win by taps | Stand Guard, job first, 390x844 | pass |  |
| 1 Win by taps | Soft Landing, job first, 390x844 | pass |  |
| 1 Win by taps | Turn Back, job first, 390x844 | pass |  |
| 1 Win by taps | First Snow, lemming first, 390x844 | pass | level1 lemming first: see harness note |
| 1 Win by taps | Dig Down, lemming first, 390x844 | pass |  |
| 1 Win by taps | Stand Guard, lemming first, 390x844 | pass |  |
| 1 Win by taps | Soft Landing, lemming first, 390x844 | pass |  |
| 1 Win by taps | Turn Back, lemming first, 390x844 | pass |  |
| 1 Win by taps | First Snow, job first, 360x640 | pass |  |
| 1 Win by taps | Dig Down, job first, 360x640 | pass |  |
| 1 Win by taps | Stand Guard, job first, 360x640 | pass |  |
| 1 Win by taps | Soft Landing, job first, 360x640 | pass |  |
| 1 Win by taps | Turn Back, job first, 360x640 | pass |  |
| 1 Win by taps | First Snow, lemming first, 360x640 | pass | level1 lemming first: see harness note |
| 1 Win by taps | Dig Down, lemming first, 360x640 | pass |  |
| 1 Win by taps | Stand Guard, lemming first, 360x640 | pass |  |
| 1 Win by taps | Soft Landing, lemming first, 360x640 | pass |  |
| 1 Win by taps | Turn Back, lemming first, 360x640 | pass |  |
| Fix (both sizes) | tap chooses: ring and hint | pass |  |
| Fix (both sizes) | job tap gives it to the chosen one at once | pass |  |
| Fix (both sizes) | clears after 4 s; a job tap then arms as usual | pass | also runs out while paused |
| Fix (both sizes) | same lemming again un-chooses | pass |  |
| Fix (both sizes) | empty ground clears | pass |  |
| Fix (both sizes) | clears when lost | pass |  |
| Fix (both sizes) | clears when home | pass |  |
| Fix (both sizes) | none left / refused: message, nothing spent, another job can follow | pass |  |
| Fix (both sizes) | start again, level change and self-play leave no choice behind | pass |  |
| Fix (both sizes) | works while paused | pass |  |
| Fix (both sizes) | job first unchanged, time at 0.35 while armed | pass |  |
| 2 Controls | pause and resume, 390x844 | pass |  |
| 2 Controls | pause and resume, 360x640 | pass |  |
| 2 Controls | start again, 390x844 | pass |  |
| 2 Controls | start again, 360x640 | pass |  |
| 2 Controls | faster, 390x844 | pass |  |
| 2 Controls | faster, 360x640 | pass |  |
| 2 Controls | zoom button, 390x844 | pass |  |
| 2 Controls | zoom button, 360x640 | pass |  |
| 2 Controls | pinch in and out, with limits, 390x844 | pass |  |
| 2 Controls | pinch in and out, with limits, 360x640 | pass |  |
| 2 Controls | drag to pan, 390x844 | pass |  |
| 2 Controls | drag to pan, 360x640 | pass |  |
| 2 Controls | previous / next level, mid-play, 390x844 | pass |  |
| 2 Controls | previous / next level, mid-play, 360x640 | pass |  |
| 2 Controls | previous / next on the end card, 390x844 | pass |  |
| 2 Controls | previous / next on the end card, 360x640 | pass |  |
| 2 Controls | every end-card button after a win, 390x844 | pass |  |
| 2 Controls | every end-card button after a win, 360x640 | pass |  |
| 2 Controls | every end-card button after a loss, 390x844 | pass |  |
| 2 Controls | every end-card button after a loss, 360x640 | pass |  |
| 2 Controls | job with zero count, 390x844 | pass |  |
| 2 Controls | job with zero count, 360x640 | pass |  |
| 2 Controls | empty ground with a job armed, 390x844 | pass |  |
| 2 Controls | empty ground with a job armed, 360x640 | pass |  |
| 2 Controls | second finger during a drag, 390x844 | pass |  |
| 2 Controls | second finger during a drag, 360x640 | pass |  |
| 2 Controls | page itself never scrolls or zooms, 390x844 | pass |  |
| 2 Controls | page itself never scrolls or zooms, 360x640 | pass |  |
| 2 Controls | two close lemmings: nearest gets the job, 390x844 | pass |  |
| 2 Controls | two close lemmings: nearest gets the job, 360x640 | pass |  |
| 3 Speed | frame time, 20 s per level, CPU x4, 390x844 | not testable here | avg 132-148 ms, worst 167-283 ms; no GPU here |
| 3 Speed | frame time, 20 s per level, CPU x4, 360x640 | not testable here | avg 108-118 ms, worst 167-200 ms; no GPU here |
| 3 Speed | time to first playable frame, fast 3G | fail | 35.3 s (36.1 s with CPU x4 too). Failure F2; the bar is my judgement |
| 3 Speed | build size | pass | 8.79 MB, 7.63 MB gzipped; 6.1 MB fetched for level 1. No target was set |
| 4 Lasting | paused 60 s then resumed | pass | time did not move; carried on |
| 4 Lasting | 20 level switches, JS heap | pass | 4.7 MB at start, then 1.3 MB flat; 3 canvases alive (5.5 MP) |
| 4 Lasting | five levels by taps, one page, no reload | pass | from the part 1 runs |
| 4 Lasting | five levels self-playing in a row with Faster on | fail | F1: First Snow and Stand Guard never finish. Heap 1.4-4.9 MB |
| 4 Lasting | no console errors or warnings (all runs) | pass | web font blocked as expected |
| Layout | no needed tap under a menu or hint, both sizes, both orders | pass |  |
| Layout | whole crowd visible at 360x640, First Snow, without dragging | fail | F3, known and left before |
| 5 iPhone (code read) | canvas filter | pass | not used |
| 5 iPhone (code read) | OffscreenCanvas | pass | not used |
| 5 iPhone (code read) | createImageBitmap | pass | not used |
| 5 iPhone (code read) | canvas over 16 MP / many large | pass | largest 2.5 MP; 3 alive |
| 5 iPhone (code read) | 100vh | pass | not used; height:100% |
| 5 iPhone (code read) | fixed positioning vs address bar | pass | not used |
| 5 iPhone (code read) | audio | pass | there is no sound |
| 5 iPhone (code read) | hover-only controls | pass | none |
| 5 iPhone (code read) | passive touch listeners + preventDefault | pass | no touch listeners; wheel is passive:false |
| 5 iPhone (code read) | roundRect (old iOS) | pass | fallback to rect |
| 5 iPhone (code read) | touch-action / selection / double-tap zoom | pass | #stage has touch-action:none and -webkit-user-select:none |
| 5 iPhone (code read) | behaviour in real Safari on a real iPhone | not testable here | no Safari here |
| Other checks | check_packed.mjs on preview_next2 | pass |  |
| Other checks | burrow_run.mjs (120 s limit) matches older log | pass |  |
| Other checks | burrow_jobs.mjs matches | pass |  |
| Other checks | burrow_touch.mjs matches (1 unit timing jitter) | pass |  |
| Other checks | burrow_pinch.mjs matches (1-3 unit camera jitter) | pass |  |
