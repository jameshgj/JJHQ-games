# Peregrine: the top-down level in the Safari engine (brief for a queue job)

Written by the Peregrine lead chat on 31 Dec 2026. You are a worker chat: read `WORKERS.md` at the top of the repository first and follow it. Where this brief differs from it, this brief wins. Nothing in this job needs James.

## Why

James plays on an iPhone, inside the Claude app's own page viewer. Every test of this game so far has run in Chrome. The game's engine has run on his phone (he flew the chase-view game on it on 30 Dec), but the new top-down version has not: its code is new since then. The studio now has the Safari engine on the cloud machines (Playwright's WebKit; the Critter Escape chat used it today: `burrow/game/tests/webkit_pass.py`, report in `burrow/playtests/2026-12-31-webkit/report.md`). This job runs Peregrine's top-down level in that engine and reads its code for anything an iPhone would not have, before James is given the level.

It is not an iPhone: nothing here speaks for the phone's speed, memory, speaker or touch feel. Say that in your note, and claim nothing about them.

## What differs from WORKERS.md

- Setup: `bash toolkit/setup.sh --no-blender --no-assets --webkit`, then `bash peregrine/setup.sh`. Both end with READY or NOT READY.
- Your branch is `work/peregrine-webkit-pass`. Cut it from the head of the builder's branch when you start, and write that commit id in your note:
  `git fetch origin peregrine-td && git checkout -b work/peregrine-webkit-pass FETCH_HEAD`
- You change NO game file (`peregrine/game/*`) and no existing test. The builder owns them. A fault you find is written in your note with the file, the line or the function's name, what happens and what you would change; the lead has it mended.
- You may write only: `peregrine/tests/webkit_pass.py` (and small helper files beside it named `webkit_*.py`), a folder `peregrine/playtests/2026-12-31-webkit/` (`report.md`, `run.log`, a few pictures, under 4 MB together), and `handoff/peregrine-webkit-pass.md`.
- Push the branch with a first version of the note within ten minutes of starting, then after each part.
- Budget: about 150,000 tokens for the whole job. If you pass 300,000, stop, write what you have and hand back NOT READY.

## The page

- The game is `peregrine/game/index.html` with `engine.js`, `game.js`, `music.js` and the folder `assets/` (it fetches `assets/meta.json` and `.bin`/`.json` files, so serve the folder over http from a small local server, as the Critter Escape script does; do not use `file://` in WebKit).
- It draws with WebGL2. The plain page shows a title with a START button; START starts the top-down version (`__game.top` is true). The older chase-view game is asked for with `#chase` in the address and is NOT part of this job, except for one line in part B.
- The spec is `peregrine/game/TOPDOWN.md`. Its section TK lists the page's test hooks. `peregrine/tests/top_test.mjs` shows how the Chrome tests start the page and move time (`window.__ready`, the small-picture switches `#q=low&mp=.06`, `__simSkip`, `__draw`, `__flyTop(seconds, thumb, seed)`, `__top()`, `#at=N` to jump to second N of the level). Read how it does it before you write your own.
- The level lasts 63 seconds and ends in an end panel with FLY AGAIN. `__flyTop(63,'casual',1)` flies it with a scripted thumb that survives; `'still'` is lost at about 22 s (a lost panel shows).

## The job, in this order

### A. Does it start at all in WebKit
1. Launch Playwright's WebKit with an iPhone profile with touch (the Critter Escape script uses 'iPhone 15'). First find out whether this WebKit gives a WebGL2 context without a graphics chip: headless first; if `canvas.getContext('webgl2')` is null there, try headed under a virtual display (`xvfb-run -a`, install `xvfb` if it is missing and say so under "Tools added"). If neither gives WebGL2, the page cannot draw here: say so plainly, do parts C and the reading in B that needs no drawing, and hand back.
2. With WebGL2: load the plain page and wait for `window.__ready`. Record every console message and page error from now to the end of the job (a shader or program that fails is reported by the engine with the driver's own log, as a console message or a thrown error: find which in `engine.js` near `getShaderInfoLog`). Record the GL version and renderer strings, the largest texture size, and for every extension the engine asks for (`grep getExtension peregrine/game/engine.js`) whether WebKit has it. A missing extension the engine has no fall-back for is a finding.
3. Any shader that fails to compile or link, any framebuffer that is not complete, any GL error (`gl.getError()` after the first drawn frame and after a drawn frame in flight): each is a finding, with the message.

### B. A whole flight, with real touches where a player touches
1. Tap START with a real touch (Playwright `touchscreen.tap`), not a script call. The top-down version must start and sound must start (the page's audio context state becomes `running`; say what you find).
2. Fly the whole level with `__flyTop(63,'casual',1)` or by stepping time as `top_test.mjs` does (real time is too slow without a graphics chip; say which you used). It must reach the end panel with no page error. Take a still at about 4 s, 12 s, 23 s (the heavy), 40 s and at the end panel.
3. Tap FLY AGAIN by a real touch: a new flight starts.
4. In a new flight, by real touches: drag the ship with one finger for a few seconds of real time (the ship must follow the finger: read `__top()` before and after); tap pause (the round button, top right), tap resume; change the picture's size once (`page.set_viewport_size` to 844x390 and back): the game must pause or carry on, never throw.
5. Hide and show the page if this WebKit lets you (`visibilitychange`); if it does not, say so.
6. One line for the parked game: load `index.html#chase`, tap START, step 5 seconds: no page error.

### C. What the code relies on (reading, no browser needed)
Read `index.html` (script and style), `game.js`, `engine.js`, `music.js` for anything that an iPhone on iOS 16 or later might not have or might treat differently, and anything that needs a `-webkit-` prefix there. Look for, at least: `requestIdleCallback`, `navigator.vibrate`, `screen.orientation`, `OffscreenCanvas`, `structuredClone`, array `at`/`findLast`/`toSorted`/`toReversed`/`with`, `Object.groupBy`, regular expressions with look-behind or the `v` flag, top-level `await`, `AudioWorklet`, `navigator.audioSession`, `webkitAudioContext`, `backdrop-filter`, `user-select`, `touch-action`, `dvh`/`svh` units, `:has(`, `color-mix`, `text-wrap`, `inset`, `aspect-ratio`, pointer events against touch events, `setPointerCapture`, `visualViewport`, `localStorage` (throws in some private or embedded viewers: is every use inside try/catch?), `fullscreen`, `wakeLock`, `createImageBitmap`. For each one the code uses: where (file and function or line), whether there is a fall-back, and the first iOS version that has it if you know it for certain (if you are not certain, say "not checked"; do not guess a version number). Test each in the running WebKit too (`typeof ...`) and give both answers.
The page will be shown inside another app's viewer, in a frame it does not control: note anything that needs the top window, a user gesture it may not get, or storage.

### D. Beside Chrome
The same five moments from B.2 in Chrome (the machine's Chrome, the same picture size, the same switches, the same seed), put side by side with WebKit's on one sheet (`webkit_vs_chrome.jpg`, under 2 MB). Give the mean pixel difference for each pair, and say what the eye catches: anything missing, black, wrongly coloured, upside down, cut off or misplaced. Small differences in smoothing are not findings.

## Make it run again
`peregrine/tests/webkit_pass.py <folder of the game> [--out DIR]` must run parts A, B and D again from a clean clone after the setup line above, print one line per check starting `ok` or `FAIL`, end with a count, and exit 0 only if nothing failed. The lead will run it again on the final build. Say in your note how long it takes.

## Your note
`handoff/peregrine-webkit-pass.md` in the shape `WORKERS.md` gives. Under "Checked", the counts and every finding, worst first, each marked as one of: fails on an iPhone for certain; fails in this WebKit (may or may not on an iPhone); differs but harmless; not a fault. Under "Not checked", what this engine on Linux cannot tell about the phone. READY means the job was done, whether or not you found faults.
