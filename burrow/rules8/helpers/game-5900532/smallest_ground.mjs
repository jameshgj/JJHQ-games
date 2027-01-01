// node smallest.mjs [engine path]. A lemming on a 5-row stair piece, air under it, floor 15 down, a wall to the right.
const E = await import(process.argv[2] || '/home/claude/work/out/rules8/t2/critter/engine/rules.js');
const w = 480, h = 420;
const level = {size: {w, h}, text: {start: ''}, jobs: {tunnel: 1}, spawn: {first: 1e9, every: 1, x: 160, y: 345, dir: 1}, door: {x: 20, y: 100}, total: 1, need: 1, backLimit: 0};
for (const [x, dt] of [[355.86, 0.025], [355.86, 0.02], [355.80, 0.025], [355.90, 0.025], [356.5, 0.025]]) {
  const cells = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (j >= 360 || (i >= 363 && j >= 300)) cells[j * w + i] = 1;
  const s = E.createGame(level, cells);
  for (let j = 345; j <= 349; j++) for (let i = 340; i < 363; i++) { s.grid.solid[j * w + i] = 1; if (!process.env.GROUND) { s.grid.stair[j * w + i] = 1; s.grid.wood[j * w + i] = 1; } }
  const b = {id: 0, x, y: 345, dir: 1, state: 'walk', t: 0, turn: 0, land: 0, ph: 0, v: 24, fall: 0, alive: true, aim: null, glide: false, wave: 0};
  s.lems.push(b); s.spawned = 1;
  const n = () => s.grid.solid.reduce((a, v, c) => a + (v && !s.grid.stair[c]), 0);
  const before = n(), ok = E.give(s, b, 'tunnel');
  let k = 0; while (b.state === 'tunnel' && k < 400) { E.step(s, dt); k++; }
  console.log('x', x, 'dt', dt, 'taken', ok, ok ? '' : s.refusal.code, 'steps', k, 'ground removed', before - n(), 'tunnel count', s.counts.tunnel, 'state', b.state, 'x', b.x.toFixed(2));
}
