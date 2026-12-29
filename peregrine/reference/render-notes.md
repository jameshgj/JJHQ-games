# Rendering notes
All in `engine.js`; sky baking in `game.js`.

**Stages**
1. Surroundings: `Stages.surroundings`, `ENV_LOOK`; nearby walls from `beside`. Painted metal, petalled nozzles. The Sun is lit directly, not in the map.
2. Edges: 4 samples at high, edge filter elsewhere.
3. Motion blur: distance travels in the picture's alpha, so no depth texture. 9 ms shutter, capped at 3% of height.
4. `drawOutlines`: true shadow on floor, walls and itself. `shadeRect` bakes sky seen; loading went 769 to 1224 ms.
5. `S.atmos`: null on the Moon. Test: `render_air_test.jpg`.
6. Quality.

**Anti-aliasing** (error / crawl against 9x pixels, 8 frames, blur off)
| | skyline | wing |
|---|---|---|
| none | 13.5 / 18.2 | 18.5 / 24.1 |
| edge filter | 11.8 / 15.0 | 17.7 / 24.1 |
| **4 samples** | **10.3 / 13.2** | **16.9 / 22.6** |
| both | 11.5 / 13.8 | 17.7 / 24.0 |

Small wing gains. A rough last-frame prototype was worst (25 / 30): it trailed the ship. Untuned.

**Settings:** `S.quality`, `S.atmos`, `S.blur`, `S.grade`; `#fps`, `#q=low`; `window.__frameMs`.

**Frame ms, software renderer: compares levels only, not phones.** Low 495, medium 799, high 2001; runs vary by a third. Old engine 707.

**For the shared module**
- Self-contained: `Stages` (resolve, motionBlur, bloom, finish, surroundings) and `ENV_LOOK`.
- Inputs: resolve, two framebuffers; motionBlur, colour with near/distance in alpha, camera, movement; bloom, colour; finish, colour, exposure, edge, grade; surroundings, Sun, Earth, ground colour, air.
- Particular to this engine: `beside` and sky occlusion (read the height strip), craft outlines (mesh format), alpha writing (every shader).
- Each alone, ms at high: resolve 19, blur 53, bloom 6, finish 77, surroundings 90 once. Outlines and occlusion not separable from noise.

**Not reached:** pictures (enemies, skull, blocks) are only toned, not relit; no haze on glows; no phone test; auto quality may misread a 30 fps power-saving phone as slow.

**Against the painted target:** its walls are chunky boulders, ours stretched pictures; its hull is darker with finer panels; it has dust behind the engines.

Filmed in the old small canyon.
