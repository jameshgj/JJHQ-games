// Where does the untouched ground take which job? Every place a lemming can stand, both ways, every job.
// usage: node accept.mjs            prints, for each job, the stretches where it is taken (all others are refused and kept)
import {R, level, cells} from './lib.mjs';
const W = level.size.w, H = level.size.h;
const s = R.createGame(level, cells);
const room = (x, y) => { for (let k = 1; k <= 17; k++) if (R.isGround(s, x, y - k)) return false; return true; };
const mk = (x, y, dir) => ({id: 0, x, y, dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false, through: false, alive: true, lane: 0, v: 24, aim: null});
const jobs = ['dig', 'tunnel', 'slant', 'build'];
const res = {}; let places = 0;
for (const job of jobs) res[job] = [];
const TOP = +(process.argv[2] ?? 262);          // the snow outside, above this, is out of everybody's reach
for (let j = TOP; j < H - 1; j++) for (let i2 = 4; i2 < W * 2 - 4; i2++) {
  const x = i2 / 2 + 0.25;
  if (!R.isGround(s, x, j + 0.5) || R.isSolid(s, x, j - 0.5) || !room(x, j)) continue;
  places++;
  for (const dir of [1, -1]) for (const job of jobs) {
    const b = mk(x, j, dir); s.lems = [b]; s.time = 1; s.over = false;
    for (const k of Object.keys(s.counts)) s.counts[k] = 5;
    if (R.give(s, b, job)) res[job].push({x, y: j, dir, aim: b.aim ? Math.round(b.aim.x - x) : 0});
  }
}
console.log('places', places / 2, 'units of floor');
for (const job of jobs) {
  const rows = res[job].sort((a, b) => a.dir - b.dir || a.y - b.y || a.x - b.x), out = [];
  rows.sort((a, b) => a.dir - b.dir || a.x - b.x || a.y - b.y);
  for (const r of rows) {
    const c = out.find((o) => o.dir === r.dir && r.x - o.x1 <= 1.1 && Math.abs(r.y - o.y1) <= 9);
    if (c) { c.x1 = r.x; c.y1 = r.y; c.n++; } else out.push({dir: r.dir, x0: r.x, x1: r.x, y0: r.y, y1: r.y, n: 1});
  }
  console.log(job.toUpperCase() + ' taken:');
  for (const o of out) console.log('   ' + (o.dir > 0 ? 'right' : 'left ') + ' x ' + o.x0 + '..' + o.x1 + '  y ' + o.y0 + (o.y1 !== o.y0 ? '..' + o.y1 : '') + '  (' + o.n + ')');
}
