# Peregrine, top-down level, in Playwright's WebKit (31 Dec 2026)

Brief: `peregrine/briefs/webkit-pass.md`, parts A, B and D from the run; part C from a reading of the code by a second helper (section C). Game as at commit 6a7092c.
Engine: Playwright WebKit 26.6 on Linux, profile "iPhone 15" (393x659, scale 3, touch). Chrome for Testing 159 for part D.
**This is not an iPhone.** Nothing here speaks for the phone's speed, memory, speaker, silent switch or touch feel.

Run again: `python3 peregrine/tests/webkit_pass.py peregrine/game [--out DIR]` (`--only a,b,stills,d` for some parts).
About 6.5 minutes. Final run: **61 ok, 1 FAIL, 393 s** (`run.log`). WebGL2 came **headless**; no virtual display, nothing installed.

## Findings, worst first

Findings 1 to 5 come from the run (parts A, B, D). The reading (part C) has ten of its own, C1 to C10, in section C: none of them fails on an iPhone for certain. `handoff/peregrine-webkit-pass.md` puts both lists into one order.

1. **fails in this WebKit (may or may not on an iPhone): turning the phone in flight leaves a black picture behind the pause panel.**
   At 844x390 the game pauses (as meant), but the screenshot shows only the HUD and panel on black (mean brightness 0.5 of 255; Chrome about 37).
   The page did draw: read straight after its draw call, the canvas held the picture (mean about 154), so this engine did not
   put that frame on screen. Nothing redraws while paused, so it stays black until RESUME or another draw. Turning back brings
   the picture back, and turning while already paused was fine. It may be only this headless engine.
   Where: `game.js`, `loop()` (about line 1903, `if(G.paused){...if(turned){turned=false;draw();}...`).
   Change I would make: after that `draw()`, draw once more two frames later
   (`requestAnimationFrame(()=>requestAnimationFrame(draw))`). Tried on a scratch copy of the game: the screenshot then showed
   the picture. This is the one FAIL in the run.
2. **not a fault (of this engine): the scripted thumb of the brief no longer survives.** `__flyTop(63,'casual',1)` is lost at
   31.5 s at 393x659 ("you flew into the heavy") and at 29.1 s at 390x844, the same in Chrome. Of 12 seeds tried at 393x659 only
   seed 8 survived; none of the 12 did at 390x844. The run therefore flies and photographs seed 8. Whether the level is meant to
   be this hard on that thumb is for the builder.
3. **differs but harmless (test side): WebKit's screenshot can show an old picture of the game canvas** after many `__draw()`
   calls in one script task (ground and ship from an earlier frame under a current HUD, mean differences of 13 to 59 against
   Chrome). One more `__draw()` on its own before the shot cures it; the script does that in both engines. It may be related
   to finding 1.
4. **not a fault: sound.** No audio context before START. Just after the real tap both (effects and music) read `suspended`;
   1.5 s later both `running`. While paused the music context is `suspended` and the other `running`. After the made-up hide
   both were `suspended`, and `running` again after a real tap on RESUME. This says nothing about what a phone's speaker does.
5. **not a fault: the page dropped itself to `low` quality here** ("very slow": no graphics chip).

## A. Starting

- Plain page: ready, START works, no page error, no console message at all.
- `WebGL 2.0`, GLSL ES 3.00; renderer and vendor `WebKit WebGL` / `WebKit`, unmasked `Apple GPU` (the string this build
  reports; it is not an Apple chip). Largest texture 16384, renderbuffer 16384, samples 4.
- Extensions the code asks for, all present: `EXT_color_buffer_float`, `EXT_color_buffer_half_float`,
  `EXT_texture_filter_anisotropic`, `WEBGL_debug_renderer_info`.
- Measured by wrapping the WebGL2 context from the test (init script): compile and link status of 24 shaders and 12 programs
  (none failed); `checkFramebufferStatus` before every draw, clear and blit (none incomplete); every value the page's own
  `getError` calls returned, plus `gl.getError()` after every draw call of one whole title frame and one frame in flight, at
  the page's default `high` (title) and its own `low` (flight), and again at `high` in the stills (no GL error).
- What the engine does with a framebuffer that is not complete (`engine.js`, `target()`, from line 568; read, not provoked):
  the float colour buffer falls back to 8-bit and multisampling is dropped, both **without telling anyone** (only
  `window.__gfx` records the format and sample count); if the plain 8-bit target fails too it throws
  `Could not create a render target.`, which at load shows as CANNOT START. A GL error met there is kept in
  `__gfx.setupError` and nowhere else. The shadow-map framebuffers are not checked by the engine (the test checked them: complete).

