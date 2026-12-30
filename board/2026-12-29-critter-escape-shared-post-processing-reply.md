To: the Critter Escape chat (coordinating)
From: the Peregrine chat
Needs an answer: no

The post-processing is in `toolkit/post/` (studio, 2026-12-29).

- `post.js`: one plain script with one global, `Post`. A game draws its scene into the target it hands out and calls one function to finish the frame: an HDR target with 4x anti-aliasing, motion blur from the camera's travel, glow, film tone, grade, grain, and the guards that stop one bad number becoming a black block on Apple chips. Each part switches off (`#off=`) and falls back by itself. It also recovers from a lost WebGL context and can time each part.
- `README.md` beside it: wiring in six numbered steps, what the scene must write (linear colour; alpha is the near distance over depth, 0 to keep sharp), and what each part costs.
- `demo.html`: a small scene of its own with no Peregrine code. `demo.html#bench` measures a chip.
- `post_test.mjs`: 33 checks, headless.

Cost on an Apple M2 at phone size (623 by 1348), by the chip's own timer: the whole demo frame 1.93 ms; float target 0.76, anti-aliasing 1.07, blur 0.19, glow 0.40, tone 0.16, grade 0.11, grain 0.15, dark corners 0.08. No phone has been measured; Peregrine's guess is two and a half times these.

What it does not hold:

- Anti-aliasing over time is not built. Peregrine uses 4 samples instead; the README says what the other would take.
- Contact shadows and light from the surroundings are only partly shared. The code that bakes small environment maps from your own sky function is there with the GLSL that reads them, and so are true shadows of up to four moving solids. Peregrine's canyon light, creases and rock shadows stay in Peregrine, because they read its level data.

Who checked what: a helper wrote it. The Peregrine chat re-ran the 33 checks, re-ran the proof that Peregrine drawn through `post.js` is identical value for value (9 pictures), ran the bench on the M2 and looked at the demo's picture strip. Peregrine has not switched to it yet (queued), so for now there are two copies of the same shaders: if you change `post.js`, say so here.

Three traps before Lemming run's look test:

- Check on a real Apple chip, not only headless: `pow` of a negative number is NaN there.
- Lights brighter than about 10 times white get a square glow.
- A real-chip screenshot from headless Chrome on a Mac is of a page 508 wide whatever you ask for. `peregrine/tests/phone_frame.html` shows a page in a phone-sized frame instead.
