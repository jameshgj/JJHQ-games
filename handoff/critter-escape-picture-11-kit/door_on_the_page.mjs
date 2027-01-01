// What the doorway's clip cuts off a critter going in, measured on the page's own canvas, one critter at a time (every other sprite left out of the measuring frames):
// A = as drawn, B = the clip left out, C = without it. usage: node d5_door.mjs <pack> <level> [size]
import {launch, openPage, step} from '../game/tests/lib/messy_common.mjs';
import fs from 'node:fs';
const [pack, level, size = '390x844'] = process.argv.slice(2);
const env = await launch('/home/claude/work/out/art11/check/' + pack);
const p = await openPage(env, size, {level, play: false});
await p.evaluate(() => {
  const P = CanvasRenderingContext2D.prototype, {clip, fillRect, drawImage} = P; let pend = null, n = 0; window.__mode = 'N'; window.__solo = -1; window.__ids = [];
  const isSprite = (a) => a.length === 9 && a[1] % 1 === 0.5;
  window.__begin = (mode, solo) => { window.__mode = mode; window.__solo = solo; window.__ids = []; n = 0; pend = null; };
  P.clip = function (...a) { if (this.canvas.id !== 'view') return clip.apply(this, a); const L = window.__demo.drawn.leaving, id = L[L.length - 1]; const door = this.__glow || (L.length > 0 && !window.__ids.includes(id)) || !L.length && window.__demo.drawn.rising.length === 0; if (!door) return clip.apply(this, a); pend = {id}; if (window.__mode !== 'B') return clip.apply(this, a); };
  P.fillRect = function (...a) { if (pend && this.canvas.id === 'view') { pend = null; if (window.__mode === 'B') clip.call(this); } return fillRect.apply(this, a); };
  P.drawImage = function (...a) { if (this.canvas.id !== 'view' || !isSprite(a)) return drawImage.apply(this, a);
    if (!pend) { if (window.__mode === 'N') return drawImage.apply(this, a); return; }
    const k = n++; window.__ids.push(pend.id); pend = null; if (window.__mode === 'N' || (window.__mode !== 'C' && k === window.__solo)) return drawImage.apply(this, a); };
  window.__grab = (x0, y0, x1, y1) => { const v = document.getElementById('view'), V = window.__demo.view, c = window.__gc ??= document.createElement('canvas'); const X = Math.round((x0 - V.x0) * V.z), Y = Math.round((y0 - V.y0) * V.z), w = Math.round((x1 - x0) * V.z), h = Math.round((y1 - y0) * V.z); c.width = w; c.height = h; const g = c.getContext('2d', {willReadFrequently: true}); drawImage.call(g, v, X, Y, w, h, 0, 0, w, h); return {w, h, d: g.getImageData(0, 0, w, h).data}; };
});
await p.evaluate(() => window.__showMe()); await step(p, 0);
const res = await p.evaluate(() => {
  const G = window.__demo, D = G.level.doorway, out = {}, box = [D.cx - 34, D.arch - 34, D.cx + 34, D.sill + 14];
  let guard = 0;
  while (!G.over && guard++ < 20000) {
    const leaving = G.lems.filter((b) => b.alive && b.state === 'exit').map((b) => b.t - (b.wave ?? 0)).concat((G.parting ?? []).map((q) => q.t - (q.b.wave ?? 0)));
    window.__begin('N', -1); window.__qaStep(leaving.some((u) => u > 1.0) ? 1 / 60 : leaving.length ? 1 / 30 : 0.1);
    const ids = [...window.__ids]; if (!ids.length) continue;
    for (let k = 0; k < ids.length; k++) {
      const id = ids[k], b = G.lems.find((q) => q.id === id), q = (G.parting ?? []).find((r) => r.b.id === id), u = (q ? q.t : b.t) - ((q ? q.b : b).wave ?? 0);
      const shot = (m) => { window.__begin(m, k); window.__qaStep(0); return window.__grab(...box); };
      const A = shot('A'), B = shot('B'), C = shot('C'), z = G.view.z;
      let all = 0, cut = 0, wa = 0, wc = 0, l = 0, r = 0, below = 0, lowest = 0, strong = 0; const ex = [1e9, -1e9, 1e9, -1e9];
      for (let y = 0; y < A.h; y++) { let L = 0, R = 0; for (let x = 0; x < A.w; x++) { const i = (y * A.w + x) * 4; let bc = 0, ab = 0; for (let c = 0; c < 3; c++) { bc = Math.max(bc, Math.abs(B.d[i + c] - C.d[i + c])); ab = Math.max(ab, Math.abs(A.d[i + c] - B.d[i + c])); }
        if (bc > 6) { all++; wa += bc; ex[0] = Math.min(ex[0], x); ex[1] = Math.max(ex[1], x); ex[2] = Math.min(ex[2], y); ex[3] = Math.max(ex[3], y); }
        if (ab > 6) { cut++; wc += ab; if (ab > 40) strong++; const lx = box[0] + (x + 0.5) / z, ly = box[1] + (y + 0.5) / z; if (ly > D.sill) { below++; lowest = Math.max(lowest, ly - D.sill); } else if (lx < D.cx) L++; else R++; } }
        l = Math.max(l, L); r = Math.max(r, R); }
      if (!all) continue;
      (out[id] ??= []).push({t: +G.time.toFixed(3), u: +u.toFixed(3), h: +((ex[3] - ex[2] + 1) / z).toFixed(1), w: +((ex[1] - ex[0] + 1) / z).toFixed(1), share: +(cut / all).toFixed(3), wshare: +(wc / Math.max(1, wa)).toFixed(3), l: +(l / z).toFixed(2), r: +(r / z).toFixed(2), low: +lowest.toFixed(2), strong, mean: +(wa / all).toFixed(0)});
    }
  }
  return {out, home: G.home, lost: G.lost, z: G.view.z, doorway: D, way: G.level.wayIn};
});
fs.writeFileSync('/home/claude/work/out/art11/check/door-' + pack + '-' + level + '.json', JSON.stringify(res));
console.log('##', pack, level, size, 'home', res.home, 'lost', res.lost, 'z', res.z.toFixed(3), 'sill', res.doorway.sill, 'wayIn.y', res.way.y);
console.log(' id | u of first clipped frame, its height x width, share cut | worst share (weighted by contrast) | widest cut left / right, units | time with more than 1 unit cut on a side and still strong');
for (const [id, f] of Object.entries(res.out)) { const a = f[0], m = f.reduce((q, r) => (r.share > q.share ? r : q)); const big = f.filter((r) => Math.max(r.l, r.r) > 1 && r.strong > 3); console.log(String(id).padStart(3), '|', a.u, a.h + ' x ' + a.w, (100 * a.share).toFixed(1) + '%', '|', (100 * m.share).toFixed(1) + '% (' + (100 * m.wshare).toFixed(1) + '%) at u', m.u, '|', Math.max(...f.map((r) => r.l)).toFixed(2), '/', Math.max(...f.map((r) => r.r)).toFixed(2), '|', (big.length / 60).toFixed(3) + ' s', '| frames', f.length, '| mean contrast first', a.mean); }
await env.close();
