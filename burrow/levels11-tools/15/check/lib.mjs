// lib.mjs: the checker's own harness on engine/rules.js. Nothing of the builder's tools is used here.
import fs from 'node:fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
const D = process.env.LEVEL_DIR ?? '/home/claude/work/critter/levels/waiting-pit/';      // (round 1's ground is in git: commit 2bc399e)
export const level = JSON.parse(fs.readFileSync(D + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(D + 'mask.bin'));
export const W = level.size.w, H = level.size.h;
// GROUND=cured node ...: the two cures the report proposes, in memory only: the ice step at the water ends at x 382; the gap is moved under the chute's foot, 17 deep.
export const CURED = process.env.GROUND === 'cured';
if (CURED) {
  const set = (x, y, v) => { cells[y * W + x] = v; };
  for (let y = 402; y < 426; y++) set(382, y, y < 406 ? 0 : 4);
  for (let y = 575; y < 603; y++) for (let x = 232; x < 270; x++) set(x, y, 3);
  for (let x = 299; x < 334; x++) { const f = Math.round(575 + 0.553 * (330 - x - 0.5)); for (let y = 560; y < f; y++) set(x, y, 0); for (let y = f; y < f + 14; y++) set(x, y, 3); }
  for (let y = 575; y < 606; y++) for (let x = 289; x < 299; x++) set(x, y, 3);
}
export {R};
// Where things are, from the blueprint: round 2's ground has a wall in the cellar (WX), round 1's had a gap.
const geo = JSON.parse(fs.readFileSync(D + 'blueprint.json', 'utf8')).geometry;
export const NEW = geo.WX !== undefined;
export const P = NEW ? {cx: geo.WX + 1, cy0: 560, cy1: 600, xb: 330, shaft: geo.L + 4, water: geo.W1, floor: 560} : {cx: 271, cy0: 568, cy1: 580, xb: 310, shaft: 60, water: 383, floor: 590};
const Y0 = 200 * W, Y1 = 700 * W;                       // only these rows can change (the scan below checks nothing else does)
let proto = R.createGame(level, cells);
let pristine = {solid: proto.grid.solid.slice(), wood: proto.grid.wood.slice(), dug: proto.grid.dug.slice(), stair: proto.grid.stair.slice()};
const pool = [];
// Try another ground (a changed copy of the cells), in memory only.
export function setGround(c) {
  proto = R.createGame(level, c); pool.length = 0;
  pristine = {solid: proto.grid.solid.slice(), wood: proto.grid.wood.slice(), dug: proto.grid.dug.slice(), stair: proto.grid.stair.slice()};
}
function grids() {
  const g = pool.pop() ?? {solid: new Uint8Array(W * H), wood: new Uint8Array(W * H), dug: new Uint8Array(W * H), stair: new Uint8Array(W * H),
    hard: proto.grid.hard, water: proto.grid.water, earth: proto.grid.earth};
  return g;
}
const put = (to, from) => { for (const k of ['solid', 'wood', 'dug', 'stair']) to[k].set(from[k].subarray(Y0, Y1), Y0); };
// the rows outside never change; fill them once
function full(g) { for (const k of ['solid', 'wood', 'dug', 'stair']) g[k].set(pristine[k]); return g; }
// A fresh game. `log` gathers what the engine reports.
export function fresh(lv = level) {
  const g = full(grids());
  const s = {...proto, level: lv, grid: g, random: R.createRandom(lv.seed ?? 1), lems: [], seen: new Set(), counts: {...proto.counts}, log: []};
  hook(s);
  return s;
}
function hook(s) {
  s.emit = (type, d) => {
    if (type === 'lost') s.log.push({t: +s.time.toFixed(2), type, how: d.how, x: +d.x.toFixed(1), y: Math.round(d.y)});
    else if (type === 'step') s.log.push({t: +s.time.toFixed(2), type, x0: d.x0, top: d.top, len: d.len, q: d.q});
    else if (type === 'digStopped') s.log.push({t: +s.time.toFixed(2), type, id: d.lem.id, why: d.why, x: +d.lem.x.toFixed(1), y: d.lem.y});
    else if (type === 'landed') { if (d.drop > (s.maxDrop ?? 0)) s.maxDrop = d.drop; }
    else if (type === 'stuck') s.log.push({t: +s.time.toFixed(2), type});
  };
}
export function clone(s) {
  const g = full(grids()); put(g, s.grid);
  const c = {...s, grid: g, seen: new Set(s.seen), counts: {...s.counts}, lems: s.lems.map((b) => ({...b, aim: b.aim ? {...b.aim} : null})), log: s.log.slice(), taps: (s.taps ?? []).slice()};
  hook(c);
  return c;
}
export function drop(s) { pool.push(s.grid); s.grid = null; }
// Give `job` to lemming id; true if taken. Notes the tap.
export function tap(s, id, job) {
  const b = s.lems[id];
  const at = b ? {x: +b.x.toFixed(2), y: +b.y.toFixed(1), dir: b.dir} : {};
  const ok = R.give(s, b, job);
  (s.taps ??= []).push({t: +s.time.toFixed(3), id, job, ...at, ok, ...(ok ? {} : {why: s.refusal?.code})});
  return ok;
}
export const alive = (s) => s.lems.filter((b) => b.alive && b.state !== 'dead');
// Run until `until(s)` is true, or the level is over, or `tmax`.
export function run(s, until, tmax = 400, dt = 1 / 60) {
  while (!s.over && s.time < tmax) { if (until && until(s)) return true; R.step(s, dt); }
  return false;
}
export const walks = (b, y, tol = 8) => b.state === 'walk' && Math.abs(b.y - y) < tol;
export const place = (b) => b.alive ? `${b.id}:${b.state}@${b.x.toFixed(0)},${b.y.toFixed(0)}${b.dir > 0 ? '>' : '<'}` : `${b.id}:-`;
export const where = (s) => s.lems.map(place).join(' ');
// what a game came to
export const sum = (s) => ({home: s.home, lost: s.lost, out: s.lems.filter((b) => b.alive).length, t: +s.time.toFixed(1), stuck: s.stuck});
