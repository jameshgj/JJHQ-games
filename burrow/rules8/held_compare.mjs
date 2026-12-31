// Single-cutter cases where a job's bite holds stair pieces before it holds ground: prints the end state under a rules file.
// Usage: node held_compare.mjs <path to rules.js>
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const R = await import(pathToFileURL(path.resolve(process.argv[2])));
const W = 320, H = 240;
function room() {
  const cells = new Uint8Array(W * H);
  const fill = (x0, y0, x1, y1, v) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) cells[j * W + i] = v; };
  fill(0, 100, W, 180, 1); fill(0, 0, 4, 100, 3); fill(W - 4, 0, W, 100, 3); fill(0, 220, W, 240, 3);
  const s = R.createGame({size: {w: W, h: H}, total: 8, need: 1, jobs: {dig: 4, tunnel: 4, slant: 4, build: 4},
    spawn: {x: 40, y: 100, dir: 1, first: 0, every: 1}, backLimit: -14, door: {x: 9999, y: 0}, text: {start: '', allHome: ''}}, cells);
  s.spawned = 8; s.home = 1;
  return s;
}
const set = (s, x0, y0, x1, y1, solid, stair) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
  const c = j * W + i; s.grid.solid[c] = solid; s.grid.stair[c] = stair; s.grid.wood[c] = stair; s.grid.hard[c] = 0; } };
const twigs = (s, x0, y0, x1, y1) => set(s, x0, y0, x1, y1, 1, 1);
const wall = (s, x0, x1) => set(s, x0, 20, x1, 100, 1, 0);
const put = (s, x, dir, y) => { const b = {id: s.lems.length, x, y, dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0,
  glide: false, gliding: false, alive: true, lane: 0, v: 24, aim: null}; s.lems.push(b); return b; };
const m = (x, dir) => dir > 0 ? x : W - x;               // mirrored for heading left
const span = (x0, x1, dir) => dir > 0 ? [x0, x1] : [W - x1, W - x0];
const at = (fn, x0, x1, dir) => { const [a, b] = span(x0, x1, dir); fn(a, b); };
export const CASES = {
  'dig on a piece 3 above the ground': ['dig', (s) => { twigs(s, 120, 93, 200, 97); return put(s, 160, 1, 93); }],
  ...Object.fromEntries([1, -1].flatMap((dir) => [
    ['tunnel, pieces leaning across its way, ' + dir, ['tunnel', (s) => {
      at((a, b) => wall(s, a, b), 150, 190, dir); at((a, b) => twigs(s, a, 86, b, 90), 144, 147, dir); at((a, b) => twigs(s, a, 81, b, 86), 147, 150, dir);
      return put(s, m(139, dir), dir, 100); }]],
    ['slant through a piece into ground, ' + dir, ['slant', (s) => {
      at((a, b) => twigs(s, a, 94, b, 97), 80, 200, dir); return put(s, m(100, dir), dir, 94); }]],
    ['dig through two courses of pieces, ' + dir, ['dig', (s) => {
      at((a, b) => twigs(s, a, 92, b, 96), 140, 180, dir); at((a, b) => twigs(s, a, 97, b, 100), 140, 180, dir); return put(s, m(160, dir), dir, 92); }]],
    ['tunnel from a piece 3 up into a wall, ' + dir, ['tunnel', (s) => {
      at((a, b) => twigs(s, a, 97, b, 100), 100, 150, dir); at((a, b) => wall(s, a, b), 150, 190, dir); at((a, b) => twigs(s, a, 88, b, 92), 143, 150, dir);
      return put(s, m(141, dir), dir, 97); }]]
  ]))
};
export function runCase(name) {
  const [job, make] = CASES[name], s = room(), b = make(s), n = s.counts[job];
  const count = () => { let g = 0, t = 0; s.grid.solid.forEach((v, c) => { if (v) { if (s.grid.stair[c]) t++; else g++; } }); return [g, t]; };
  const [g0, t0] = count(), ok = R.give(s, b, job);
  let when = null;
  for (let i = 0; i < 180; i++) { R.step(s, 1 / 30); if (when === null && count()[1] < t0) when = +s.time.toFixed(3); }
  const [g1, t1] = count();
  return {end: [ok, g0 - g1, t0 - t1, n - s.counts[job], b.state, +b.x.toFixed(2), +b.y.toFixed(2)], firstPieceGone: when};
}
for (const name of Object.keys(CASES)) console.log(name.padEnd(52), JSON.stringify(runCase(name)));
