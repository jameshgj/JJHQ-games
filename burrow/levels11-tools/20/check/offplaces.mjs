// Part 4: each job of the solution given somewhere else first: to anyone, anywhere, at any moment before its proper time (and some seconds after it),
// then the solution goes on with whatever is left in the tray. Every place once (cells of 2 x 4 units, both ways, the scout apart from the others).
// usage: node offplaces.mjs <job order name> ...
import * as L from './lib.mjs';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['dig', 'build1', 'tunnel1', 'build2', 'tunnel2', 'slant'];
const roomOf = (b) => b.y < 290 ? 'burrow' : b.y < 302 ? (b.x >= 248 && b.x <= 298 ? 'run, on the snow patch' : 'run') : b.y < 340 && b.x > 224 ? 'hollow' : b.x < 107 && b.y < 500 ? 'left rocks' : b.x < 130 && b.y < 470 ? 'scout ledge/kerb' : b.x < 160 && b.y < 470 ? 'scout tunnel' : b.x < 217 && b.y < 530 ? 'middle rocks' : b.x < 229 && b.y < 512 && b.y > 480 ? 'ice pit' : b.x < 272 && b.y < 495 && b.y > 410 ? 'ice shelf / stair 2' : b.x > 269 && b.y < 604 ? 'ice floor' : b.y < 604 && b.x > 236 ? 'snow bank' : b.x < 52 && b.y > 790 ? 'well' : b.y < 779 ? 'slope' : 'last room';
for (const J of names) {
  const sol = L.solution({stairDone: true}), me = sol.find((a) => a.n === J), rest = sol.filter((a) => a !== me).map((a) => ({...a, need: a.need && a.need.filter((n) => n !== J)}));
  const proper = L.play(sol).taps.find((t) => t[1] === J)[0];
  // the game with the solution's taps up to there (this job left out), branching at every cell
  const s = L.createGame(L.level, L.cells), done = {}, seen = new Set(), out = {}; let tried = 0, taken = 0; const names2 = {};
  const t00 = Date.now();
  for (let k = 0; s.time < proper + 12 && !s.over; k++) {
    for (const o of rest) { if (done[o.n] || (o.need && !o.need.every((n) => done[n] || n === J))) continue; if (sol.findIndex((a) => a.n === o.n) > sol.indexOf(me)) continue; const b = s.lems.find((b) => L.live(b) && (o.release ? b.state === 'guard' : L.walking(b)) && o.w(b, s, s.time)); if (b && (o.release ? L.release(s, b) : L.give(s, b, o.job))) done[o.n] = s.time; }
    for (const b of s.lems) {
      if (!L.walking(b)) continue; const key = (b.glide ? 'scout ' : b.id === 1 ? 'digger ' : 'other ') + (b.x / 2 | 0) + ',' + (b.y / 4 | 0) + b.dir + (s.time > proper ? 'late' : ''); if (seen.has(key)) continue; seen.add(key); tried++;
      const c = L.clone(s), cb = c.lems[b.id], where = roomOf(b) + (b.dir > 0 ? ' R' : ' L'), who = b.glide || b.id === 0 ? 'scout' : 'others'; const id = who + ' | ' + where;
      const rec = (o) => { const r = ((out[id] ||= {})[o] ||= {n: 0, e: []}); r.n++; if (r.e.length < 400) r.e.push([+s.time.toFixed(2), b.id, Math.round(b.x * 10) / 10, Math.round(b.y)]); };
      if (!L.give(c, cb, me.job)) { rec('refused ' + c.refusal.code); continue; } taken++;
      const r = L.carry(c, rest.filter((o) => !done[o.n]).map((o) => ({...o, need: o.need && o.need.filter((n) => !done[n]), retry: true})), {maxT: 300, quietFor: 12});
      rec(r.home === 10 ? 'ten home' : r.home >= 8 ? 'pass (' + r.home + ')' : r.lost ? 'LEVEL LOST, ' + r.lost + ' dead, ' + r.home + ' home' : 'stuck, ' + r.home + ' home' + (Object.entries(r.counts).some(([j, v]) => j === me.job && v) ? ' (job back)' : ''));
    }
    L.step(s, 1 / 30);
  }
  console.log(`== ${J} (proper moment ${proper} s): places tried ${tried}, taken ${taken}, ${((Date.now() - t00) / 1000).toFixed(0)} s`);
  for (const [id, o] of Object.entries(out).sort()) for (const [res, v] of Object.entries(o)) { const xs = v.e.map((e) => e[2]); console.log('   ' + id.padEnd(36) + ' ' + res.padEnd(34) + ' ' + String(v.n).padStart(4) + 'x  x ' + Math.min(...xs) + '..' + Math.max(...xs) + '  e.g. t=' + v.e[0][0] + ' #' + v.e[0][1] + ' at ' + v.e[0][2] + ',' + v.e[0][3]); }
}
