// replay one extra-Guard case and print where the band ends up. usage: node one.mjs <id> <t> [walkAfter]
import {R, F, clone, fresh} from './reg/lib.mjs';
import {play} from './reg/full.mjs';
// (reg/e.mjs is not imported: with arguments on the command line it starts its whole grid)
const top = (s, did) => {
  if (!did.b) { const l = s.lems[0]; if (l && l.x >= 196 && l.x < 215 && l.state === 'walk') if (R.give(s, l, 'build')) did.b = 1; }
  else if (!did.g) { const l = s.lems.find((l) => l.alive && l.dir < 0 && l.state === 'walk' && l.x < 146 && l.x > 60 && Math.abs(l.y - 300) < 8); if (l && R.give(s, l, 'guard')) did.g = 1; }
};
const [id, T, after = 'never'] = process.argv.slice(2);
const base = fresh(), did = {}; let done = false;
play((s, d) => {
  top(s, d);
  if (!done && Math.abs(s.time - +T) < .006) {
    done = true; const c = clone(s), d2 = {...d}; if (!R.give(c, c.lems[+id], 'guard')) { console.log('refused', c.refusal.text); return; }
    console.log('guard at', c.lems[+id].x.toFixed(1), c.lems[+id].y, 't', c.time.toFixed(2));
    let rel = false, last = 0;
    const r = play((q, dd) => { top(q, dd); if (!rel && after !== 'never' && q.time >= +T + +after && q.lems[+id].state === 'guard') rel = R.release(q, q.lems[+id]);
      if (q.time > last + 20) { last = q.time; console.log('  t', q.time.toFixed(0), JSON.stringify(q.counts), 'did', JSON.stringify(dd), q.lems.filter((l) => l.alive).map((l) => `${l.id}:${l.x.toFixed(0)},${l.y.toFixed(0)}${l.dir > 0 ? '>' : '<'}${l.state === 'walk' ? '' : l.state}`).join(' ')); } }, {state: c, did: d2});
    console.log('home', r.home, 'lost', r.lost, 'stuck', r.stuck, r.t);
  }
}, {state: base, did});