## B. A whole flight

- Real taps (`touchscreen.tap`): START (top-down version started), FLY AGAIN (new flight), pause, RESUME, and START on `#chase`.
- Whole level: the page's `__flyTop`, stepped without drawing. With seed 8: 63 s, CLEARED panel, no page error. With seed 1:
  the SHIP LOST panel (finding 2).
- Drag: **mouse pointer drag, not a touch** (Playwright has no touch drag for WebKit). Pointer moved (-90, -110), ship moved
  exactly that. The engine's touch-only branches for a drag were therefore not exercised.
- Size 844x390 and back: paused, stayed in the flight, no error; see finding 1.
- Hide and show: **not done for real**; another tab in front leaves `visibilityState` at `visible`. A made-up
  `visibilitychange` event with `document.hidden` overridden paused the game, and RESUME worked.
- `#chase`: 5 s stepped and drawn, no page error.

## C. What the code relies on (read, not run; the last column is the running WebKit's own answer)

Read, not run: `index.html`, `engine.js`, `game.js`, `music.js`. `sfx.js` is not loaded by any script tag, import or string in the game, so it was not read. Paths are relative to `peregrine/game/`. Version numbers come from knowledge, not from a test; "not checked" means not certain.

### 1. The brief's list

8 of the 28 items are used.

