# wins20
Test: phone_qa "fix" (winByTaps): waitForFunction per animation frame evaluates demo `when` (first living lemming matching), then giveByTouch: job button touch (skipped if job already in hand), lemming touch at its position read just before. Release = tap the guard.
Waits for G.over; time limit ~420 game s.
Next: rerun under-the-pond 390.
- utp390a under-the-pond 390 unchanged: PASS 10 home (tunnel went to #8 instead of #1, won anyway). So it is a wobble.
- late.mjs (rules only, every tap 0..1 s late, right lemming): both levels 10 home at every delay -> lateness alone does not explain; wrong lemming in a crowd.
- made qa_trace.mjs (copy of phone_qa with TRACE lines). Next: trace under-the-pond, then over-the-ice.
- TRACE runs (utp390t FAIL 9/10, oti390t FAIL 8/10): both = touch goes to a neighbour a few units behind (test aims where lemming WAS, ~0.1 s). under: build went to follower 5 behind leader; leader walks off. ice: guard went to rear of a 3-lemming bunch (3 units apart), 2 stranded.
- finger.mjs/fm.mjs model in rules reproduces it. Now searching demo conditions with clearance. over-the-ice bunch is hard to avoid.
- under-the-pond: model 90/90 with tunnel+{s.time>25, no oncoming within 40 ahead (|dy|<40)} and build x>=270 (was 298). Base 72/90. To apply after over-the-ice search.
- demos MENDED (originals in before/): over-the-ice (tunnel s.time>30.5, guard to front one), under-the-pond (tunnel s.time>25 + nobody oncoming within 40). sim.mjs 10 home. Next: pack, real-touch 390 x3, 360 x2.
oti390_1: ok    win by taps, job first, 390x844 over-the-ice  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":4,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray"
utp390_1: ok    win by taps, job first, 390x844 under-the-pond  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tra
oti390_2: ok    win by taps, job first, 390x844 over-the-ice  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":4,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray"
utp390_2: ok    win by taps, job first, 390x844 under-the-pond  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tra
oti390_3: ok    win by taps, job first, 390x844 over-the-ice  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":4,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray"
utp390_3: ok    win by taps, job first, 390x844 under-the-pond  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tra
oti360_1: ok    win by taps, job first, 360x640 over-the-ice  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":4,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray"
utp360_1: ok    win by taps, job first, 360x640 under-the-pond  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tra
oti360_2: ok    win by taps, job first, 360x640 over-the-ice  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":4,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray"
utp360_2: ok    win by taps, job first, 360x640 under-the-pond  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tra
lw390: ok    win by taps, job first, 390x844 long-winter  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":7,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray":
ll390: ok    win by taps, job first, 390x844 last-light  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":11,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray":
btf360: ok    win by taps, job first, 360x640 break-the-fall  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":3,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tra
bi360: ok    win by taps, job first, 360x640 blue-ice  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray":0,"
sbs360b: ok    win by taps, job first, 360x640 step-by-step  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":4,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray"
sc360b: ok    win by taps, job first, 360x640 the-scout  :: {"won":true,"endTitle":"All ten home!","home":10,"need":8,"lost":0,"taps":5,"coveredTaps":[],"untaken":[],"secondsUnder":{"top":0,"hint":0,"tray":0,
