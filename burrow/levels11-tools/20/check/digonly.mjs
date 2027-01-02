// "The lift": one digs at the foot of the snow bank; whoever drops into the hole while it is being dug rides down with the digger and is set down
// from the last room's roof, 64 up, instead of falling 180. Every moment of 60 s, every walker near the bank. Guard first in the run, one Guard before
// the deep drop, one Dig: Tunnel, Slant still in the tray. Prints the best and how often 8 or more get home.
import * as L from './lib.mjs';
const root = L.carry(L.createGame(L.level, L.cells), L.scoutFirst(), {stopWhen: (s) => s.lems.some((b) => b.state === 'walk' && b.dir < 0 && b.y > 595 && b.x < 290)}).state;
const s = L.clone(root); s.stuckCheck = Infinity; const res = {}, hist = {}; let n = 0, best = null, refused = 0; const t0 = Date.now();
for (let k = 0; k < 60 * 30; k++) {
  if (k % 3 === 0) for (const b of s.lems) if (b.state === 'walk' && b.y > 560 && b.y < 603 && b.x > 236 && b.x < 285) {
    const c = L.clone(s); if (!L.give(c, c.lems[b.id], 'dig')) { refused++; continue; } n++;
    const from = Math.round(b.x * 10) / 10 + ',' + Math.round(b.y) + (b.dir > 0 ? 'R' : 'L');
    c.stuckCheck = Infinity; let quiet = 0, h = 0; while (!c.over && c.time < 200 && quiet < 25) { L.step(c, 1 / 30); if (c.home + c.lems.filter((l) => l.alive && l.y > 790).length !== h) { h = c.home + c.lems.filter((l) => l.alive && l.y > 790).length; quiet = 0; } else quiet += 1 / 30; }
    hist[c.home] = (hist[c.home] || 0) + 1; if (!best || c.home > best.home) best = {home: c.home, lost: c.lost, t: +s.time.toFixed(2), id: b.id, from};
    (res[Math.floor(b.x / 4) * 4] ||= []).push(c.home);
  }
  L.step(s, 1 / 30);
}
console.log('digs tried', n, 'refused', refused, 'home counts', JSON.stringify(hist), 'best', JSON.stringify(best), (Date.now() - t0) / 1000, 's');
for (const [x, v] of Object.entries(res)) console.log('x', x, 'n', v.length, 'max', Math.max(...v), '8+:', v.filter((h) => h >= 8).length);
