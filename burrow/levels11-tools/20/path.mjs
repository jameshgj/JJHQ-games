// one lemming's way in the demo. usage: node path.mjs <id> <t0> <t1> [every seconds]
import {R, F, fresh, demo} from './lib20.mjs';
const [id, t0, t1, ev = .2] = process.argv.slice(2).map(Number); const s = fresh(); let next = t0;
while (s.time < t1) { demo(s); R.step(s, F); const b = s.lems[id]; if (s.time >= next && b) { next += ev; console.log(s.time.toFixed(2), b.state, b.x.toFixed(1), b.y.toFixed(1), b.dir > 0 ? '>' : '<', R.isStair(s, b.x, b.y + .5) ? 'on a stair' : ''); } }
// the ground about the tunnel's mouth, row by row (picture x 168..196)
if (process.argv[6]) { const {w} = s.level.size; for (let y = 460; y < 486; y++) { let r = ''; for (let x = 166; x < 200; x++) { const c = y * w + x; r += s.grid.stair[c] ? '=' : s.grid.solid[c] ? (s.grid.hard[c] ? '#' : 'o') : '.'; } console.log(y, r); } }
