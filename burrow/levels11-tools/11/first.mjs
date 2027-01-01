// The first thing a player may try: Slant on the first lemming on its way to the cliff, and nothing else.
import {play, top} from './lib.mjs';
const res = [];
for (let x = 175; x <= 345; x += 10) {
  const r = play([{job: 'slant', when: (b) => b.id === 0 && top(b) && b.dir > 0 && b.x >= x}], {limit: 60});
  res.push(x + ':' + (r.log[0]?.ok ? 'lost ' + r.lost : r.log[0]?.code));
}
console.log(res.join('  '));
