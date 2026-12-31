// replay one extra-Guard case and print where the band ends up. usage: node one.mjs <id> <t> [walkAfter]
import {R, F, clone, fresh} from './reg/lib.mjs';
import {play} from './reg/full.mjs';
import {top} from './reg/e.mjs';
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
