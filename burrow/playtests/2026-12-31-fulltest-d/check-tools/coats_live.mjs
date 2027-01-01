// Claim 2 on the running clock (no ?qa=1): every frame from before the sheets are let go until after, the size and the sheet each lemming is drawn with
import * as L from './lib.mjs';
const HOLD = () => { window.__held = []; window.__n = 0; const real = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () { const m = /lem_([2-9])\.webp/.exec(this.src), d = real.call(this); return m ? d.then(() => { window.__n++; return window.__go ? null : new Promise((ok) => window.__held.push(ok)); }) : d; };
  const P = CanvasRenderingContext2D.prototype, di = P.drawImage; window.__d = [];
  P.drawImage = function (img, ...a) { const s = /(lem(?:_\d)?)\.webp/.exec(img.src ?? ''); if (s && a.length >= 8 && this.canvas.id === 'view') { const m = this.getTransform(), [, , , , x, y, w, h] = a; window.__d.push([s[1], m.a * (x + w / 2) + m.c * (y + h * 0.86) + m.e, m.b * (x + w / 2) + m.d * (y + h * 0.86) + m.f, Math.hypot(m.a, m.b) * w]); } return di.call(this, img, ...a); }; };
const b = await L.launch(), p = await L.phone(b, 360, 640, await L.serve(L.PACK), {before: [HOLD]});
await L.playReady(p); await L.tap(p, '#cardA'); await L.opened(p);
await p.waitForFunction(() => window.__demo.time > 9 && window.__n >= 8, {timeout: 60000, polling: 100});
const r = await p.evaluate(() => new Promise((done) => { const out = []; let n = 0, skip = 0; window.__d = []; const f = () => { const G = window.__demo, v = G.view, d = window.__d; window.__d = []; if (d.length) for (const l of G.lems) { if (!l.alive || l.state !== 'walk' || (G.drawn.rising ?? []).includes(l.id)) continue; const fx = (l.x - v.x0) * v.z, fy = (l.y - v.y0) * v.z, near = d.map((q) => [Math.hypot(q[1] - fx, q[2] - fy) / v.z, q]).sort((a, z) => a[0] - z[0]); if (near.length > 1 && near[1][0] < 9) { skip++; continue; } const q = near[0]; out.push([n, l.id, q && q[0] < 4 ? q[1][0] : 'NOTHING', q && q[0] < 4 ? +(q[1][3] / v.z / 55 / (0.96 + 0.06 * l.lane)).toFixed(3) : 0]); } else out.push([n, -1, 'no frame', 0]);
  if (++n === 60) { window.__go = true; window.__held.splice(0).forEach((g) => g()); } if (n < 180) requestAnimationFrame(f); else done({out, skip}); }; requestAnimationFrame(f); }));
const by = {}; for (const [n, id, s, k] of r.out) { const e = by[id] ??= {sheets: [], sizes: [], frames: 0, swap: null}; e.frames++; if (e.sheets.at(-1) !== s) { e.sheets.push(s); if (e.sheets.length > 1) e.swap = n; } if (!e.sizes.includes(k)) e.sizes.push(k); }
for (const [id, e] of Object.entries(by)) console.log('#' + id + ': ' + e.frames + ' frames, drawn from ' + e.sheets.join(' > ') + (e.swap ? ' (from frame ' + e.swap + ', let go at 60)' : '') + ', size ' + e.sizes.join(', '));
console.log('skipped (two on one spot) ' + r.skip + '; log ' + JSON.stringify(p.log)); await b.close();
