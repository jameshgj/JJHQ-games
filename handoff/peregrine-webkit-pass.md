# Peregrine: webkit-pass
NOT READY
All four parts were run and written up, but the job passed the brief's line of 300,000 tokens, so it stops here as the brief says: no second helper has checked the work.

Taken from the queue on 2027-01-01 at 00:00 UTC by the hourly task's worker chat; handed back at about 00:55 UTC.
Branch `work/peregrine-webkit-pass`, cut from the head of `peregrine-td`: commit `6a7092c429aeb75c2a23eec92121440c4c80200a`. The queue line names the battles build as head `1d9b303`; the branch had moved on, and the brief says to cut from its head, so that is the build tested.
The whole report is `peregrine/playtests/2026-12-31-webkit/report.md`.

**This is Playwright's WebKit 26.6 on Linux, not an iPhone.** Nothing here speaks for the phone's speed, memory, speaker or touch feel.

## Done
- A. The plain page starts in WebKit. WebGL2 came headless: no virtual display, nothing installed.
- B. A whole flight, real taps on START, FLY AGAIN, pause and RESUME, a drag, a change of size, the parked `#chase` game.
- C. The code read for iPhones on iOS 16 or later: all 28 items of the brief's list, each with the running WebKit's own answer.
- D. Five moments beside Chrome on one sheet, with the pixel differences.
- `peregrine/tests/webkit_pass.py` (with its checks in `webkit_parts.py` beside it) runs A, B and D again. It takes about 6.5 minutes.

## Not done
- **The check by an Opus helper of what the Sonnet helper built.** Not started: see the token count below. This is what stands between this note and READY.
- A real one-finger drag. Playwright has no touch drag for WebKit, so a mouse pointer drag was sent, and the check line says so. The ship followed it exactly, but the page's touch-only branches for a drag were not exercised.
- A real hide and show. This WebKit leaves the page "visible" with another tab in front. A made-up `visibilitychange` event was used, and is labelled so.
- The flight with seed 1, as the brief names it: that flight is lost (finding 6). Seed 8 was flown.

## Checked (what, how, by whom, the numbers)
**The run (A, B, D)**, by the Sonnet helper's script: **61 ok, 1 FAIL, 393 s** (`run.log`).
**Run again by the worker** (which built none of it), from a clean clone of this branch after the setup line: **61 ok, 1 FAIL, 390 s**, exit 1, the same failing check with the same number, the same five pixel differences.
- 24 shaders and 12 programs, none failed. Every framebuffer drawn into was complete. No GL error on the title, in flight or in the stills. No page error and no console message in WebKit.
- `WebGL 2.0`, GLSL ES 3.00, largest texture 16384. The extensions the code asks for are all there: `EXT_color_buffer_float`, `EXT_color_buffer_half_float`, `EXT_texture_filter_anisotropic`, `WEBGL_debug_renderer_info`.
- Sound: no audio context before START; `suspended` just after the real tap; `running` 1.5 s later.
- Beside Chrome, mean pixel difference of 255 at 4 s, 12 s, 23 s, 40 s and the end panel: 4.15, 3.41, 3.23, 3.42, 3.02. The sheet was looked at by the helper and by the worker: the five pairs show the same scene, score, ship, craft and panels; nothing missing, black, wrongly coloured, upside down, cut off or misplaced.

**The reading (C)**, by an Opus helper: the four files searched by pattern and read around each hit, not line by line. 8 of the 28 items are used (array `at`, `webkitAudioContext`, `user-select`, `touch-action`, `inset`, pointer and touch events, `setPointerCapture`, `localStorage`); all six uses of `localStorage` are inside try/catch. `sfx.js` is loaded by nothing and was not read. The iOS version numbers come from what the helper knows, not from a reference; the worker read them over and they agree with what it knows; none was looked up.

**The branch**, by the worker: since `6a7092c` only these paths changed: this note, the two test files, the playtests folder. No game file, no existing test. The folder is 1.3 MB, the sheet 0.54 MB. No commit message holds a link to a chat.

