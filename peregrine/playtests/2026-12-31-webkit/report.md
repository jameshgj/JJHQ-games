# Peregrine, top-down level, in Playwright's WebKit (31 Dec 2026)

Brief: `peregrine/briefs/webkit-pass.md`, parts A, B, D (part C is a separate reading). Game as at commit 6a7092c.
Engine: Playwright WebKit 26.6 on Linux, profile "iPhone 15" (393x659, scale 3, touch). Chrome for Testing 159 for part D.
**This is not an iPhone.** Nothing here speaks for the phone's speed, memory, speaker, silent switch or touch feel.

Run again: `python3 peregrine/tests/webkit_pass.py peregrine/game [--out DIR]` (`--only a,b,stills,d` for some parts).
About 6.5 minutes. Final run: **61 ok, 1 FAIL, 393 s** (`run.log`). WebGL2 came **headless**; no virtual display, nothing installed.

## Findings, worst first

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

## D. Beside Chrome

Same address (`#q=high&mp=.84`, the default level and starting size held still; picture 708x1187), same viewport and scale,
same seed (8) and moments, stepped with `__simSkip` and 30 drawn frames before each. Sheet: `webkit_vs_chrome.jpg`
(WebKit above, Chrome below). Stills: `*_webkit.jpg`.

| moment | 4 s | 12 s | 23 s | 40 s | end panel |
|---|---|---|---|---|---|
| mean pixel difference (0-255) | 4.15 | 3.41 | 3.23 | 3.42 | 3.02 |

To the eye: nothing missing, black, wrongly coloured, upside down, cut off or misplaced. WebKit is about 0.6 of 255 brighter on
average. The script fails a pair above 12.

## For part C
`features.json` holds the probe's answers from this WebKit. Ones worth a look against the code: `requestIdleCallback`,
`navigator.vibrate`, `screen.orientation.lock`, `navigator.audioSession`, `webkitAudioContext` and both fullscreen requests are
`undefined`; `navigator.maxTouchPoints` is 0 although touch is on. These are this build's answers, not an iPhone's.

## Not checked
Speed, memory, heat, sound you can hear, the silent switch, touch feel, a real touch drag or two fingers, a real hide or app
switch, a lost WebGL context, running inside the Claude app's viewer (a frame, its storage and gesture rules), any real iPhone.
