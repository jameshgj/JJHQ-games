// Part 3: one wrong tap. The solution is played; at every place a lemming passes (cells of q units, both ways, per lemming and per stage of the solution) every job still in the tray is
// given to it on a copy, and the solution then goes on with what is left, by role. Filed by job, place, direction, role and what came of it. usage: node onewrong.mjs <jobs,comma> [q] [step] [secs] [late: solution's own taps given late by this many s]
import * as L from './lib2.mjs';
const jobs = (process.argv[2] || 'dig,tunnel,slant,build,glide').split(','), q = +(process.argv[3] || 2), dt = 1 / +(process.argv[4] || 30), secs = +(process.argv[5] || 580), t00 = Date.now();
const out = {}, seen = new Set(); let tried = 0, taken = 0, cut = false;
// ALT=1: another sensible line: the first stair begun low (x 88, it reaches over the ledge), the second from the mouth of the scout's tunnel, the scout let go, the first Guard to the first of the band
// ALT=2: the first stair a single twig (x 92), the second begun low (x 197)
const alt = process.env.ALT, s = L.mk(), names = {}, list = alt === '1' ? L.orders({P: {b1: 88, dx: 262, slx: 245, g2x: 140}, build2: {w: (b) => b.glide && b.dir > 0 && b.x >= 152 && b.x < 205 && b.y < 556}, guard1: {need: ['tunnel2'], w: (b) => !b.glide && b.dir > 0 && L.room(b) === 'ice floor' && b.x > 300}, tunnel2: {need: ['build2']}})
  : alt === '2' ? L.orders({P: {b1: 92, b2: 197, dx: 295, gx: 130, g1x: 395, slx: 269, g2x: 60}}) : L.orders(); const stage = () => Object.keys(names).length ? Object.keys(names).sort((a, b) => names[a] - names[b]).pop() : 'start';
while (!s.over && !cut) {
  for (const o of list) { if (o.n in names || (o.need && !o.need.every((n) => n in names))) continue; const b = s.lems.find((b) => L.live(b) && (o.release ? b.state === 'guard' : L.walking(b)) && o.w(b, s, s.time)); if (b && (o.release ? L.release(s, b) : L.give(s, b, o.job))) names[o.n] = s.time; }
  const st = stage();
  for (const b of s.lems) { if (!L.live(b) || b.state === 'exit') continue;
    for (const j of jobs) { if (j === 'release' ? b.state !== 'guard' : s.counts[j] <= 0) continue; const key = [j, b.id, b.dir, b.state[0], Math.floor(b.x / q), Math.floor(b.y / 6), st].join(); if (j === 'release' ? Math.floor(s.time * 1) === Math.floor((s.time - dt) * 1) : seen.has(key)) continue; seen.add(key); tried++;
      const c = L.clone(s), cb = c.lems[b.id]; const role = b.glide ? 'scout' : b.id === 1 && s.counts.dig === 0 ? 'digger' : b.id === 0 ? 'first, no glider' : 'band'; const where = [j.padEnd(7), (b.state === 'fall' ? 'falling ' : b.state === 'walk' ? '' : b.state + ' ') + L.room(b), b.state === 'guard' ? '' : b.dir > 0 ? 'R' : 'L', role, 'after ' + st].join(' | ');
      if (!(j === 'release' ? L.release(c, cb) : L.give(c, cb, j))) { const k = where.split(' | ').slice(0, 2).join(' | ') + ' refused'; (out[k] ||= []).push([0, b.x, s.time, c.refusal.code]); continue; } taken++;
      const credit = {...names}, rm = L.room(b), mark = j === 'build' ? (rm === 'rocks 1' ? 'build1' : rm === 'rocks 2' || rm === 'scout tunnel' ? 'build2' : null) : j === 'tunnel' ? (rm === 'ledge' ? 'tunnel1' : rm === 'hollow' ? 'tunnel2' : null) : j === 'dig' || j === 'glide' || j === 'slant' ? j : j === 'guard' ? (rm === 'ice floor' ? 'guard1' : rm === 'last room' ? 'guard2' : null) : null; if (mark) credit[mark] = s.time;
      const r = L.carry(c, list, {names: credit, maxT: 330, quietFor: 2, dt, stopWhen: (z) => z.lost > 6});
      const res = r.home === 10 ? 'ten home' : r.home >= 8 ? 'PASS ' + r.home : (r.lost ? 'LOST ' + r.lost + ' dead' : 'stuck') + ', ' + r.home + ' home'; (out[where + ' => ' + res] ||= []).push([r.home, b.x, s.time, '#' + b.id + (c.counts[j] === s.counts[j] && j !== 'release' ? ' given back' : '')]); } }
  if (Date.now() - t00 > secs * 1000) cut = true; L.step(s, dt);
}
console.log(`tried ${tried}, taken ${taken}, main line home ${s.home} at ${s.time.toFixed(1)} s${cut ? ' CUT BY TIME' : ''}, ${((Date.now() - t00) / 1000).toFixed(0)} s`);
for (const [k, v] of Object.entries(out).sort()) { const x = v.map((a) => a[1]), t = v.map((a) => a[2]), c = [...new Set(v.map((a) => a[3]))]; console.log('  ' + k + '  ' + v.length + 'x  x ' + Math.min(...x).toFixed(0) + '..' + Math.max(...x).toFixed(0) + '  t ' + Math.min(...t).toFixed(1) + '..' + Math.max(...t).toFixed(1) + '  ' + c.slice(0, 5).join(' ')); }
