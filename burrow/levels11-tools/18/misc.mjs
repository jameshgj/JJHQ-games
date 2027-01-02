// misc.mjs: longest fall survived; the Tunnel at every unit of the hall; a right scout given nothing; seconds for each job.
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT, DEMO, Tn, Bd, frame, run, newGame, clone, bands} from './lib2.mjs';
const res = (r) => r.home + ' home' + (r.lost ? ', ' + r.lost + ' lost' : '') + (r.stuck ? ', stuck' : '');
{ // falls
  const s = newGame(), done = [], drops = []; s.emit = (t, d) => { if (t === 'landed') drops.push({drop: +d.drop.toFixed(1), id: d.lem.id, glide: !!d.lem.glide, x: Math.round(d.lem.x), y: Math.round(d.lem.y)}); };
  while (!s.over && s.time < 200) frame(s, DEMO, done);
  const plain = drops.filter((d) => !d.glide).sort((a, b) => b.drop - a.drop);
  console.log('demo: longest fall survived without a glider', JSON.stringify(plain[0]), '; drops of 100 or more:', plain.filter((d) => d.drop > 100).length, '; with a glider:', Math.max(...drops.filter((d) => d.glide).map((d) => d.drop)));
}
// the right scout (#0) on the hall floor
for (const dir of [-1, 1]) {
  const list = [];
  for (let x = 255; x <= 459; x++) {
    const acts = [...DEMO]; acts[4] = {job: 'tunnel', when: (b) => b.id === 0 && at(b, B) && b.dir === dir && (dir < 0 ? b.x <= x && b.x > x - 1.5 : b.x >= x && b.x < x + 1.5)};
    const r = play(acts, {end: 200}); const a = r.acts[4];
    list.push([x, !a ? 'never there' : a.ok ? res(r) : 'refused: ' + a.why]);
  }
  console.log('tunnel to the right scout in the hall walking ' + (dir < 0 ? 'left' : 'right') + ':', bands(list));
}
{ // right scout given nothing
  const s = newGame(), done = [], acts = [...DEMO]; acts[4] = {job: 'none', when: () => false};
  const mark = {}; let prev = null;
  while (!s.over && s.time < 150 && !s.stuck) {
    frame(s, acts, done); const b = s.lems[0]; if (!b) continue;
    const k = b.state + ' y' + Math.round(b.y / 4) * 4 + (b.state === 'walk' ? (b.dir > 0 ? ' >' : ' <') : '');
    if (k !== prev && (b.state !== 'walk' || Math.abs(b.y - Math.round(b.y)) < .01)) { (mark[k] ||= [+s.time.toFixed(1), Math.round(b.x)]); prev = k; }
  }
  console.log('right scout given nothing [time, x]:', JSON.stringify(mark), '; end:', res(s), 'at', s.time.toFixed(1));
}
// seconds: give each job to its scout at every moment of the demo game (others as the demo), first to last moment that wins
for (const [name, idx, id, job] of [['glide1 to #0', 0, 0, 'glide'], ['tunnel to #0', 4, 0, 'tunnel'], ['build to #2', 5, 2, 'build']]) {
  const list = [];
  for (let t = 0.6; t < 60; t += 0.1) {
    const acts = [...DEMO]; acts[idx] = {job, when: (b, s) => b.id === id && s.time >= t};
    const s = newGame(), done = [];
    while (!s.over && s.time < 150 && !s.stuck) {
      // the act is tried once at time t, whatever the lemming is doing
      frame(s, acts, done);
    }
    const a = done[idx];
    list.push([+t.toFixed(1), !a ? 'gone' : a.ok ? res(s) + ' (y' + (a.y > T + 150 ? 'low' : 'top') + ')' : 'refused: ' + a.why]);
  }
  console.log(name, 'at time t:', bands(list));
}
