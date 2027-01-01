// A needless second stair. The first is begun at each of several places on the balcony; when it stands, a second Build goes to the
// first walker that reaches each place on it, on the balcony or on the ledge, going either way. Does everybody still get home?
import {R, fresh, clone, carryOn, F, S, XO, XW} from './lib17.mjs';
let games = 0, all = 0, pass = 0; const bad = [];
for (const b1 of [291, 296, 301, 306, 311, 316, 326, 336, 346, 356, 366, 371]) {
  const s = fresh(); let t = null;
  const keep = 2; s.counts.build = 0;
  // play up to the moment the first stair stands
  let built = false;
  carryOn(s, {end: 90, onStep: (q) => {
    if (!built) { const b = q.lems.filter((b) => b.alive && b.state === 'walk' && !b.aim && b.dir > 0 && Math.abs(b.y - S) < 3 && b.x >= b1 && b.x < b1 + 2).sort((a, b) => b.x - a.x)[0]; if (b) { q.counts.build = keep; built = R.give(q, b, 'build'); q.counts.build = 0; } }
    if (built && t === null && !q.lems.some((b) => b.alive && b.state === 'build')) t = q.time;
    if (t === null || q.time > t + 14) return;
    for (const b of q.lems) if (b.alive && b.state === 'walk' && !b.aim && b.x > 280 && !((q.seen2 ||= new Set()).has(b.dir + ',' + Math.floor(b.x)))) {
      q.seen2.add(b.dir + ',' + Math.floor(b.x)); const c = clone(q); c.counts.build = 1; const o = c.lems.find((o) => o.id === b.id);
      if (!R.give(c, o, 'build')) continue;
      carryOn(c); games++; c.home === 10 ? all++ : c.home >= 8 ? pass++ : bad.push([b1, b.dir > 0 ? '>' : '<', b.x.toFixed(1), b.y, 'home ' + c.home, 'lost ' + c.lost, c.stuck ? 'stuck' : '']);
    }
  }});
}
console.log('second stairs:', games, 'games; ten home', all, '; eight or nine', pass, '; fewer', bad.length); for (const r of bad.slice(0, 20)) console.log('  ', r.join(' '));
