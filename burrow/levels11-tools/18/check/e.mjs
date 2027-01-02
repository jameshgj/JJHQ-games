// Point e: one stray job on every lemming, every 0.5 s along the plain plan; then the plan goes on. Then random pairs. Where does anybody die?
import {R, level} from './lib.mjs'; import {game} from './player.mjs';
const rnd = R.createRandom(4242), JOBS = ['guard', 'glide', 'tunnel', 'build'];
const edge = ([, x, y]) => (y === 507 && x > 156 && x < 157) ? 'L' : (y === 535 && x > 422 && x < 423) ? 'R' : 'ODD';
function run(strays, p = {}) { let took = []; const r = game(p, {until: 220, hook: (s) => { for (const k of strays) if (!k.done && s.time >= k.t) { k.done = true; const b = s.lems.find((b) => b.id === k.id && b.alive && b.state !== 'dead'); if (b) { const ok = k.rel ? R.release(s, b) : R.give(s, b, k.job); if (ok) took.push([k.rel ? 'release' : k.job, k.id, +s.time.toFixed(1), +b.x.toFixed(0), Math.round(b.y), b.dir]); } } }}); r.took = took; return r; }
const tally = {}, odd = [], rows = {}; let n = 0, refused = 0;
for (let t = 1; t < 88; t += 0.5) for (let id = 0; id < 10; id++) for (const job of JOBS) {
  if (t < 0.7 + 1.5 * id) continue; const r = run([{t, id, job}]); n++; if (!r.took.length) { refused++; continue; }
  const e = r.died.map(edge); if (e.includes('ODD')) odd.push([r.took, r.died.filter((d) => edge(d) === 'ODD')]);
  const [, , , x, y, dir] = r.took[0], reg = y <= 330 ? 'gallery' : x < 157 ? 'slope' : x < 240 ? 'step/pit/tunnel' : 'right'; const k = job + ' ' + reg; rows[k] ??= {n: 0, all: 0, pass: 0, stuck: 0, lost: 0, eg: null};
  const q = rows[k]; q.n++; if (r.home === 10) q.all++; else if (r.home >= 8) q.pass++; else if (10 - r.lost >= 8) q.stuck++; else { q.lost++; q.eg ??= [r.took[0], r.home + 'h', r.lost + 'L']; } }
console.log('single strays', n, 'not taken', refused, 'odd deaths', odd.length, JSON.stringify(odd.slice(0, 3))); for (const k in rows) console.log(' ', k.padEnd(24), JSON.stringify(rows[k]));
let m = 0, odd2 = [], out = {all: 0, pass: 0, stuck: 0, lost: 0}; const N = +process.argv[2] || 6000;
for (let i = 0; i < N; i++) { const mk = () => ({t: 0.7 + rnd() * (rnd() < 0.7 ? 40 : 85), id: Math.floor(rnd() * 10), job: JOBS[Math.floor(rnd() * 4)], rel: rnd() < 0.15}); const r = run([mk(), mk(), ...(rnd() < 0.3 ? [mk()] : [])]); if (r.took.length < 2) continue; m++;
  if (r.died.some((d) => edge(d) === 'ODD')) odd2.push([r.took, r.died.filter((d) => edge(d) === 'ODD')]); if (r.home === 10) out.all++; else if (r.home >= 8) out.pass++; else if (10 - r.lost >= 8) out.stuck++; else out.lost++; }
console.log('pairs/triples both taken', m, 'of', N, JSON.stringify(out), 'odd deaths', odd2.length, JSON.stringify(odd2.slice(0, 3)));
