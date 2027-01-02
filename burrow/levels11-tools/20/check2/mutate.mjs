// Part 1, random search round the real solution: one to four of its orders are left out, moved (another place, another lemming, another moment, other things waited for) or doubled, and Guards
// are sent walking at any time. Every win of 8 or more is filed by what was done where; those that are not the idea are the prize.
// usage: node mutate.mjs <plays> <seed> [guard-first: 1 = always a Guard up in the run first] [tray minus: job name] [seconds]
import * as L from './lib2.mjs';
const N = +(process.argv[2] || 500), seed = +(process.argv[3] || 1), top = +(process.argv[4] || 0), minus = process.argv[5] && process.argv[5] !== '-' ? process.argv[5] : null, secs = +(process.argv[6] || 590), t00 = Date.now();
const rnd = L.createRandom(seed), u = (a, b) => a + (b - a) * rnd(), pick = (a) => a[Math.floor(rnd() * a.length)], runY = (b) => b.y >= 263 && b.y <= 331;
const R = (...names) => (b) => names.includes(L.room(b)), RUN = ['run', 'run patch', 'run climb', 'run top'];
// places where the ground can take each job (acceptmap.mjs, stairmaps.mjs); a Guard and the glider go anywhere
const places = {
  dig: [[R('run patch'), 248, 298], [R('bank'), 239, 270]],
  tunnel: [[R('ledge'), 117, 129], [R('hollow'), 243, 298], [R('bank', 'ice floor'), 239, 410]],
  slant: [[R('bank'), 239, 270]],
  build: [[R('rocks 1'), 47, 95], [R('rocks 2', 'scout tunnel'), 151, 199], [R('shelf'), 229, 278], [R('ice floor'), 270, 410], [R('last room'), 50, 466], [R('stair 2', 'kerb 1'), 104, 235]],
  guard: [[R(...RUN), 102, 393], [R('hollow'), 225, 329], [R('rocks 1', 'ledge', 'scout tunnel'), 47, 159], [R('rocks 2', 'stair 2'), 159, 229], [R('shelf'), 229, 279], [R('ice floor'), 270, 410], [R('bank'), 239, 270], [R('last room'), 50, 466], [(b) => b.y > 595 && b.y < 811, 180, 270]],
  glide: [[R(...RUN), 102, 393], [R('hollow'), 225, 329], [R('pit', 'rocks 2', 'stair 2', 'shelf', 'ice floor', 'bank'), 159, 410]],
};
function someplace(job, n) { const [room, a, b] = pick(places[job]), dir = pick([-1, 1, 0]), x0 = u(a, b), w = pick([2, 8, 30, 400]), nth = pick([1, 1, 1, 2, 2, 3, 4, 8]), who = rnd() < 0.3 ? pick([0, 1, 2, 3]) : null, late = rnd() < 0.4 ? u(0, 15) : 0, seen = new Set(); let t0 = null;
  return {n, job, moved: true, w: (q, s, t) => { if (!room(q) || (dir && q.dir !== dir) || Math.abs(q.x - x0) > w || (who !== null && q.id !== who)) return false; seen.add(q.id); if (seen.size < nth && who === null) return false; t0 ??= t; return t >= t0 + late; }}; }