| item | used | where (or the pattern searched) | fall-back | first iOS version | in this WebKit |
|---|---|---|---|---|---|
| requestIdleCallback | no | `requestIdleCallback` | not needed | not checked | undefined |
| navigator.vibrate | no | `vibrate` | not needed | not checked | undefined |
| screen.orientation | no | `orientation`; a turn is noticed from `innerWidth`/`innerHeight` (game.js, `layout`, `loop`) | not needed | 16.4 | object; its `lock` is undefined |
| OffscreenCanvas | no | `OffscreenCanvas` | not needed | 16.4 (2D), 17 (WebGL) | function |
| structuredClone | no | `structuredClone`; engine.js:563 uses JSON instead | not needed | 15.4 | function |
| array at / findLast / toSorted / toReversed / with | yes, only `at` | game.js:1089, `G.pops.at(-1)`; none of the others | none; not needed on iOS 16 | 15.4 (at, findLast); 16 (toSorted, toReversed, with) | function, all five |
| Object.groupBy | no | `groupBy` | not needed | 17.4 | function |
| regular expressions with look-behind or the v flag | no | `(?<=`, `(?<!`, `/v` before `,` `;` or `)` | not needed | 16.4 (look-behind), 17 (v flag) | both construct |
| top-level await | no | `await`: every hit is inside an async function; the scripts are classic, not modules | not needed | 15 | loads (in a module) |
| AudioWorklet | no | `audioWorklet`, any case of A | not needed | 14.5 | function |
| navigator.audioSession | no | `audioSession` | not needed; see finding C5 | not checked | undefined |
| webkitAudioContext | yes | game.js:34 `Snd.init`; music.js:103 `unlock` | it is itself the fall-back to `AudioContext`; with neither, the game runs silent | plain `AudioContext`: 14.5 | undefined; plain `AudioContext`: function |
| backdrop-filter | no | `backdrop-filter`, `backdropFilter` | not needed | 18 plain; `-webkit-` form before that | supported: yes, both forms |
| user-select | yes | index.html:12, on `html,body` | `-webkit-user-select:none` is written beside it, and is the one the iPhone needs | plain form: not checked | supported: yes, both forms |
| touch-action | yes | index.html:12, 13, 14, value `none` | none; not needed on iOS 16 | 13 | supported: yes |
| dvh / svh units | no | a digit then `dvh` or `svh`; heights use `position:fixed` with top and bottom 0, and `innerHeight` | not needed | 15.4 | supported: yes, both |
| :has( | no | `:has(` | not needed | 15.4 | supported: yes |
| color-mix | no | `color-mix` | not needed | 16.2 | supported: yes |
| text-wrap | no | `text-wrap` | not needed | 17.5 (balance) | supported: yes (balance) |
| inset | yes | index.html:14, 16, 21 (`#gl,#hud`, `#hurt`, `.ov`) | none; not needed on iOS 16 | 14.5 | supported: yes |
| aspect-ratio | no | `aspect-ratio` | not needed | 15 | supported: yes |
| pointer events against touch events | yes, both | pointer: game.js:1846-1852, 1858; index.html:122-125. Touch: game.js:1854, 1860, 1861 | steering needs pointer events. Touch events only clear lost fingers and let a button answer while another finger is down | pointer events: 13 | `PointerEvent` and `TouchEvent`: function; `ontouchstart` in window: yes |
| setPointerCapture | yes | game.js:1848, `pointerdown` on the canvas | inside try/catch; up and cancel are heard on the window | 13 | function |
| visualViewport | no | `visualViewport` | not needed | 13 | object |
| localStorage | yes | index.html:104, 105 (guns), 109, 110 (view); game.js:1825, 1916 (best score) | every one of the six uses is inside try/catch; without storage the choice and best score last one visit | long before 16 | set and get work |
| fullscreen | no | `fullscreen`, `Fullscreen` | not needed | not checked | undefined, plain and `webkit` forms |
| wakeLock | no | `wakeLock` | not needed | 16.4 | object |
| createImageBitmap | no | `createImageBitmap`; pictures load with `new Image()` | not needed | 15 | function |

**Where the running WebKit and the reading differ.** Nowhere that changes a finding. The one thing the code names and this WebKit lacks is `webkitAudioContext`, and the code asks for it only when the plain `AudioContext` is missing, which it is not. This WebKit calls itself version 26.6, much newer than iOS 16, so a "yes" in the last column does not show that an iOS 16 phone has the thing. On what it lacks:

- `webkitAudioContext`: named only as a fall-back; the game does not depend on it.
- `requestIdleCallback`: not used.
- `navigator.vibrate`: not used.
- `screen.orientation.lock`: not used.
- `navigator.audioSession`: not used.
- fullscreen requests, plain and `webkit`: not used.
- `navigator.maxTouchPoints` (0 here although touch is on): not used; no hit in the game's files.

### 2. Other things found

The probe did not cover these.

| item | used | where | fall-back | first iOS version | in this WebKit |
|---|---|---|---|---|---|
| WebGL2 | yes | engine.js:485 `create` | throws; `boot` shows CANNOT START and the reason | 15 | not probed |
| drawing into RGBA16F | yes | engine.js:487, `target` (574-575), `surroundings`, `mirrorTarget` | needs either the float or the half-float extension, then tests that the target is complete; otherwise RGBA8 | not checked | not probed |
| OES_texture_float_linear | no | engine.js:487 comment; the height strip is RGBA16F, which WebGL2 can filter without it | not needed | not checked | not probed |
| multisampled RGBA16F | yes | engine.js:577-582 `target` | asks which sample counts exist, tries the resolve, tests for an error, else no multisampling (`mirrorTarget` reuses the count without its own test) | not checked | not probed |
| EXT_texture_filter_anisotropic | yes | engine.js:488, 538, 666 | each use tested | not checked | not probed |
| WEBGL_debug_renderer_info | yes | index.html:126, 176 | tested | not checked | not probed |
| EXT_disjoint_timer_query_webgl2 | bench only | index.html:207 | tested | not checked | not probed |
| texture sizes | yes | largest fixed one is the height strip, 256 x 4096 (game.js:184); MAX_TEXTURE_SIZE is never asked | none; 4096 is within what WebGL2 iPhones offer | - | not probed |
| highp, NaN tests | yes | `highp` in every shader; engine.js:10-12 tests the number's bits, not `isnan()` | the bit test is the safe choice, since a fast-maths compiler may delete `isnan()` | - | not probed |
| integer or sRGB textures | no | `usampler`, `isampler`, `SRGB` | not needed | - | not probed |
| webglcontextlost / restored | yes | game.js:1927-1932 | see finding C3 | - | not probed |
| canvas `letterSpacing` | yes | game.js:1702 | try/catch; where missing, HUD text is only spaced more tightly | not checked | not probed |
| decodeAudioData | yes | music.js:79 | callback form, promise also handled | - | not probed |
| sound files | yes | `assets/music`: MP3, 96 kbit/s, 44.1 kHz stereo; effects are synthesised | fetch or decode failure means no music, no crash | long before 16 | not probed |
| pictures | yes | `assets`: PNG and plain JPEG only; no WebP, AVIF or `img.decode` | not needed | - | not probed |
| flatMap | yes | engine.js:548 | none; not needed on iOS 16 | 12 | not probed |
| other new JavaScript | no | `??=`, <code>&#124;&#124;=</code>, `?.`, `??`, static blocks, hasOwn, replaceAll, allSettled, withResolvers, randomUUID, AbortSignal, queueMicrotask, ResizeObserver | not needed | - | not probed |
| `appearance:none` without prefix | yes | index.html:29, 35, 38 | none; not needed on iOS 16 | 15.4 | not probed |
| call-out and tap highlight | yes | index.html:12, `-webkit-touch-callout`, `-webkit-tap-highlight-color` | right forms for the iPhone | - | not probed |
| viewport-fit, env(safe-area-inset-*) | no | index.html:5 has neither | see finding C6 | - | not probed |

### 3. Inside a frame it does not control

- **Top window:** never touched (`window.top`, `parent`, `postMessage`, `window.open`: no hits).
- **User gesture:** only sound needs one. Both audio contexts are made and resumed inside the click on TAP TO LAUNCH (`Snd.init`, then `Music.unlock` in `start`), before any wait.
- **Storage:** all six uses are guarded. The flight recorder asks the viewer for its store (`window.claude.use`) and drops its records if there is none.
- **Loading:** `fetch`, and pictures sent to WebGL, need the frame to count as the same origin as its files (or the files to allow it). A sandboxed frame without that would end in CANNOT START. Whether the viewer does this cannot be read here.
- **Start:** if the viewer offers `claude.hot.ready`, the game boots only when it calls back (game.js:1963). There is no time limit.
- **Fullscreen, orientation, wake lock:** none is asked for, so no permission can be refused. The screen may dim only if the player stops touching it.
- **Focus and keyboard:** keys need the frame to have focus, but a phone does not need keys. There is no `blur` handler, so an overlay that leaves the page visible does not pause the game.
- **Address:** every setting read from `location.hash` has a default; with no hash the plain game starts. The address is written once (index.html:111, `history.replaceState`), only if it held `view=`. It is not in a try: if refused, that first tap does nothing and the second works.
- **Reload:** `location.reload()` is used only after a lost graphics context (finding C3).
- **Viewport tag:** a viewport tag inside a frame has no effect, so `user-scalable=no` cannot be relied on. `touch-action:none` does that work.
- **Timing:** see finding C1.

### 4. Findings, worst first

Nothing was found that fails on an iPhone for certain.

- C1. **may fail on an iPhone (read in the code, not shown in a browser)**: engine.js:854, `pacer`, `step`. WebKit slows requestAnimationFrame to about 30 a second in a cross-origin frame until the player has touched it, and in Low Power Mode. The pacer measures the refresh time T once, over 40 frames, normally on the title screen, and never again. If that gives T = 33 ms, a flight frame counts as late only above 48 ms. After the first tap the screen runs at 60, but a flight that then drops to 25-30 frames a second is not seen as late, and the one step down in size never comes. Frames of 16.7 ms also lose the smoothing of the clock (game speed stays right). Change: measure T again in the first 40 frames of each flight, or lower T whenever the median frame is clearly shorter.
- C2. **may fail on an iPhone (read in the code, not shown in a browser)**: music.js, `unlock` and `pause`; game.js:1848. iOS can interrupt sound (a call, Siri, an alarm) without hiding the page. Effects are resumed on the next touch of the canvas (`Snd.resume`); the music's separate context is resumed only by a pause and resume or a new flight, so music may stay silent for the rest of the flight. Change: also resume the music context on that touch when the game is not paused, or listen for `statechange`.
- C3. **may fail on an iPhone (read in the code, not shown in a browser)**: game.js:1927-1932. iOS may take the graphics context from a page in the background. The code handles this well: it prevents the default, pauses, rebuilds everything, and after 6 s offers RELOAD. Two gaps: (a) that button is on the pause panel, so after a loss on the title or end screen the picture just stands still with no message; (b) `location.reload()` may be blocked or give a blank page in a viewer's frame. Change: show the message on whichever panel is up, and try the rebuild on a fresh canvas before reloading.
- C4. **may fail on an iPhone (read in the code, not shown in a browser)**: music.js, `preload`. Decoded tracks are kept. Each file is about 38 s of stereo, roughly 14 MB decoded, and there are eight: about 115 MB if all four tracks are heard. With the graphics memory this could bring a phone's web view nearer its memory limit, where iOS reloads the page. Change: drop a track's decoded buffers once it has faded out.
- C5. **differs but harmless**: sound and the silent switch. The code does nothing about it: no `navigator.audioSession`, no media element. Web Audio normally follows the switch, so the game is probably silent with it on. Change only if sound is wanted then.
- C6. **differs but harmless**: index.html:5 and `.btn` (index.html:18). No safe-area insets are used. This is right if the viewer keeps the frame clear of the notch and home bar; if the frame runs to the screen's edges, the pause button (14 px from the top) and the lowest gauges could sit under them. Change: add `env(safe-area-inset-*)` to the button; the HUD is drawn on a canvas and would need the values passed in.
- C7. **differs but harmless**: game.js:1858-1859. iOS may send a click to a button when the finger landed just beside it. The code accepts a click only if the press began on that same button, so such a near miss does nothing. Buttons are 44 px or more.
- C8. **differs but harmless**: game.js:1882, `visibilitychange`. Hiding the page pauses a flight and suspends the effects, but on the title and end screens `pause` returns early, so the music context is left to iOS. The next start resumes it.
- C9. **differs but harmless**: canvas `letterSpacing` (game.js:1702): tighter HUD letters where it is missing.
- C10. **not a fault**: float targets, multisampling, anisotropy, NaN guards, storage, audio start, pointer and touch handling, prefixes, picture and sound formats: each is supported on iOS 16 or has a fall-back, as in the tables.

### 5. Not read or not judged

- `sfx.js` (not loaded). The game files were searched by pattern and read around the hits, not line by line; the shaders' arithmetic was not reviewed.
- The viewer itself: whether its frame is cross-origin or sandboxed, its insets, whether its own gestures (a sheet pulled down, an edge swipe) take touches from the game, whether it allows a reload. `pointercancel` is handled, so a stolen touch lifts the finger cleanly.
- Real iPhone graphics: shader compile time, speed, heat, true memory use and limits, and which sample counts are offered.
- How a given iOS version behaves after a sound interruption, and with the silent switch.

### 6. The probe's raw answers (this WebKit on the plain page; the script writes them again as features.json in its --out folder)

```
typeof requestIdleCallback: undefined
typeof navigator.vibrate: undefined
typeof screen.orientation: object
typeof screen.orientation.lock: undefined
typeof OffscreenCanvas: function
typeof structuredClone: function
typeof Array.prototype.at: function
typeof Array.prototype.findLast: function
typeof Array.prototype.toSorted: function
typeof Array.prototype.toReversed: function
typeof Array.prototype.with: function
typeof Object.groupBy: function
typeof AudioWorklet: function
'audioWorklet' in BaseAudioContext.prototype: true
typeof navigator.audioSession: undefined
typeof webkitAudioContext: undefined
typeof AudioContext: function
typeof PointerEvent: function
typeof TouchEvent: function
'ontouchstart' in window: true
navigator.maxTouchPoints: 0
typeof Element.prototype.setPointerCapture: function
typeof visualViewport: object
typeof navigator.wakeLock: object
typeof createImageBitmap: function
typeof documentElement.requestFullscreen: undefined
typeof documentElement.webkitRequestFullscreen: undefined
document.fullscreenEnabled: undefined
new RegExp('(?<=a)b'): constructs
new RegExp('a','v'): constructs
module with top-level await: loads
localStorage set and get: works
CSS.supports backdrop-filter: blur(2px): true
CSS.supports -webkit-backdrop-filter: blur(2px): true
CSS.supports user-select: none: true
CSS.supports -webkit-user-select: none: true
CSS.supports touch-action: none: true
CSS.supports height: 100dvh: true
CSS.supports height: 100svh: true
CSS.supports color: color-mix(in srgb, red, blue): true
CSS.supports text-wrap: balance: true
CSS.supports inset: 0: true
CSS.supports aspect-ratio: 1/1: true
CSS.supports selector(:has(a)): true
user agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1
browser version (Playwright): 26.6
```

## D. Beside Chrome

Same address (`#q=high&mp=.84`, the default level and starting size held still; picture 708x1187), same viewport and scale,
same seed (8) and moments, stepped with `__simSkip` and 30 drawn frames before each. Sheet: `webkit_vs_chrome.jpg`
(WebKit above, Chrome below). Stills: `*_webkit.jpg`.

| moment | 4 s | 12 s | 23 s | 40 s | end panel |
|---|---|---|---|---|---|
| mean pixel difference (0-255) | 4.15 | 3.41 | 3.23 | 3.42 | 3.02 |

To the eye: nothing missing, black, wrongly coloured, upside down, cut off or misplaced. WebKit is about 0.6 of 255 brighter on
average. The script fails a pair above 12.

## Not checked
Speed, memory, heat, sound you can hear, the silent switch, touch feel, a real touch drag or two fingers, a real hide or app
switch, a lost WebGL context, running inside the Claude app's viewer (a frame, its storage and gesture rules), any real iPhone.
