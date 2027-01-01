// the same, finely (240 frames a second, every 0.1): the stretches of floor from which a lone right-going Build loses nobody
import {play, up} from './lib.mjs';
const ok = [];
for (let i = 3850; i <= 4300; i++) { const x = i / 10;
  const r = play([{job: 'build', when: (b) => b.dir > 0 && b.x >= x && b.x < x + 0.11 && up(b) < 2}], {limit: 60, dt: 1 / 240});
  if (r.log[0]?.ok === 1 && r.lost === 0) ok.push(x);
}
const runs = []; for (const x of ok) { const l = runs.at(-1); if (l && x - l[1] < 0.15) l[1] = x; else runs.push([x, x]); }
console.log(runs.map(([a, b]) => `x ${a}..${b}`).join(', '), '| total width', (ok.length / 10).toFixed(1), 'units =', (ok.length / 10 / 24).toFixed(2), 's per walker per pass');
