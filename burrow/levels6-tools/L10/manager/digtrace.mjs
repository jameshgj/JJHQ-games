// trace the checker's case: Build at 231, Dig to lemming 2 at t 6.1: what does the digger do and what is cut?
import {R} from '../check2/lib.mjs'; import {play} from '../check2/full.mjs'; import {mkTop} from '../check2/stairdig.mjs';
const [BX, id, t] = [+process.argv[2], +process.argv[3], +process.argv[4]]; const top = mkTop(BX); let done = 0, n = 0;
const row = (s, y, x0, x1) => { let o = ''; for (let x = x0; x < x1; x++) { const c = y * 480 + x; o += s.grid.water[c] ? '~' : !s.grid.solid[c] ? '.' : s.grid.stair[c] ? 's' : s.grid.wood[c] ? (s.grid.hard[c] ? 'W' : 'w') : s.grid.hard[c] ? '#' : 'o'; } return o; };
const show = (s, x0, x1) => { for (let y = 286; y <= 304; y += 1) console.log('   ', y, row(s, y, x0, x1)); };
play((s, d) => { top(s, d);
  if (!done && s.time >= t - 1e-3) { const l = s.lems[id];
    console.log('before the tap, x', l.x.toFixed(1), 'y', l.y, 'cells x', Math.floor(l.x) - 16, '..', Math.floor(l.x) + 16); show(s, Math.floor(l.x) - 16, Math.floor(l.x) + 16);
    if (R.give(s, l, 'dig')) { done = 1; console.log('TAKEN: state', l.state, 'aim', JSON.stringify(l.aim), 'say', s.say); } else console.log('refused', s.refusal.text); }
  if (done && n < 60) { const l = s.lems[id]; n++; if (n % 3 === 0 || l.state !== 'walk') console.log(s.time.toFixed(2), 'lem', id, l.state, l.x.toFixed(1), l.y.toFixed(1), l.alive ? '' : 'dead', 'say:', s.say);
    if (n === 24) { console.log('0.8 s after the tap:'); show(s, Math.floor(l.x) - 16, Math.floor(l.x) + 16); } }
}, {limit: t + 3});
