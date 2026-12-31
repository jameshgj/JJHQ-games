// A GUARD ANYWHERE: the solution in play (reg/full.mjs: digs and tunnel by whoever first walks at the place). At every 3rd
// frame, every walking lemming is given one extra Guard.
// usage: LEVEL_DIR=... node ga.mjs <build x> <walkAfter: seconds, or never> <out.json>
//   walkAfter 10   the extra guard is sent walking 10 s later
//   never          it is left standing until the game says stuck (or until the end with the other one)
// When the game says stuck, the EXTRA guard is sent walking first (a player undoes his own wrong tap); the solution's
// guard only if the game still says stuck after that. (reg/full.mjs on its own would send both at once.)
import fs from 'node:fs';
import {R, F, clone, fresh} from './reg/lib.mjs';
import {play} from './reg/full.mjs';
const BX = +process.argv[2], after = process.argv[3] === 'never' ? Infinity : +process.argv[3];
const top = (s, did) => {
  if (!did.b) { const l = s.lems[0]; if (l && l.x >= BX && l.state === 'walk' && l.dir > 0) if (R.give(s, l, 'build')) did.b = 1; }
  else if (!did.g) { const l = s.lems.find((l) => l.alive && l.dir < 0 && l.state === 'walk' && l.x < 146 && l.x > 60 && Math.abs(l.y - 300) < 8); if (l && R.give(s, l, 'guard')) did.g = 1; }
};
const zone = (s, b) => {
  if (b.y > 600) return 'door floor';
  if (b.y > 500) return 'floor 574';
  if (b.y > 380) return 'floor 440';
  if (b.y > 330) return 'fall or lower';
  if (s.grid.stair[Math.round(b.y) * 480 + Math.floor(b.x)]) return 'stair';
  if (b.x >= 276 && b.x < 308 && b.y <= 292) return 'block';
  return b.x >= 276 ? 'top past pool' : 'top before pool';
};
// remember who has been past the pool, and who drowned after having been there
const watch = (s) => {
  const em = s.emit;
  s.emit = (t, d) => { if (t === 'lost') { const l = s.lems.find((l) => l.x === d.x && l.y === d.y); if (d.how === 'water' && l && l.far) s.farDrown = (s.farDrown || 0) + 1; } em(t, d); };
};
const out = []; let fr = 0, refused = 0;
const base = fresh(), did = {};
const mark = (s) => { for (const b of s.lems) if (b.alive && b.x > 292 && b.y < 330) b.far = true; };
play((s, d) => {
  top(s, d); mark(s);
  if (fr++ % 3) return;
  for (const b of s.lems) if (b.alive && b.state === 'walk' && s.counts.guard > 0) {
    const c = clone(s); watch(c); const d2 = {...d}; let said = false; const g = c.lems[b.id];
    if (!R.give(c, g, 'guard')) { refused++; continue; }
    const t = c.time; let rel = false;
    const r = play((q, dd) => { top(q, dd); mark(q); if (!rel && q.time >= t + after && q.lems[b.id].state === 'guard') rel = R.release(q, q.lems[b.id]);
      if (q.stuck) { said = true; if (!rel && q.lems[b.id].state === 'guard') rel = R.release(q, q.lems[b.id]); else for (const l of q.lems) if (l.alive && l.state === 'guard') R.release(q, l); } }, {state: c, did: d2, limit: 260, keep: true});
    out.push({id: b.id, z: zone(s, b), x: +b.x.toFixed(1), y: Math.round(b.y), d: b.dir, t: +t.toFixed(2), home: r.home, lost: r.lost, over: r.over, stuck: !!r.stuck, said, far: c.farDrown || 0,
      deaths: r.deaths.map((q) => [q.how, Math.round(q.x), Math.round(q.y), +q.t.toFixed(1)])});
  }
}, {state: base, did});
fs.writeFileSync(process.argv[4], JSON.stringify(out));
console.log(`Build ${BX}, walk after ${process.argv[3]}: ${out.length} plays (${refused} refused); base solution home ${base.home} lost ${base.lost} at ${base.time.toFixed(1)} s`);
const Z = {};
for (const o of out) {
  const z = Z[o.z] ??= {n: 0, lost: 0, lv: 0, max: 0, under8: 0, farN: 0, open: 0, said: 0, how: {}};
  z.n++; if (o.said) z.said++; if (o.lost) z.lost++; if (o.lost > 2) z.lv++; z.max = Math.max(z.max, o.lost); if (o.home < 8) z.under8++; if (o.far) z.farN++; if (!o.over) z.open++;
  for (const q of new Set(o.deaths.map((q) => q[0] + '@' + (q[0] === 'water' ? 'pool' : q[2] > 540 && q[1] < 60 ? 'shaft' : 'y' + q[2])))) z.how[q] = (z.how[q] || 0) + 1;
}
for (const [k, v] of Object.entries(Z)) console.log(`  ${k}: ${v.n} plays; somebody lost ${v.lost}; 3+ lost ${v.lv}; most lost ${v.max}; under 8 home ${v.under8}; not over ${v.open}; game said stuck in ${v.said}; drowned from the far side ${v.farN}; how ${JSON.stringify(v.how)}`);
