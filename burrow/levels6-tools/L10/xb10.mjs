// Point 7 and c with the Build early/late. node xb10.mjs <level> [step]
// Build given to lemming 0 at every x from the burrow to the water (+12: past it). For each: home with NO guard, and
// home with a Guard on the k-th returner (k=1..4) at the given places on its walk back.
import {load, play, guardNth, R} from './lib.mjs';
const L = await load(process.argv[2]); const step = +(process.argv[3] || 1);
const S = L.level.spawn.x;
const lip = +(process.argv[4] || 56);
const bkey = L.script.findIndex((a) => a.key === 'build');
const water = (() => { for (let x = S; x < 480; x++) if (R.createGame(L.level, L.cells).grid && L.cells[(330) * L.level.size.w + x] & 4) return x; return 0; })();
const rows = [];
for (let xb = S; xb <= water; xb += step) {
  let at = null, why = null;
  const b0 = () => { let done = false; return (s) => { if (done) return; const b = s.lems.find((l) => l.id === 0 && l.alive && l.state === 'walk' && !l.aim && l.dir > 0); if (b && b.x >= xb) { done = true; at = +b.x.toFixed(1); if (!R.give(s, b, 'build')) why = s.refusal.text; } }; };
  const ng = play(L, {skip: ['guard', 'build'], extra: b0(), end: 250});
  const T = ng.info.turns.filter((u) => u.x < 330);
  const res = [];
  for (let k = 1; k <= 4; k++) {
    if (T.length < k) { res.push('-'); continue; }
    const vals = new Set();
    for (const gx of [Math.floor(T[k - 1].x), S - 2, S - 30, Math.round((S + lip) / 2), lip + 24, lip + 2]) {
      if (gx > T[k - 1].x + 1 || gx > S) continue;
      const rec = {}; const g = guardNth(k, gx, rec), b = b0();
      const r = play(L, {skip: ['guard', 'build'], extra: (s, i) => { b(s); g(s, i); }, end: 250});
      vals.add(rec.ok ? r.s.home : 'x');
    }
    res.push([...vals].join(','));
  }
  const nogSecond = ng.s.home;
  rows.push({xb, at, why, ng: nogSecond, ret: T.length, res});
}
const key = (r) => `no guard ${r.ng}, returners ${r.ret}, guard on 1st/2nd/3rd/4th: ${r.res.join(' | ')}${r.why ? ' (' + r.why + ')' : ''}`;
const out = [];
for (const r of rows) { const l = out[out.length - 1]; if (l && l.k === key(r)) l.x1 = r.xb; else out.push({k: key(r), x0: r.xb, x1: r.xb}); }
console.log('water from x ' + water);
for (const o of out) console.log('  Build at x ' + o.x0 + '..' + o.x1 + ': ' + o.k);
