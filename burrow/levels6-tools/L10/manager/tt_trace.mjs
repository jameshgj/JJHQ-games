// trace the two tunnellers of the checker's case: where each stops, and what is left of the wall
import {R, F, clone, fresh} from '../check/lib.mjs'; import {play} from '../check/full.mjs'; import {top} from '../check/e.mjs';
const base = fresh(), did = {};
play((s, d) => { top(s, d);
  if (Math.abs(s.time - 25.13) < .006) {
    const c = clone(s); const b = c.lems[9];
    console.log('second tunnel to 9 at', b.x.toFixed(2), 'first tunneller 3 at', c.lems[3].x.toFixed(2), c.lems[3].state, 't', c.lems[3].t?.toFixed(2), R.give(c, b, 'tunnel'));
    const row = (y) => { let o = ''; for (let x = 280; x < 300; x++) o += c.grid.solid[y * 480 + x] ? '#' : '.'; return o; };
    console.log('wall rows before: y432', row(432), ' y425', row(425));
    let prev = '';
    for (let i = 0; i < 30 * 8; i++) {
      R.step(c, F);
      const st = [3, 9].map((id) => c.lems[id].state + '@' + c.lems[id].x.toFixed(2) + ',' + c.lems[id].y + ' t' + (c.lems[id].t ?? 0).toFixed(2)).join(' | ');
      const key = [3, 9].map((id) => c.lems[id].state).join();
      if (key !== prev || (c.time > 28.9 && c.time < 29.6)) { console.log(c.time.toFixed(3), st, ' y432:', row(432)); prev = key; }
    }
    console.log('say:', c.say, ' counts', JSON.stringify(c.counts));
  } }, {state: base, did});
