# Black block: notes

**Confirmed on an Apple M2.** Ribbons off, or 4-sample edges off: 0 bad pixels; every other switch left them. Cause: `pow(1.-t,1.6)` in the exhaust ribbon. At a multisampled edge t passes 1, the base goes negative, Metal gives NaN, the glow's small copies spread it. Not the mesh shader, as first guessed.

**Undefined or unguarded, now safe (engine.js line)**
- Ribbon (406): pow, t clamped; 3 reversed smoothsteps; 3 normalize.
- Mesh (260): 2 pow squares to products; Schlick clamped; art base; atan; 3 smoothsteps; 4 normalize; N.H.
- Ground (151): 4 smoothsteps, 4 normalize, 3 divisions.
- Rock (310), skin and shadow lookups: 2 pow, 1 smoothstep, 3 normalize, 4 divisions.
- Sky (209): 2 smoothsteps, 2 normalize, pow, division.
- Glow (380): 3 pow, 3 smoothsteps, atan.
- Surroundings (347): 2 sqrt, atan, division.
- Sprite: pow, division. Blur, finish, outline: one each.
- No mod by zero, unclamped acos, or target read while drawn.

**Guards.** `keep()` tests bits, ends every scene shader, and wraps every scene read. Low quality gains one clean copy pass.

**Phone strictness.** The finish pass had no sampler precision (lowp by default); all are highp now. 16-bit float, 8-bit fallback and sample counts are checked; no 32-bit textures; depth pictures use compare mode.

**Pictures (M2).** gpucheck_m2_after_high, medium, low: ship lit, engines glowing, true shadow, no block.

**Not tested.** The iPhone itself; the M2 beyond 3 s of flight; lost graphics context is not handled.

**Reading #gpucheck.** ship and ground are brightness, 0 to 255. Good: ship about 97, darkest similar, bad 0, errors none. Block: ship about 1. Frame rate in a headless run means nothing.
