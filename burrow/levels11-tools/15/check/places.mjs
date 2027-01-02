// Claim 3: every job at every place a walker can stand on the untouched ground, both ways. Walkers go by the engine in steps of 1/600 s.
import {fresh, clone, drop, R, level, NEW} from './lib.mjs';
const s0 = fresh(); R.step(s0, 0.61);                     // one lemming is out
const spans = {};
function note(where, job, dir, x, res) {
  const k = `${where} | ${job} | ${dir > 0 ? 'right' : 'left'}`; const L = (spans[k] ??= []);
  const last = L[L.length - 1];
  if (last && last.res === res && Math.abs(last.b - x) < 0.3) last.b = x; else L.push({a: x, b: x, res});
}
// surfaces: start x, y, the way it walks, where it stops
const walks = NEW ? [
  ['hill', 198.01, 330, -1, (b) => b.x < 70], ['bank', 29.5, 322, -1, (b) => b.x < 4.2], ['hill right of burrow and chute 1', 198.01, 330, 1, (b) => b.x > 318], ['shore', 318.01, 400, 1, (b) => b.x > 378.5 || b.y > 404],
  ['island', 423.3, 400, 1, (b) => b.x > 445], ['chute 2 down to the wall', 461.5, 502, -1, (b) => b.x < 302.3], ['door side', 301.5, 575, -1, (b) => b.x < 154], ['hollow', 215, 420, 1, (b) => b.x > 318],
  ['chute 1 and hill, from the shore, going left', 330, 400, -1, (b) => b.x < 198]] : [
  ['hill', 198.01, 330, -1, (b) => b.x < 54], ['hill right of burrow and chute 1', 198.01, 330, 1, (b) => b.x > 318], ['shore', 318.01, 400, 1, (b) => b.x > 383.5 || b.y > 404],
  ['island', 423.3, 400, 1, (b) => b.x > 445], ['chute 2', 461.5, 502, -1, (b) => b.x < 330], ['cellar right', 329.99, 575, -1, (b) => b.x < 270], ['gap', 268, 603, -1, (b) => b.x < 233],
  ['cellar left', 231.9, 575, -1, (b) => b.x < 126], ['hollow', 215, 420, 1, (b) => b.x > 318],
  ['chute 1 and hill, from the shore, going left', 330, 400, -1, (b) => b.x < 198], ['chute 2, going right', 300, 575, 1, (b) => b.x > 460]];
for (const [name, x, y, dir, stop] of walks) {
  let s = clone(s0); const b = s.lems[0]; Object.assign(b, {x, y, dir, state: 'walk', turn: 0, land: 0}); let n = 0;
  // settle on the ground
  while (!R.isSolid(s, b.x, b.y + 0.5) && b.y < 700) b.y++; while (R.isSolid(s, b.x, b.y - 0.5)) b.y--;
  while (!stop(b) && n++ < 20000) {
    for (const d of [1, -1]) for (const job of ['build', 'dig', 'tunnel']) {
      const c = s; const keep = b.dir; b.dir = d;
      const before = {...b}; const counts = {...s.counts}, lj = s.lastJob, ba = s.busyAt;
      const ok = R.give(s, b, job);
      note(name, job, d, +b.x.toFixed(2), ok ? (b.aim ? 'TAKEN, walks to ' + b.aim.x.toFixed(1) : 'TAKEN') : s.refusal.code);
      Object.assign(b, before, {aim: null}); Object.assign(s.counts, counts); s.lastJob = lj; s.busyAt = ba; b.dir = keep;
    }
    const d0 = b.dir; R.step(s, 1 / 600); if (b.state !== 'walk' || b.dir !== d0) { console.log('   ', name, 'walk ends', b.state, b.x.toFixed(2), b.y.toFixed(1), 'dir', b.dir); break; }
  }
  drop(s);
}
// merge 'walks to' spans
for (const [k, L] of Object.entries(spans)) {
  const out = []; for (const r of L) { const res = r.res.replace(/walks to .*/, 'walks to a spot near by'); const l = out[out.length - 1]; if (l && l.res === res) l.b = r.b; else out.push({a: r.a, b: r.b, res}); }
  console.log(k.padEnd(60), out.map((r) => `${r.a}..${r.b} ${r.res}`).join('; '));
}
