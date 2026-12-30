# post.js: picture finishing for any WebGL2 game

Draw your scene into its target; it does the rest. See `demo.html`.

1. `<script src="post.js"></script>` (or paste it in).
2. `const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false});`
3. `const post=Post.create(gl,{near:2,onRestored:()=>makeMyThings()}); post.resize(cssW,cssH);`
4. Build shaders with `post.program(vs,fs)`. Start fragment shaders with `Post.GLSL.HEAD`; end them `o=keep(vec4(colour, near*gl_FragCoord.w));`
5. Each frame: shadow maps first, then
   `if(post.begin()){ drawScene(); post.end({view,proj,eye,time}); }`
6. Optional: `post.pacer()` picks level and size. Give it your own `cost`; the default is Peregrine's.

**What the scene writes.** Colour: linear light, not gamma; 1 is about white. Alpha: `near` divided by depth along the view, up to 1; 0 means keep sharp (sky, whatever travels with the camera). Blended things must leave alpha alone (`blendFuncSeparate(..,ZERO,ONE)`). No such alpha? Pass no `view`: no blur, all else works. Turning the camera gives no blur, only travel.

| Part (`#off=` name) | Does | Apple M2 at phone size, ms |
|---|---|---|
| `hdr` | float target; else 8-bit, almost no glow |0.76 |
| `msaa` | 4 samples |1.07 |
| `edge` | cheap filter when `msaa` is off |0.05 |
| `blur` | streaks from travel |0.19 |
| `glow` | light round bright things |0.40 |
| `tone` | film curve |0.16 |
| `grade`, `grain`, `lens` | contrast, noise, dark corners |0.11, 0.15, 0.08 |
| `guard` | stops bad numbers |not measured apart |

Measured 2026-12-29 by the Peregrine chat with `demo.html#bench`: an Apple M2 drawing 623 by 1348, the chip's own timer, each part as the whole frame less the frame without it. The whole demo frame is 1.93 ms. **Phone numbers are not measured**; Peregrine's guess for a phone is two and a half times these.

**Also here:** `post.surroundings({sky})` bakes light from your `vec3 look(vec3 d)`; `GLSL.ENV_LOOK` reads it. `post.shadows()` with `GLSL.SHADOW`: true shadows of four moving solids.

**Stays in Peregrine:** its Moon sky, canyon light and creases, rock shadows: they read its level data.

**Not here:** anti-aliasing over time. It needs last frame's picture, the camera's sub-pixel shift, and each moving thing's motion. Peregrine's rough trial trailed the ship.

**Traps**
- Float targets need an extension; ask again after a lost context (done here).
- Sample counts vary: with only 4 and 8 offered, `medium` gets the edge filter.
- `pow` of a negative is NaN on Apple chips; glow spreads it into a black block. Clamp; use `keep()`.
- Samplers default to low precision: `HEAD` sets highp.
- Lights over about 10 times white glow square.
