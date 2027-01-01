// Two lemmings on one ground: a second Tunnel given while the first is at work (or after it), at every moment; a second Slant the
// same. Does the way still open, and do at least eight get home?
import {R, fresh, clone, carryOn, end, F, Y0, S, LOW, XC} from './lib17.mjs';
const base = fresh(); let t1 = null; const n = {games: 0, all: 0, pass: 0, fail: 0}, bad = [];
carryOn(base, {end: 60, onStep: (s) => {
  if (s.counts.tunnel === 1 && t1 === null) t1 = s.time;
  if (t1 === null || s.time > t1 + 22 || Math.round(s.time * 30) % 6) return;
  for (const b of s.lems) {
    if (!b.alive || b.state !== 'walk' || b.aim) continue;
    const c = clone(s), q = c.lems.find((o) => o.id === b.id); if (!R.give(c, q, 'tunnel')) continue;
    carryOn(c); n.games++; c.home === 10 ? n.all++ : c.home >= 8 ? n.pass++ : (n.fail++, bad.push([(s.time - t1).toFixed(1), b.id, Math.round(b.x), Math.round(b.y), b.dir, c.home, c.stuck ? 'stuck' : '']));
  }
}});
console.log('second Tunnel', JSON.stringify(n)); for (const r of bad.slice(0, 25)) console.log('  ', r.join(' '));