### Every finding, worst first
1. **fails in this WebKit (may or may not on an iPhone).** Turning the phone in flight (to 844x390) leaves a black picture behind the pause panel until RESUME. The page did draw; this engine did not put that frame on screen. `game.js`, `loop()`, about line 1903. Change: after that `draw()`, draw once more two frames later (the helper tried it on a scratch copy and the picture showed). This is the one FAIL, in both runs.
2. **may fail on an iPhone (read in the code, not shown in a browser).** `engine.js:854`, `pacer`: the screen's refresh time is measured once, usually on the title. If WebKit is holding the frame to 30 a second then, a later flight at 25 to 30 frames a second is not seen as late and the picture never steps down in size. (C1)
3. **may fail on an iPhone (read, not shown).** `music.js`, `unlock` and `pause`; `game.js:1848`: after a call or Siri that does not hide the page, the music may stay silent until a pause and resume or a new flight. (C2)
4. **may fail on an iPhone (read, not shown).** `game.js:1927-1932`: a graphics context lost on the title or end screen shows no message, and `location.reload()` may not work in the viewer. (C3)
5. **may fail on an iPhone (read, not shown).** `music.js`, `preload`: decoded tracks are kept, about 115 MB if all four are heard (the helper's estimate, not measured). (C4)
6. **not a fault of the engine (the same in Chrome), but for the builder.** `__flyTop(63,'casual',1)` no longer survives: lost at 31.5 s at 393x659 ("you flew into the heavy") and at 29.1 s at 390x844. Of 12 seeds at 393x659 only seed 8 survived; none of the 12 at 390x844. The script tries seed 1 first, so it will go back to it by itself when it survives again.
7. **differs but harmless (test side).** WebKit's screenshot can show an old picture of the game after many `__draw()` calls in one script task. The script draws once more before each shot. It may be the same thing as finding 1.
8. **differs but harmless** (read): nothing is done about the silent switch (C5); no safe-area insets (C6); a tap just beside a button is ignored (C7); hiding the page on the title or end screen leaves the music to iOS (C8); canvas `letterSpacing` may be missing (C9).
9. **not a fault.** The page dropped itself to `low` quality on this machine (no graphics chip). This WebKit has no `webkitAudioContext`, `requestIdleCallback`, `navigator.vibrate`, `screen.orientation.lock`, `navigator.audioSession` or fullscreen request, and says 0 touch points: the game depends on none of them. Float targets, multisampling, storage, audio start, prefixes and file formats each have a fall-back or are there on iOS 16 (C10).

Marks: the brief gives four. Findings 2 to 5 fit none of them without claiming more than is known, so they carry a fifth, "may fail on an iPhone (read in the code, not shown in a browser)".

## Not checked
- Nobody but the helper that wrote it has read the script or tried to make a check fail on purpose. An `ok` line is that helper's word for what it measured.
- Part C's statements were not set against the code by a second reader, and its findings were not tried in a browser.
- What the report says the engine does with a framebuffer that is not complete was read, not provoked.
- Finding 6: the worker's second run gave the same line for seeds 1 and 8 at 393x659; the other ten seeds, and 390x844, were tried by the helper only.
- What this engine on Linux cannot tell about the phone: speed, memory, heat, battery, sound you can hear, the silent switch, touch feel, a real touch drag, two fingers, a real hide or a switch of apps, a lost graphics context, the Claude app's viewer (its frame, storage and gesture rules), any real iPhone or iOS version. This WebKit calls itself 26.6, far newer than iOS 16, so "it is here" does not show an iOS 16 phone has it.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
- Merge these files only (the branch is cut from `peregrine-td`, not `studio`): `peregrine/tests/webkit_pass.py`, `peregrine/tests/webkit_parts.py`, `peregrine/playtests/2026-12-31-webkit/` (`report.md`, `run.log`, five stills, the sheet), `handoff/peregrine-webkit-pass.md`.
- By eye: `peregrine/playtests/2026-12-31-webkit/webkit_vs_chrome.jpg` (WebKit above, Chrome below).
- Run again, after `bash toolkit/setup.sh --no-blender --no-assets --webkit` and `bash peregrine/setup.sh`: `python3 peregrine/tests/webkit_pass.py peregrine/game [--out DIR]` (`--only a,b,stills,d` for some parts). It exits 1 today because of finding 1; with that mended it should print 62 ok.
- To make this READY: have someone who did not write it read `webkit_parts.py` and break one check on purpose, and set three or four rows of part C against the code.
- Tokens, by the tool's own count: the Sonnet helper 141,034, the Opus helper 124,062, together 265,096, before a second short turn of the Opus helper and the worker's own reading and writing, which the tool does not show. Two helpers at once cost far more than the brief's 150,000.
- The Opus helper's file was lost once (the other helper emptied the output folder they shared) and was written again by the same helper in the same words.

Decided on the way:
- The two setup scripts are only on `studio`, so they were run there (both READY) before the switch to this branch.
- The cloud machine sets `PLAYWRIGHT_BROWSERS_PATH` to a folder with no WebKit; the script then uses the studio's, `/home/claude/work/out/webkit/browsers`.
- Part A ran on the plain page. The stills were drawn at `#q=high&mp=.84`, the page's default level held still (picture 708x1187), with the same address, size, seed and moments in Chrome.
- The probe's answers are in the report (section C, part 6), not in a file of their own: the brief names only the report, the log and pictures for that folder.
- No pull request was opened and nothing was published: the branch and this note are the hand-back.
- The task's prompt has the queue on the branch `peregrine-queue` and the worker writing `done` there; `WORKERS.md` says otherwise. The prompt was followed.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None. WebGL2 came headless, so `xvfb` was not needed. WebKit itself came from the studio's own setup line.
