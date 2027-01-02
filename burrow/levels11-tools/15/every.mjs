// ONE TAP ANYWHERE: the able player plays the solution; at every n-th frame every walking lemming is given <job> once instead,
// and the able player goes on with what is left. Counts by place and direction: refused (the words), ten home, pass, lost or stuck.
// usage: node every.mjs <build|dig|tunnel> [n=3] [dt=1/30] [out.json]
import fs from 'node:fs';
import {R, G, fresh, clone, play, zone, walker} from './lib15.mjs';
const O = JSON.parse(process.env.O || '{}');       // settings of the able player, e.g. O='{"xd":130,"xb1":322}'
const job = process.argv[2], n = +(process.argv[3] || 3), dt = eval(process.argv[4] || '1/30'), out = [];
let fr = 0;
play({dt, o: O, each: (s, c) => {
  if (fr++ % n || s.counts[job] <= 0) return;
  for (const b of s.lems) {
    if (!walker(b)) continue;
    const q = clone(s), cc = JSON.parse(JSON.stringify(c)), g = q.lems[b.id], z = zone(s, b), rec = {z, d: b.dir, x: +b.x.toFixed(2), y: Math.round(b.y), id: b.id, t: +s.time.toFixed(2), nth: c.back.indexOf(b.id) + 1, left: s.counts[job]};
    const p0 = q.pieces;
    if (!R.give(q, g, job)) { rec.no = q.refusal.text; out.push(rec); continue; }
    if (job === 'build') { if (b.dir > 0 && b.y < G.S + 2 && b.y > G.S - 40 && b.x > G.P - 12 && !cc.b1) cc.b1 = {forced: 1}; else if (b.y > G.L2 - 4) cc.b2 = {forced: 1}; }
    if (job === 'dig') cc.dig = {forced: 1};
    if (job === 'tunnel') cc.tun = {forced: 1};
    const r = play({s: q, c: cc, dt, o: O});
    Object.assign(rec, {home: r.home, lost: r.lost, stuck: !!r.stuck && !r.s.over, pieces: q.pieces - p0, deaths: q.deaths.map((e) => e.how + '@' + e.x + ',' + e.y)});
    out.push(rec);
  }
}});
const Z = new Map();
for (const r of out) {
  const k = r.z + (r.d > 0 ? ' >' : ' <') + (job === 'build' ? ' (' + (r.left === 2 ? 'first' : 'second') + ')' : '') + (job === 'dig' ? ' #' + r.nth : '');
  const e = Z.get(k) || Z.set(k, {n: 0, no: {}, all: 0, pass: 0, bad: 0, x0: 1e9, x1: -1e9, badx: [1e9, -1e9], worst: 99}).get(k);
  e.n++; e.x0 = Math.min(e.x0, r.x); e.x1 = Math.max(e.x1, r.x);
  if (r.no) e.no[r.no] = (e.no[r.no] || 0) + 1; else if (r.home === 10) e.all++; else if (r.home >= 8) e.pass++; else { e.bad++; e.badx = [Math.min(e.badx[0], r.x), Math.max(e.badx[1], r.x)]; }
  if (!r.no) e.worst = Math.min(e.worst, r.home);
}
console.log(job + ', every ' + n + ' frames, dt ' + dt.toFixed(4) + ': ' + out.length + ' taps');
for (const [k, e] of [...Z].sort()) console.log('  ' + k.padEnd(42) + ' x ' + (e.x0.toFixed(0) + '-' + e.x1.toFixed(0)).padEnd(9) + ' taps ' + String(e.n).padEnd(5) + ' ten ' + e.all + ', pass ' + e.pass + ', not ' + e.bad + (e.bad ? ' (x ' + e.badx.map((v) => v.toFixed(1)).join('-') + ', worst ' + e.worst + ' home)' : '') + Object.entries(e.no).map(([w, m]) => '; refused ' + m + ' "' + w + '"').join(''));
if (process.argv[5]) fs.writeFileSync(process.argv[5], JSON.stringify(out));
