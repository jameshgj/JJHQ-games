# Reading a recorded flight

The page writes one document for each flight at `flights/<id>` in the artifact's `db`: from launch, again every 20 seconds, and at the end or when the page is left. The autopilot is not recorded. Without `window.claude`, or with a slow or refusing store, nothing is kept and the game is unaffected. The recorder is a script in `game/index.html`; set `window.__build` before it to name the build. Documents are at most about 36 KB.

## Fields

- `v`, `build`, `at` (UTC), `view` (chase, raised), `ua`, `screen` (`w`, `h` CSS pixels of the page, `sw`, `sh` of the device, `dpr`), `chip` (Safari only says "Apple GPU").
- `end`: `flying` (no last write came), `left`, `restarted`, `died`, `finished`. `why`: the cause of death as shown.
- `settings`: `level`, `samples`, `blur` (taps), `size` (pixels drawn), `hudDpr`; `slowness` = how many times slower than an Apple M2 the title-screen timing found this device (null: not timed); `refreshMs` = the screen's own interval; `log` = every choice since the page opened (`at` seconds of running time, `why`, `level`, `mp` millions of pixels); `changesInFlight` should be 0 or 1.
- `frames`: `hist` counts frames under each of `edges` (9, 13, 18, 25, 34, 50 ms) and, last, over; `mean`, `p95` (100 = 100 or more); `hitches` = the first 24 frames of 34 ms or more: [seconds, metres along, ms].
- `input.eventsPerSec`: pointer moves a second, averaged over the flight, finger down or not.
- `steady`: root mean square, degrees a second. `rollRateRms` the ship, `rollRateRmsNoEdge` the same without second-finger rolls, `camRollRateRms` the camera.
- `flight`: `seconds`, `reached` (metres), `below5m` (seconds), `score`, `kills` (scouts), `fired`, `landed`; `gates` ([s, `how`: threaded on edge, through not on edge, over, round; `dx` metres from its middle, height, roll]); `events` (`t`, `s`, `x`, `what`, `why`: every damage message, repair, shield hit and the loss of the ship; at most 60, then `eventsDropped`).
- `restored`: times the graphics context was lost and rebuilt.

## The trace

First 40 seconds, or 2,700 frames, 9 bytes a frame, base64 in `trace.data`. `trace.s0` is the place along the level at the first frame.

| byte | meaning |
|---|---|
| 0 | game step, 0.2 ms units |
| 1 | bits: 1 finger down, 2 on edge left, 4 on edge right, 8 firing, 16 fast capsule, 32 alive |
| 2, 3 | thumb right, thumb down: signed, half CSS pixels. Anything over 63 px in a frame carries into the next |
| 4-5, 6-7 | ship x, height above the ground line: signed, low byte first, centimetres |
| 8 | roll: signed, 127 = 180 degrees |

```js
const s = atob(doc.trace.data), i8 = i => (s.charCodeAt(i) << 24) >> 24, i16 = i => ((s.charCodeAt(i) | s.charCodeAt(i + 1) << 8) << 16) >> 16, path = [];
for (let n = 0, t = 0; n < doc.trace.n; n++) { const o = n * 9, dt = s.charCodeAt(o) / 5000, f = s.charCodeAt(o + 1); t += dt;
  path.push({ t, dt, down: !!(f & 1), edge: f & 2 ? -1 : f & 4 ? 1 : 0, dx: i8(o + 2) / 2, dy: i8(o + 3) / 2, x: i16(o + 4) / 100, a: i16(o + 6) / 100, roll: i8(o + 8) / 127 * 180 }); }
```

To replay through the game's own input code: start the flight with `__fly(0, false)`, and for each frame send a `pointermove` moved by `dx`, `dy` (a `pointerdown` where `down` starts, `pointerup` where it ends), then step the game by `dt`. Use the recorded `screen.w` and `screen.h`, because the drag is scaled by the page's width. The world's random numbers differ from the real flight's, so compare the path and the roll, not the fight.
