// c, fine: Guard on the k-th returner at every x (step 1) from 200 down to the lip+2. node cfine.mjs <level>
import {load, play, guardNth} from './lib.mjs';
const L = await load(process.argv[2]);
for (let k = 1; k <= 4; k++) {
  const rows = [];
  for (let gx = 170; gx >= 55; gx--) {
    const rec = {}; const r = play(L, {skip: ['guard'], extra: guardNth(k, gx, rec), end: 250});
    if (rec.ok) rows.push({x: rec.x, t: rec.t, home: r.s.home});
  }
  const out = [];
  for (const r of rows) { const l = out[out.length - 1]; if (l && l.home === r.home) { l.x1 = r.x; l.t1 = r.t; } else out.push({home: r.home, x0: r.x, x1: r.x, t0: r.t, t1: r.t}); }
  console.log('returner ' + k + ': ' + out.map((o) => `x ${o.x0.toFixed(1)}..${o.x1.toFixed(1)} (t ${o.t0.toFixed(2)}-${o.t1.toFixed(2)}): ${o.home}`).join(' ; '));
}
