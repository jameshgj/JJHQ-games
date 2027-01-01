# Step 5w: Safari-engine pass on out/preview_ten_h (31 Dec)

Test: critter/tests/webkit_pass.py (WebKit 26.6, iPhone 15 profile 393x659; Chrome 159 beside it). Takes about 10 minutes here.

## Count
82 ok, 0 failed (run.log). No page or console errors. No fault found in the page.
First run (run_first.log): 80 ok, 1 FAIL: WebKit's screenshot of the end card timed out. It did so again in the second run; the test now asks again (info line in run.log) and the second ask works.
The same moment in a fresh browser shot in 0.6 s, and the page answered script calls just before, so it looks like the Linux port or Playwright; exact cause not found.

## Frames (the "ok" on that line is not a speed pass: it only says play ran)
Test runs: 9.3 and 6.5 frames/s (longest gaps 285 and 224 ms). Extra 10 s probe (diag2.py), same machine, both without a graphics chip:

| | frames/s | page script per frame |
|---|---|---|
| WebKit, game canvas 786x1318 | 6.4 | 2.3 ms |
| WebKit, game canvas 393x659 | 27.9 | 2.5 ms |
| WebKit, bare canvas drawing one picture, 786x1318 | 14.4 | - |
| Chrome, game canvas 786x1318 | 43.6 | 18.6 ms |
| Chrome, bare canvas, 786x1318 | 60.1 | - |

So the slowness is the port filling pixels (a bare canvas is slow too, and fewer pixels give 4x the rate). It says nothing either way about the phone.
Page fact seen on the way: a frame counts at most 50 ms (index.html:2997), so under 20 frames/s the game runs slow (6.5 s of game in 20 s).

## Part C (what the page relies on)
- Missing here: navigator.audioSession (page has a fall-back, :2089); webkitAudioContext (only the fall-back name, :1269).
- Present, with a fall-back or harmless if missing: AudioContext, StereoPanner, suspend/resume, setPointerCapture, roundRect, imageSmoothingQuality, document.fonts, import(), img.decode, text-wrap, user-select, localStorage.
- Present, no fall-back: DynamicsCompressor, pointer events, ellipse, Path2D, canvas blend modes, Object.hasOwn (needs iOS 15.4+, :2532), matchMedia, CSS gap/inset, touch-action.
- Page does not call: canvas.toBlob, visualViewport, checkVisibility.
- WebP with alpha: 22 pictures decoded and read back, clear and solid pixels present.

## Part D (webkit_vs_chrome.jpg, *_diff.png, geometry.json, crops.jpg)
- Same game state in all five moments. No element cut off, off screen or wrapped differently.
- One box differs by over 1 px: the Home chip, 0.7-0.8 px right and 1.3 px narrower.
- Card text sits under 1 px lower in WebKit.
- Pixels: mean difference 2.0-2.3 of 255; 0.9-1.4% of pixels over 24 apart; WebKit 0.3-0.7 lighter per channel and a little crisper (edge strength 7.5/7.0 start, 3.9/3.7 close-up, 6.0/5.9, 5.9/5.8, 7.4/7.0 end).
- The one difference the eye catches: the blurred background behind the close-up has stair-stepped edges in WebKit (burrow hole, lines on the ice), smooth in Chrome. It is softenView (index.html:3432-3460, engine/view.js:1123). Probably different picture resampling; iOS draws with other code, so look on the phone before changing anything.

## Not told by this pass
iOS memory limits and tab reloads; real speaker sound and the silent switch (audioSession is absent here, so the "playback" line never ran); unlock rules of iOS audio; touch feel, pinch and drag; real speed, heat, battery; Safari's bars and safe areas; the web font over the network (blocked here, and Inter is installed on this machine, so the fall-back font was not seen either); older iOS versions; the page being locked or backgrounded for real (faked here).
