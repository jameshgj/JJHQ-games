// For every row of the sweep that is stuck or lost (but the Guard's: there is one, and that is the level), play the same wrong tap and then what a
// player could still do with what is left in the tray. usage: node wayback.mjs sweep.json
// What is still done: whoever has the glider is the scout (Build, the gallery opened by Slant or, failing that, Dig, then Guard below); a Tunnel for
// whoever is penned once the guard stands; and if all are penned and nobody is ahead: one tunnels with the glider, the next digs behind him.
import fs from 'node:fs';
import {R, play, level, demo} from './lib.mjs';
const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((r) => ['stuck', 'lost', 'timed out', 'demo could not go on'].includes(r.cls) && r.tap !== 'guard');
const YF = level.door.y, T = Object.fromEntries(demo.map((a) => [a.key, a]));
const walk = (b) => b.state === 'walk' && !b.aim, pen = (b) => b.y > 300 && b.y < 406 && b.x < 263;
const out = {};
for (const row of rows) {
  const given = {}; let wrong = false, x1 = null, dug2 = false, last = -9;
  const dem = (k, s) => { if (given[k]) return; const b = s.lems.find((l) => l.alive && T[k].when(l, s)); if (b && R.give(s, b, T[k].job)) given[k] = b.id; };
  const r = play({script: [], patient: true, end: 420, extra: (s) => {
    const L = s.lems, n = {glide: 0, dig: 1, build: 2, slant: 3, tunnel: 5}[row.tap];
    if (!wrong && (row.mode === 'early' || ['glide', 'dig', 'build', 'slant', 'guard'].slice(0, n).every((k) => k in given))) {
      const b = L.find((l) => l.alive && walk(l) && l.dir === row.dir && Math.floor(l.x / 5) === Math.floor(row.x / 5) && Math.abs(l.y - row.y) < 8);
      if (b && R.give(s, b, row.job)) wrong = true;
    }
    if (row.tap !== 'glide') dem('glide', s);
    if (row.tap !== 'dig') dem('dig', s);
    if (row.tap !== 'build' || wrong) dem('build', s);
    const sc = L.find((b) => b.alive && b.glide && walk(b) && b.y > 420);
    if (!given.slant && sc && Math.abs(sc.y - 570) < 3 && sc.dir < 0 && sc.x < 156 && sc.x > 118) { if (s.counts.slant ? R.give(s, sc, 'slant') : R.give(s, sc, 'dig')) given.slant = sc.id; }
    if (!('guard' in given)) { const g = L.find((b) => b.alive && walk(b) && b.y === YF && b.dir > 0 && b.x > 226 && b.x < 330); if (g && R.give(s, g, 'guard')) given.guard = g.id; }
    const inPen = L.filter((b) => b.alive && walk(b) && pen(b)), ahead = L.some((b) => b.alive && b.y > 420);
    if (wrong && !ahead && !x1 && s.spawned === 10 && inPen.length >= 8 && s.time > 26) { const w = inPen.find((l) => l.glide), b = inPen.find((l) => l.dir > 0 && l.turn > 0 && (!w || l === w)); if (b && R.give(s, b, 'tunnel')) { x1 = b; x1.from = b.x; x1.pit = Math.max(...inPen.map((l) => l.x)); } }
    if (x1 && !x1.glide && s.counts.glide) R.give(s, x1, 'glide');
    if (x1 && !dug2) { const c = inPen.filter((l) => l !== x1 && l.x <= x1.x - 8 && l.x >= x1.pit + 3 && l.x < 257).sort((a, b) => b.x - a.x)[0]; if (c && R.give(s, c, 'dig')) dug2 = true; }
    if ('guard' in given && inPen.length && s.time > last + 9) for (const b of inPen) if (b.dir > 0 && R.give(s, b, s.counts.tunnel ? 'tunnel' : 'slant')) { last = s.time; break; }
    for (const g of L) if (g.state === 'guard' && s.home + s.lost >= 9) R.release(s, g);
  }});
  const key = `${row.tap}, ${row.mode}, ${row.y < 300 ? 'upper run' : 'in the pit'}, ${row.dir > 0 ? 'right' : 'left'} (the sweep says ${row.cls})`;
  (out[key] ??= []).push({x: row.x, t: row.t, v: r.home});
}
for (const [k, v] of Object.entries(out)) console.log(k + ': ' + v.length + ' rows; home after the way back: ' + v.map((o) => `x${o.x}@${o.t}s:${o.v}`).join(' '));
