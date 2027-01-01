// Four corners: from one real state, one tap under each of the four rule sets, then 16 s with no other tap.
// usage: node corners.mjs LEVEL stepX samplesPerWorld dt seed out.jsonl
import fs from 'node:fs';
import {R, CORNERS, start, clone, run, ground, onStair, sig, h32, rng} from './lib.mjs';
import {worlds} from './worlds.mjs';
const [name, stepX, N, dt_, seed, out] = process.argv.slice(2), dt = +eval(dt_), rand = rng(+seed), T = 16;
const JOBS = ['tunnel', 'tunnel', 'tunnel', 'dig', 'slant', 'build', 'dig', 'slant'];
const fd = fs.openSync(out, 'w'); let nW = 0, nS = 0, noBuild = 0;
for (const {tag, bx, dir, W} of worlds(name, +stepX)) {
  const st = start(W), steps = []; st.emit = (t, d) => { if (t === 'step') steps.push(d); };
  let built = false, tried = false;
  run('joined', st, 14, dt, (s) => { const b = s.lems[0]; if (!b) return; if (!tried && b.state === 'walk' && !b.turn && (b.x - bx) * b.dir >= 0 && b.dir === dir) { tried = true; if (!R.joined.give(s, b, 'build')) return false; } if (tried && b.state !== 'build' && !b.aim) { built = steps.length > 0; return false; } });
  if (!built) { noBuild++; continue; }
  nW++;
  st.emit = () => {};
  const xs = steps.flatMap((s) => [s.i0, s.i1]), lo = Math.min(...xs) - 30, hi = Math.max(...xs) + 30, top = Math.min(...steps.map((s) => s.top)) - 25, bot = Math.max(...steps.map((s) => s.top)) + 30;
  for (let k = 0; k < +N; k++) {
    run('joined', st, 0.2 + rand() * 1.2, dt);
    if (st.over) break;
    let near = st.lems.filter((b) => b.alive && b.state === 'walk' && b.x > lo && b.x < hi && b.y > top && b.y < bot);
    const on = near.filter((b) => onStair(st, b)); if (on.length && rand() < .8) near = on;
    if (!near.length) { if (k > 30 && st.lems.every((b) => !b.alive || b.y > bot)) break; continue; }
    const b0 = near[Math.floor(rand() * near.length)], job = JOBS[Math.floor(rand() * JOBS.length)], id = b0.id;
    const rec = {tag, t: +st.time.toFixed(3), id, x: +b0.x.toFixed(2), y: b0.y, dir: b0.dir, on: onStair(st, b0), job, r: {}};
    for (const v of [...CORNERS, 'none']) {
      const s = clone(st), before = clone(s), b = s.lems.find((l) => l.id === id), c0 = s.counts[job], lost0 = s.lost, V = v === 'none' ? 'joined' : v;
      let ok = null, code = null, h = 1, y0 = null, x0 = null, aimed = false, says = [];
      if (v !== 'none') { s.emit = (t) => { if (t === 'say') says.push(s.say); }; ok = R[v].give(s, b, job); code = ok ? null : s.refusal.code; aimed = !!b.aim; }
      run(V, s, T, dt, () => { h = sig(s, h); if (ok && y0 === null && b.state === job) { y0 = b.y; x0 = +b.x.toFixed(2); } });
      const g = ground(before, s);
      rec.r[v] = {ok, code, aimed, x0, y0, back: ok ? s.counts[job] === c0 : null, busy: b.alive && (b.state === job || !!b.aim), ...g, lost: s.lost - lost0, home: s.home, h, last: ok ? says.at(-1) : null};
    }
    nS++; fs.writeSync(fd, JSON.stringify(rec) + '\n');
  }
}
console.log(`${name}: ${nW} worlds with a stair (${noBuild} where no Build was had), ${nS} taps, each under four rule sets and none, dt ${dt_}`);
