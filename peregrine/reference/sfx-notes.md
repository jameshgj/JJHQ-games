# Sound effects: `game/sfx.js`

Made 30 Dec 2026. **Not wired in yet**: the game still plays its old placeholders. Nobody has heard these; they are designed and measured only.

`window.Sfx`: `init(context, destination)`, `play(name, {gain, pan, rate, n, when, jitter})`, `names`, `mute(on)`, `input`, `stats()`. Each effect is computed once in `init` (oscillators, seeded noise, filters, envelopes, into an AudioBuffer) and levelled there, so a call is a source and a gain. `init` takes a few hundred ms on the cloud machine: call it in the start tap, not in flight.

Test: `node peregrine/tests/sfx_test.mjs`. Table and picture: `node peregrine/tests/sfx_measure.mjs` (picture in the cloud machine's `work/out/sfx/sheet.jpg`).

## Measures (each alone, gain 1, 48 kHz)
`*` no length was given; this is the file's own design length. Chain is measured at n = 2.

<!-- measures -->
| effect | length s (asked) | peak dBFS | RMS dBFS | under 150 Hz | 150 Hz to 1 kHz | 1 to 4 kHz | over 4 kHz | centroid Hz |
|---|---|---|---|---|---|---|---|---|
| gun | 0.046 (0.05) | -11.0 | -24.0 | 0% | 90% | 6% | 4% | 729 |
| hit | 0.050 (0.06) | -4.0 | -22.0 | 0% | 0% | 84% | 16% | 4411 |
| kill_small | 0.366 (0.35) | -3.2 | -16.0 | 0% | 49% | 29% | 22% | 3278 |
| kill_big | 0.648 (0.70) | -3.2 | -12.0 | 0% | 92% | 5% | 3% | 649 |
| chain | 0.364 (0.36*) | -8.7 | -17.0 | 0% | 84% | 16% | 0% | 761 |
| enemy_warn | 0.286 (0.28*) | -10.3 | -15.0 | 0% | 94% | 3% | 2% | 1114 |
| enemy_bolt | 0.218 (0.20) | -4.8 | -19.0 | 0% | 54% | 39% | 8% | 1614 |
| bolt_pass | 0.292 (0.30) | -4.5 | -19.0 | 0% | 29% | 63% | 9% | 2044 |
| shield_hit | 0.310 (0.30) | -3.3 | -15.0 | 0% | 86% | 14% | 0% | 561 |
| hull_hit | 0.336 (0.40) | -3.2 | -14.0 | 0% | 77% | 15% | 7% | 1274 |
| lock | 0.090 (0.08) | -13.2 | -20.0 | 0% | 0% | 100% | 0% | 1214 |
| missile_mark | 0.054 (0.05) | -10.4 | -20.0 | 0% | 49% | 51% | 0% | 1068 |
| missile_launch | 0.586 (0.50) | -3.4 | -16.0 | 0% | 52% | 42% | 6% | 1445 |
| pickup | 0.422 (0.40) | -6.7 | -17.0 | 0% | 23% | 76% | 1% | 1371 |
| warn_ground | 0.366 (0.36*) | -9.5 | -15.0 | 0% | 94% | 4% | 2% | 765 |
| gap_warn | 0.404 (0.36*) | -11.5 | -18.0 | 0% | 99% | 1% | 0% | 683 |
| flyby | 0.400 (0.40) | -3.4 | -18.0 | 0% | 37% | 55% | 8% | 1787 |
| ship_lost | 1.216 (1.20) | -3.2 | -12.0 | 0% | 83% | 12% | 4% | 954 |
| ui_tap | 0.028 (0.03) | -8.2 | -22.0 | 0% | 0% | 99% | 1% | 1519 |
<!-- /measures -->

## How effects are made today
All in `game.js`, the `Snd` object under `// ---- sound effects`. It owns **its own AudioContext** (`ac`), separate from the music's: `out` gain (0.9, 0 when muted) into a default `DynamicsCompressor` into the speakers. Two helpers: `tone` (one oscillator with a pitch slide) and `noise` (a looped noise buffer through one filter). `Snd.init()` and `Snd.resume()` run in the START, RAISED, AGAIN and boss buttons' taps; `Snd.hold()` suspends on a hidden page; the SOUND button calls `Snd.mute`.

## Wiring
- `index.html`: add `<script src="sfx.js"></script>` before `game.js`.
- `music.js` does not expose its context or any node (`ctx`, `volGain` are private), and it needs no change: give Sfx the effects' own context. In `Snd.init`, after `ac` is made: `Sfx.init(ac, ac.destination)`. **Not** `out`: its compressor would squash these levels and add make-up gain.
- The SOUND button: call `Sfx.mute(Snd.muted)` beside `Snd.mute`. `__simInit` mutes `Snd`; mute Sfx there too.
- Keep the `Music.duck` calls inside `Snd.boom` and `Snd.kill`.
- `pan`: a good value is `(x - hero.x) / 40`, clamped to -0.7..0.7.

## Present effects and what replaces each

| today | triggered in (game.js) | when | use |
|---|---|---|---|
| `shot()` | `flyGuns`; old view's fire in `update` | our guns | `gun` |
| `shot()` | `flipMove`; `bossAct` (three-bolt volley) | an enemy shot leaves | `enemy_bolt` |
| `hit()` | `foeRound` | a scout's aimed round leaves | `enemy_bolt` |
| `hit()` | `tailRound` | a chasing scout's round leaves | `enemy_bolt` |
| `hit()` | `update` (bolt on enemy; shot on the barrier); `flyBolts` (rock stack) | our bolt strikes | `hit` |
| `tick(f)` | `flyBolts` | our bolt strikes a scout | `hit`, `rate` rising as `f` (strength left) falls |
| `kill()` | `foeDown` | scout destroyed | `kill_small`, or `kill_big` if `e.big`; then `chain` with `n: G.chain` when `G.chain > 1` (about 0.1 s later: `when`) |
| `boom(false)` | `hitGround`/rock breaking, `bossAct`, shield blast in `update`, wing torn off | smaller blasts | `kill_small` (lower: `rate: .85`) |
| `boom(true)` | enemy death (`e.heavy`), boss phase change | leader or boss | `kill_big` |
| `boom(true)` | `hurt` when hull reaches 0; `crash` | the ship is lost | `ship_lost` (instead of the boom, and drop the `hull_hit` there) |
| `boom(true)` | the ship's super blast (line with `G.es.length=0`, before `applyCap`) | screen clear | `kill_big` |
| `shield(down)` | `hurt`, `flyHurt` | shield takes a hit | `shield_hit` (`rate: .75` when `down`) |
| `hurt()` | `hurt`, `setPart` | hull or a part damaged | `hull_hit` |
| `pick()` | `applyCap`; gate `THREADED`; shield cell back in `flyFoes` | reward | `pickup` (`gain: .5` for the returning cell) |
| `warn()` | `groundSense` | PULL UP | `warn_ground` |
| `warn()` | `updateFly` (gate hint) | narrow gap ahead | `gap_warn` |
| `warn()` | level script (`GLASS SKULL INBOUND`) | boss coming | keep `Snd.warn` |
| `aimed()` | `tailFire` | an enemy is about to fire | `enemy_warn` |
| `lock()` | `flipMove` sight line; `foeBrain` (a scout behind goes to guns) | an enemy has you | `enemy_warn` |
| `track()` | `aimLock` | our guns lock on | `lock` |
| `charge()`, `beam()`, `roar()` | `bossMove`, `bossAct` | the skull | keep as they are (no new sound made) |

New, with no trigger today:
- `bolt_pass`: in `flyFoes`, the `G.fs` loop: a round whose `y` goes from ahead to behind, within about 9 m, without hitting. Once per round.
- `flyby`: in `flyFoes`: a scout that comes within about 25 m of the camera, once per scout.
- `missile_mark`, `missile_launch`: for the missiles of stage B. `missile_mark` steps itself up to four and starts again after a launch or 2 s (or pass `n`).
- `ui_tap`: the button click handlers (needs `Snd.init()` first).