const names = ['glide', 'dig', 'build1', 'tunnel1', 'build2', 'guard1', 'tunnel2', 'slant', 'guard2'], jobOf = {glide: 'glide', dig: 'dig', build1: 'build', build2: 'build', tunnel1: 'tunnel', tunnel2: 'tunnel', slant: 'slant', guard1: 'guard', guard2: 'guard'};
const hist = {}, wins = {}; let plays = 0, best = 0, stood = 0;
for (let i = 0; i < N && Date.now() - t00 < secs * 1000; i++) {
  let list = L.orders({P: {gx: u(390, 110), dx: u(298, 252), b1: u(47, 92), b2: u(160, 195), g1x: u(279, 404), g2x: u(190, 54), slx: u(268, 242)}});
  const ids = {}, extra = [], what = [];
  if (top) { const gid = pick([0, 1, 1, 1, 2, 2, 3]), gx = u(104, 400), after = rnd() < 0.6 ? pick(['dig', 'glide', 'build1', 'tunnel1', 'build2', 'guard1', 'tunnel2', 'slant']) : null, wait = u(0, 40); let t0 = null;
    extra.push({n: 'topGuard', job: 'guard', w: (b) => b.id === gid && runY(b) && b.x <= gx}); what.push('top guard #' + gid + '@' + gx.toFixed(0));
    if (rnd() < 0.8) extra.push({n: 'goTop', release: true, need: after ? ['topGuard', after] : ['topGuard'], w: (b, s, t) => { if (b.y > 331 && b.y < 360) return false; if (b.id !== gid) return false; t0 ??= t; return t >= t0 + wait; }});
    if (rnd() < 0.3) { const g = list.find((o) => o.n === 'glide'); g.w = (b) => b.id === gid; g.free = true; what.push('glider to it'); } else if (gid === 0) { const g = list.find((o) => o.n === 'glide'); g.w = (b) => b.id === 1 && runY(b) && b.x < 300; }
    // the Dig may be given to one that was turned back, walking right as well
    const d = list.find((o) => o.n === 'dig'); if (rnd() < 0.7) { const x = u(250, 296), dir = pick([-1, 1]); d.w = (b) => !b.glide && L.room(b) === 'run patch' && b.dir === dir && (b.x - x) * dir > 0; }
    // one Guard is left: to the ice room, to the last room or somewhere else
    const drop = pick(['guard1', 'guard2', 'guard2', 'guard2', null]); if (drop) { list = list.filter((o) => o.n !== drop).map((o) => ({...o, need: o.need && o.need.filter((n) => n !== drop)})); }
  }
  const k = top ? pick([0, 1, 1, 2, 3]) : pick([1, 1, 2, 2, 3, 4]);
  for (let m = 0; m < k; m++) { const n = pick(names), at = list.findIndex((o) => o.n === n); if (at < 0) continue; const how = rnd(); what.push(n + (how < 0.25 ? ' left out' : how < 0.75 ? ' moved' : ' unhooked'));
    const unhook = () => { list = list.map((o) => ({...o, need: o.need && o.need.filter((q) => q !== n)})); };
    if (how < 0.25) { list.splice(at, 1); unhook(); } else if (how < 0.75) { const old = list[at]; list[at] = {...someplace(jobOf[n], n), need: rnd() < 0.5 ? old.need : undefined}; if (rnd() < 0.5) unhook(); } else { const q = list[at].need; list[at] = {...list[at], need: rnd() < 0.5 ? undefined : [pick(names.filter((z) => z !== n))]}; } }
  for (let m = pick([0, 0, 1, 2]); m > 0; m--) { const a = pick([...names, 'topGuard']), wait = u(0, 60), low = rnd() < 0.5; let t0 = null; extra.push({n: 'rel' + m, release: true, need: [a], w: (b, s, t) => { t0 ??= t; return t >= t0 + wait && (low ? b.y > 700 : b.y < 700); }}); }
  const s = L.mk(minus ? {[minus]: Math.max(0, L.level.jobs[minus] - 1)} : null), r = L.carry(s, [...extra, ...list], {maxT: 330, quietFor: 2, stopWhen: (z) => z.hopeless}); plays++; if ('topGuard' in r.names) stood++; if (r.s.hopeless) { hist.hopeless = (hist.hopeless || 0) + 1; continue; }
  // whoever is left as a guard at the end is sent walking, upper ones first
  for (let g; !r.s.over && (g = r.s.lems.filter((b) => b.alive && b.state === 'guard').sort((a, b) => a.y - b.y)[0]) && r.s.time < 420;) { L.release(r.s, g); const t1 = r.s.time; while (!r.s.over && r.s.time < t1 + 45) L.step(r.s, 1 / 30); }
  const home = r.s.home; hist[home] = (hist[home] || 0) + 1; best = Math.max(best, home);
  if (home >= 8) { const sig = r.taps.filter((t) => t[5] === 'taken' && !t[1].startsWith('rel') && t[1] !== 'goTop').map((t) => { const [x, y] = t[3].split(',').map(Number); return (jobOf[t[1]] || t[1]) + ':' + L.room({x, y}); }).sort().join(' '), left = JSON.stringify(Object.fromEntries(Object.entries(r.s.counts).filter((e) => e[1]))); const w = (wins[sig + '  left ' + left] ||= {n: 0, max: 0, e: null}); w.n++; if (home > w.max) { w.max = home; w.e = r.taps.filter((t) => t[5] === 'taken').map((t) => t.slice(0, 5).join(' ')).join('; ') + ' || ' + what.join(', '); } }
}
console.log(`plays ${plays}, seed ${seed}, ${top ? 'a Guard first in the run (it really stood in ' + stood + ')' : 'any'}${minus ? ', one ' + minus + ' less' : ''}: home ${JSON.stringify(hist)}, ${((Date.now() - t00) / 1000).toFixed(0)} s`);
for (const [k, v] of Object.entries(wins).sort((a, b) => b[1].n - a[1].n)) console.log(String(v.n).padStart(5) + 'x up to ' + v.max + ' home | ' + k + (process.env.FULL ? '\n        ' + v.e : ''));
