// Claim 2: what the page draws while the sheets of coats 2 to 9 are downloaded but not yet decoded, and at the moment they come. node coats_late.mjs LEVEL [pack]
import fs from 'node:fs'; import * as L from './lib.mjs';
const level = process.argv[2] ?? 'dig-down', pack = process.argv[3] ?? L.PACK, tag = process.argv[4] ?? 'real';
const HOLD = () => {
  window.__held = []; window.__asked = 0; window.__down = 0; const real = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () { const m = /lem_([2-9])\.webp/.exec(this.src), d = real.call(this); if (!m) return d; window.__asked++; return d.then(() => { window.__down++; return window.__letGo ? null : new Promise((ok) => window.__held.push(ok)); }); };
  window.__release = () => { window.__letGo = true; window.__held.splice(0).forEach((f) => f()); };
  const P = CanvasRenderingContext2D.prototype, di = P.drawImage; window.__draws = [];
  P.drawImage = function (img, ...a) {       // every cell of a coat sheet drawn anywhere: which sheet, where its feet land, how big (device pixels)
    const s = /(lem(?:_\d)?)\.webp/.exec(img.src ?? ''); if (s && a.length >= 8 && window.__draws) { const m = this.getTransform(), [, , , , x, y, w, h] = a; window.__draws.push({on: this.canvas.id || this.canvas.className || 'canvas', sheet: s[1], ww: img.naturalWidth, x: m.a * (x + w / 2) + m.c * (y + h * 0.86) + m.e, y: m.b * (x + w / 2) + m.d * (y + h * 0.86) + m.f, w: Math.hypot(m.a, m.b) * w, h: Math.hypot(m.c, m.d) * h, alpha: this.globalAlpha}); }
    return di.call(this, img, ...a); };
};
const b = await L.launch(), p = await L.phone(b, 360, 640, (await L.serve(pack)) + '?qa=1&level=' + level, {before: [HOLD]});
await L.playReady(p); await L.tap(p, '#cardA');
const frame = () => p.evaluate(() => { window.__draws = []; window.__qaStep(0); const G = window.__demo, v = G.view, d = window.__draws; window.__draws = null;
  return {t: +G.time.toFixed(2), down: window.__down, held: window.__held.length, coats: G.drawn.coats, leaving: G.drawn.leaving, over: !!G.over, lems: G.lems.filter((l) => l.alive).map((l) => { const c = G.drawn.coats.find((q) => q.id === l.id), fx = (l.x - v.x0) * v.z, fy = (l.y - v.y0) * v.z, mine = d.filter((q) => q.on === 'view' && Math.abs(q.x - fx) < 4 * v.z && Math.abs(q.y - fy) < 7 * v.z), k = 0.96 + 0.06 * l.lane;
    return {id: l.id, state: l.state, x: +l.x.toFixed(1), coat: c?.coat, little: c?.little, sheet: mine.map((q) => q.sheet).join('+'), size: mine.length ? +(mine[0].w / v.z / 55 / k).toFixed(3) : null, css: [(fx / v.dpr), (fy / v.dpr)]}; })}; });
const step = (s) => p.evaluate((s) => window.__qaStep(s), s);
const shot = (n) => p.screenshot({path: L.HERE + '/coats_' + tag + '_' + level + '_' + n + '.png'});
await p.waitForFunction('window.__down >= 8', {timeout: 60000});
// until six or more are out, and no two closer than 12 units, so that each can be seen
let f; for (let k = 0; k < 400; k++) { await step(0.1); f = await frame(); const w = f.lems.filter((l) => ['walk', 'fall', 'dig'].includes(l.state)); if (w.length >= 6 && w.filter((l) => l.little).length >= 2 && w.every((a) => w.every((z) => a === z || Math.abs(a.x - z.x) > 11))) break; }
const say = (n, f) => console.log(n + ': t ' + f.t + ', sheets downloaded and decoded by the browser ' + f.down + ', still held back ' + f.held + '\n   ' + f.lems.map((l) => '#' + l.id + ' ' + l.state + ' coat ' + l.coat + (l.little ? ' little' : '') + ', drawn from ' + (l.sheet || 'NOTHING') + ' at ' + l.size).join('\n   '));
say('HELD', f); const held = f; await shot('1_held');
await p.evaluate(() => window.__release()); await L.wait(300);
f = await frame(); say('ARRIVED, the same instant', f); await shot('2_arrived');
for (const l of f.lems) { const o = held.lems.find((z) => z.id === l.id); if (o.size !== l.size || o.little !== l.little) console.log('!! #' + l.id + ' CHANGED SIZE ' + o.size + ' -> ' + l.size + ', little ' + o.little + ' -> ' + l.little); }
fs.writeFileSync(L.HERE + '/coats_' + tag + '_' + level + '.json', JSON.stringify({held, arrived: f}));
await p.shut();
// a whole game with the sheets held back to the very end: the door and the row on the end card
const q = await L.phone(b, 360, 640, (await L.serve(pack)) + '?qa=1&level=' + level, {before: [HOLD]});
await L.playReady(q); await L.tap(q, '#cardA'); await L.solution(q, level);
const r = await q.evaluate((DUE) => { const G = window.__demo, used = [], sizes = {}; window.__due = null; return null; }, L.DUE);
const used = []; let door = null;
for (let k = 0; k < 3000; k++) {
  const d = await q.evaluate((used, DUE) => { const G = window.__demo; for (let i = 0; i < 20; i++) { if (G.over) return {over: true}; const x = eval(DUE)(used); if (x) return x; window.__qaStep(0.05); if (!window.__door && G.drawn.leaving.length && G.drawn.coats.some((c) => G.drawn.leaving.includes(c.id) && c.little) && Object.values(G.drawn.leaveStage).includes('wave')) { window.__door = true; return {door: true}; } } return null; }, used, L.DUE);
  if (!d) continue; if (d.over) break;
  if (d.door) { door = await q.evaluate(() => ({leaving: window.__demo.drawn.leaving, stage: window.__demo.drawn.leaveStage, coats: window.__demo.drawn.coats})); await q.screenshot({path: L.HERE + '/coats_' + tag + '_' + level + '_3_door_held.png'}); continue; }
  if (d.done) { used.push(d.done); continue; }
  const n = d.release ? 2 : 1; if (!d.release && (await L.state(q)).job !== d.job) { await L.tap(q, L.jobSel(d.job)); }
  for (let i = 0; i < n; i++) { const at = await L.where(q, d.id); await L.tapAt(q, at.x, at.y); await L.wait(40); }
  used.push(d.key);
}
await q.evaluate(() => window.__qaStep(3)); await L.wait(900);
const row = () => q.evaluate(() => { window.__draws = []; window.__qaStep(0.05); const d = window.__draws, G = window.__demo; window.__draws = null; return {over: !!G.over, home: G.home, endRow: G.drawn.endRow, held: window.__held.length, cells: d.filter((x) => x.on !== 'view').map((x) => ({sheet: x.sheet, w: +x.w.toFixed(1)}))}; });
console.log('door while held: ' + JSON.stringify(door)); console.log('end card, held: ' + JSON.stringify(await row())); await q.screenshot({path: L.HERE + '/coats_' + tag + '_' + level + '_4_end_held.png'});
await q.evaluate(() => window.__release()); await L.wait(300); console.log('end card, arrived: ' + JSON.stringify(await row())); await q.screenshot({path: L.HERE + '/coats_' + tag + '_' + level + '_5_end_arrived.png'});
console.log('log ' + JSON.stringify([p.log, q.log])); await b.close();
