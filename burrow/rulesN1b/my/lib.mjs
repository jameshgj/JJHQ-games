// N1b: my own small laboratory. Written from TAPS.md and the rules' interface; nothing of it comes from N1's or 8b's scripts.
import fs from 'node:fs';
export const V = '/home/claude/work/out/rulesN1b/v/';
export const CORNERS = ['baseA', 'a', 'bA', 'joined'];
export const R = {};
export const use = async (...vs) => { for (const v of vs) R[v] ??= await import(V + v + '/engine/rules.js'); return R; };
await use(...CORNERS);

const cache = {};
export function load(name) {
  cache[name] ??= {
    level: JSON.parse(fs.readFileSync(V + 'joined/levels/' + name + '/level.json', 'utf8')),
    cells: new Uint8Array(fs.readFileSync(V + 'joined/levels/' + name + '/mask.bin'))};
  return cache[name];
}
export const ALL = {guard: 9, dig: 9, tunnel: 9, slant: 9, glide: 9, build: 9};
// a game of a level, with any jobs, from any place on its floors, on a changed mask if asked
export function world(name, {spawn, jobs = ALL, total, every, cells, need} = {}) {
  const {level, cells: c0} = load(name), L = structuredClone(level);
  if (spawn) Object.assign(L.spawn, spawn);
  if (every) L.spawn.every = every;
  if (total) { L.total = total; L.need = need ?? Math.min(L.need, total); }
  L.jobs = {...jobs};
  return {name, level: L, cells: cells ?? c0, w: L.size.w, h: L.size.h};
}
export function start(W, v = 'joined') {
  const st = R[v].createGame(W.level, W.cells);
  return st;
}
// the same game, cell for cell and lemming for lemming
export function clone(st) {
  const o = {};
  for (const k of Object.keys(st)) {
    const x = st[k];
    if (typeof x === 'function') o[k] = x;
    else if (k === 'level') o[k] = x;
    else if (k === 'grid') { o.grid = {}; for (const g of Object.keys(x)) o.grid[g] = x[g].slice(); }
    else o[k] = structuredClone(x);
  }
  return o;
}
export const run = (v, st, secs, dt = 1 / 30, each) => { const n = Math.round(secs / dt); for (let i = 0; i < n && !st.over; i++) { R[v].step(st, dt); if (each && each(st) === false) break; } return st; };
// floor under (x, y): the first row that holds
export function floorAt(W, x, y) { let j = Math.floor(y); while (j < W.h && !(W.cells[j * W.w + Math.floor(x)] & 1)) j++; return j; }
const diffCount = (A, B, test) => { let n = 0; for (let k = 0; k < A.length; k++) if (A[k] !== B[k] && test(k)) n++; return n; };
// what changed in the ground between two states
export function ground(a, b) {
  const A = a.grid, B = b.grid; let snow = 0, ice = 0, stairGone = 0, laid = 0, underWood = 0;
  if (Buffer.compare(Buffer.from(A.solid.buffer), Buffer.from(B.solid.buffer)) === 0 && Buffer.compare(Buffer.from(A.stair.buffer), Buffer.from(B.stair.buffer)) === 0) return {snow, ice, stairGone, laid, underWood};
  for (let k = 0; k < A.solid.length; k++) {
    if (A.solid[k] === B.solid[k] && A.stair[k] === B.stair[k]) continue;
    if (A.solid[k] && !A.stair[k] && (!B.solid[k] || B.stair[k])) { if (A.hard[k]) ice++; else snow++; if (A.wood[k]) underWood++; }
    if (A.stair[k] && !B.stair[k]) stairGone++;
    if (!A.stair[k] && B.stair[k]) laid++;
  }
  return {snow, ice, stairGone, laid, underWood};
}
export const onStair = (st, b) => R.joined.isStair(st, b.x, b.y + 0.5);
export function h32(h, x) { h ^= x | 0; return Math.imul(h, 16777619) >>> 0; }
export const sig = (st, h = 2166136261) => { for (const b of st.lems) { h = h32(h, Math.round(b.x * 64)); h = h32(h, Math.round(b.y * 64)); h = h32(h, b.dir * 7 + b.state.charCodeAt(0) * 31 + b.state.charCodeAt(1) * 3 + (b.alive ? 1 : 0)); } for (const k in st.counts) h = h32(h, st.counts[k]); return h; };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
