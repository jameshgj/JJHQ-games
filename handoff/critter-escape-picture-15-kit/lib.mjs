// The kit's lib.mjs for Level 15: the tests' library, playing the level's own solution, and shots.
export * from '/home/claude/work/critter/tests/lib/messy_common.mjs';
import * as C from '/home/claude/work/critter/tests/lib/messy_common.mjs';
// play (jobs of the level's solution given the moment they are due) until cond (an expression of G, L) is true
export const play = (p, cond, max = 120, inc = 1 / 30) => p.evaluate((src, max, inc) => {
  const G = window.__demo, f = new Function('G', 'L', 'return (' + src + ')');
  for (let t = 0; t <= max; t += inc) {
    const L = G.lems.filter((b) => b.alive);
    if (f(G, L)) return true;
    if (G.over) return false;
    for (const s of window.__sol) {
      if (window.__done[s.key]) continue;
      const b = L.find((x) => x.state !== 'dead' && s.when(x, G));
      if (b) { G.job = s.job; if (window.__give(b, s.job)) window.__done[s.key] = true; G.job = null; }
    }
    window.__qaStep(inc);
  }
  return false;
}, cond, max, inc);
// a screenshot of a box given in level units, or of the whole screen
export async function shot(p, path, box) {
  if (!box) return p.screenshot({path});
  const S = await C.snap(p), k = S.view.z / S.view.dpr;
  return p.screenshot({path, clip: {x: S.view.left + (box[0] - S.view.x0) * k, y: S.view.top + (box[1] - S.view.y0) * k, width: box[2] * k, height: box[3] * k}});
}
export const zoomTo = async (p, x, y, z) => { await p.evaluate((x, y, z) => { const G = window.__demo; G.zoomed = true; G.camHold = 1e9; G.intro = null; G.cam = {x, y, z}; G.camTo = {x, y, z}; }, x, y, z); await C.step(p, 0); };
