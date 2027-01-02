// rp.mjs: every stuck, lost and pass row of sweep.json played again: which lemming got the job (and whether it had a glider),
// what the others of the demo's taps then did, how many were really lost and where everyone ended.
import fs from 'node:fs';
import {R, level, cells, T, F, A, B, FT, DEMO, frame, newGame} from './lib2.mjs';
const rows = JSON.parse(fs.readFileSync('sweep.json'));
const where = (b) => b.state === 'dead' ? 'dead' : (b.y < T + 5 ? 'shelf' : b.y > F - 100 && b.y < F + 4 && b.x < 172 ? 'crevasse' : Math.abs(b.y - 553) < 6 ? 'pit step' : Math.abs(b.y - A) < 6 ? 'pit' : Math.abs(b.y - B) < 6 ? 'hall' : Math.abs(b.y - 535) < 6 ? 'ledge' : 'y' + Math.round(b.y)) + (b.state === 'guard' ? ' guard' : '');
const out = [], groups = {};
for (const row of rows.filter((r) => ['stuck', 'lost', 'pass'].includes(r.cls))) {
  const s = newGame(), done = [], acts = [...DEMO]; const i = DEMO.findIndex((a) => a.key === row.tap); let who = null;
  acts[i] = {job: row.job, when: (b, s) => { const ok = b.state === 'walk' && !b.aim && b.dir === row.dir && Math.abs(b.x - row.x) <= 1 && Math.abs(b.y - row.y) <= 1 && Math.abs(s.time - row.t) < 0.2; if (ok) who = {id: b.id, glider: !!b.glide}; return ok; }};
  let stuckAt = null;
  // the sweep's way: a refused tap stays due until the rules take it
  while (!s.over && s.time < 240 && !s.stuck) {
    for (let k = 0; k < acts.length; k++) {
      if (done[k]) continue; const a = acts[k];
      const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s, done)); if (!b) continue;
      if (a.release ? R.release(s, b) : R.give(s, b, a.job)) done[k] = {id: b.id}; else if (k === i) done[k] = {id: b.id, ok: false};
    }
    R.step(s, FT);
  }
  const end = {}; for (const b of s.lems) if (b.alive && b.state !== 'dead') end[where(b)] = (end[where(b)] || 0) + 1;
  const e = {tap: row.tap, cls: row.cls, mode: row.mode, dir: row.dir, x: row.x, y: row.y, t: row.t, spare: row.spare, who, home: s.home, lost: s.lost, end};
  out.push(e);
  const k = [row.tap, row.cls, row.spare, who ? (who.id === 0 ? 'first scout #0' : done[2]?.id === who.id ? 'left scout' : 'another') + (who.glider ? ' (glider)' : '') : 'nobody', 'given on ' + where({x: row.x, y: row.y}), row.dir > 0 ? '>' : '<', 'lost ' + s.lost].join(' | ');
  (groups[k] ||= []).push(e);
}
fs.writeFileSync('rp.json', JSON.stringify(out));
for (const [k, v] of Object.entries(groups).sort()) console.log(v.length + ' x ' + k + ' || x ' + Math.min(...v.map((e) => e.x)) + '..' + Math.max(...v.map((e) => e.x)) + ' t ' + v[0].t + ' end ' + JSON.stringify(v[0].end) + ' home ' + v[0].home);
