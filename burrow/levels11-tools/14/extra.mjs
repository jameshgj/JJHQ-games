// one EXTRA guard to every walker at every 6th frame; released 8 s later, or left until only guards / stuck
import {R, F, clone, fresh, auto, verdict, onRun} from './lib.mjs';
import fs from 'node:fs';
const LIM = 240;
const place = (s, b) => b.y < 420 ? 'run' : R.isStair(s, b.x, b.y + 0.5) ? 'stair' : b.y > 535 && b.x < 300 ? 'cave' : 'slope';
// one frame of the solution; only the solution's own guard is sent walking when the stair stands
const FLEX = !!process.env.FLEX;      // FLEX: glider and guard go to whoever is at the right place, not only #0 and #1
function tick(s, x) {
  auto(s, FLEX ? {hold: true, g: null, k: null} : {hold: true});
  if (FLEX) {
    const d = s.did;
    if (!d.glide && s.counts.glide) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && onRun(l) && l.x > 150); if (b) d.glide = R.give(s, b, 'glide'); }
    if (!d.guard && s.counts.guard && d.glide) { const b = s.lems.find((l) => l.alive && !l.glide && onRun(l) && l.dir > 0 && l.x >= 246 && s.lems.some((a) => a.glide && (a.y > l.y + 8 || a.x > l.x))); if (b) d.guard = R.give(s, b, 'guard'); }
  }
  if (s.did.built && s.time > s.did.built + 0.5 && !s.did.sent) for (const b of s.lems) if (b.alive && b.state === 'guard' && b.id !== x) s.did.sent = R.release(s, b);
}
function finishPlay(s, x, mode) {
  const t0 = s.time; let freedX = false, freed = 0;
  while (!s.over && s.time < LIM) {
    tick(s, x);
    const e = s.lems[x];
    if (!freedX && e.state === 'guard' && (mode === 'after8' ? s.time >= t0 + 8 : s.guardsOnly || s.stuck)) freedX = R.release(s, e);
    R.step(s, F);
    if (s.stuck) { const g = s.lems.filter((b) => b.alive && b.state === 'guard'); if (!g.length || freed > 3) break; freed++;
      if (e.state === 'guard') { R.release(s, e); freedX = true; } else for (const b of g) R.release(s, b); }
  }
  return s;
}
const end = (s) => verdict(s) + (s.hopeless ? ' (hopeless)' : '') + (s.time >= LIM ? ' (240 s)' : '');
const base = fresh(), rows = [], tot = {after8: {plays: 0, ten: 0, home: 0}, standing: {plays: 0, ten: 0, home: 0}};
let n = 0;
while (!base.over && base.time < LIM) {
  tick(base, -1);
  if (n % 6 === 0) for (const b of base.lems) {
    if (!b.alive || b.state !== 'walk' || !base.counts.guard) continue;
    for (const mode of ['after8', 'standing']) {
      const c = clone(base); const l = c.lems[b.id];
      if (!R.give(c, l, 'guard')) continue;
      const at = {mode, id: b.id, x: Math.round(b.x), y: Math.round(b.y), dir: b.dir, t: +base.time.toFixed(2), place: place(base, b), glider: !!b.glide, own: !!base.did.guard};
      finishPlay(c, b.id, mode);
      const T = tot[mode]; T.plays++; T.home += c.home; if (c.home === 10) T.ten++;
      if (c.home < 10) rows.push({...at, k: end(c), deaths: c.deaths.slice(0, 2)});
    }
  }
  R.step(base, F); n++;
}
console.log('base:', verdict(base), 't', base.time.toFixed(1), 'built', base.did.built?.toFixed(1));
console.log(JSON.stringify(tot));
fs.writeFileSync('tables/extra' + (FLEX ? '_flex' : '') + '_rows.json', JSON.stringify(rows));
const G = {};
for (const r of rows) { const k = [r.mode, r.place, r.dir > 0 ? 'R' : 'L', r.glider ? 'glider' : 'plain', r.own ? 'after own guard' : 'before own guard', r.k].join(' | ');
  const g = G[k] ??= {n: 0, x: [1e9, -1e9], t: [1e9, -1e9], ids: new Set(), ex: r}; g.n++; g.x = [Math.min(g.x[0], r.x), Math.max(g.x[1], r.x)]; g.t = [Math.min(g.t[0], r.t), Math.max(g.t[1], r.t)]; g.ids.add(r.id); }
const out = Object.entries(G).sort((a, b) => b[1].n - a[1].n).map(([k, g]) => `${g.n} x | ${k} | x ${g.x.join('..')} t ${g.t.join('..')} ids ${[...g.ids].join(',')} | e.g. #${g.ex.id} x ${g.ex.x} t ${g.ex.t} deaths ${JSON.stringify(g.ex.deaths[0] ?? null)}`);
fs.writeFileSync('tables/extra' + (FLEX ? '_flex' : '') + '.txt', 'base: ' + verdict(base) + '\n' + JSON.stringify(tot) + '\n' + out.join('\n') + '\n');
console.log('kinds under ten:', out.length); console.log(out.slice(0, 25).join('\n'));
