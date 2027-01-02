// The solution as my own player plays it, tap by tap. usage: node sol.mjs [1/step]
import * as L from './lib2.mjs';
const r = L.play({}, {dt: 1 / +(process.argv[2] || 30)}); console.log(L.tell(r)); for (const t of r.taps) console.log('  ', t.join(' ')); console.log('longest fall', r.fall);
