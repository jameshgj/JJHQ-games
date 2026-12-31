// Rules 8: a Tunnel on plain ground thinner than 10 over open space, leading to a wall. What it does on a given rules file.
// (Section H of tests/rules_fair.mjs asserts these numbers: they are those of the rules before rules 8.)
// Usage: node thin_compare.mjs <rules.js path>
const R = await import(process.argv[2]);
const DT = 1 / 30;
function empty() {
  const w = 320, h = 240, cells = new Uint8Array(w * h);
  const fill = (x0, y0, x1, y1, v) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) cells[j * w + i] = v; };
  fill(0, 100, w, 180, 1); fill(0, 0, 4, 100, 3); fill(w - 4, 0, w, 100, 3); fill(0, 220, w, 240, 3);
  const level = {size: {w, h}, total: 1, need: 1, jobs: {guard: 2, dig: 2, tunnel: 2, slant: 1, climb: 0, glide: 2, build: 2},
    spawn: {x: 40, y: 100, dir: 1, first: 1e9, every: 1}, backLimit: -14, door: {x: 9999, y: 0}, text: {start: '', allHome: ''}};
  const s = R.createGame(level, cells); s.spawned = 1; s.home = 0; return s;
}
const box = (s, x0, y0, x1, y1, v) => { const w = s.level.size.w; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = j * w + i; s.grid.solid[c] = v & 1; s.grid.hard[c] = v & 2 ? 1 : 0; } };
const put = (s, x, dir = 1, y = 100) => { const b = {id: s.lems.length, x, y, dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false, through: false, alive: true, lane: 0, v: 24, aim: null}; s.lems.push(b); return b; };
const ground = (s) => s.grid.solid.reduce((a, v, c) => a + (v && !s.grid.stair[c] ? 1 : 0), 0);
const out = {};
for (const dir of [1, -1]) for (const thick of [1, 5, 9, 10]) for (const back of [60, 3]) {
  const s = empty(), face = dir > 0 ? 200 : 120;
  box(s, 4, 100 + thick, 316, 220, 0);
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  const b = put(s, face - dir * back, dir), n = s.counts.tunnel, g = ground(s);
  const ok = R.give(s, b, 'tunnel');
  for (let i = 0; i < 900 && (b.aim || b.state === 'tunnel' || i < 2); i++) R.step(s, DT);
  out['floor ' + thick + ' thick, heading ' + dir + ', given ' + back + ' before the wall'] = [ok, n - s.counts.tunnel, g - ground(s), b.state, +b.x.toFixed(1), b.y];
}
console.log(JSON.stringify(out, null, 1));
