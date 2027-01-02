// The checker's own library. Nothing from the builder's scripts.
import fs from 'fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
const D = '/home/claude/work/critter/levels/both-sides/';
export const level = JSON.parse(fs.readFileSync(D + 'level.json'));
export const cells = new Uint8Array(fs.readFileSync(D + 'mask.bin'));
export {R};
export const fresh = (emit = () => {}) => R.createGame(level, cells, emit, {});
export function clone(s, emit) {
  const g = s.grid, c = {...s};
  c.grid = {...g, solid: g.solid.slice(), stair: g.stair.slice(), wood: g.wood.slice(), dug: g.dug.slice()};
  c.lems = s.lems.map((b) => ({...b, aim: b.aim ? {...b.aim} : null}));
  c.counts = {...s.counts}; c.seen = new Set(s.seen);
  c.emit = emit ?? (() => {});
  return c;
}
// script: [{job|release, when(b,s), name}] each used once, in any order unless `seq`. Returns {s, log}
export function play(script, {dt = 1 / 60, until = 240, seq = false, log = true, s = null, stop = null} = {}) {
  const L = []; let st;
  const emit = (type, d) => {
    if (!log) return;
    const t = st ? st.time.toFixed(1) : '0';
    if (type === 'lost') L.push(`${t}s LOST at (${d.x.toFixed(0)},${d.y.toFixed(0)}) ${d.how}`);
    else if (type === 'say') L.push(`${t}s says "${st?.say}"`);
    else if (type === 'stuck') L.push(`${t}s STUCK flag`);
    else if (type === 'guardsOnly') L.push(`${t}s guardsOnly flag`);
    else if (type === 'hopeless') L.push(`${t}s HOPELESS ${st.hopelessReason}`);
    else if (type === 'over') L.push(`${t}s OVER ${st.endReason}`);
  };
  st = s ? clone(s, emit) : fresh(emit); st.emit = emit;
  const used = new Set(), taps = [];
  while (!st.over && st.time < until && !(stop && stop(st))) {
    for (let k = 0; k < script.length; k++) {
      if (used.has(k)) continue;
      const e = script[k];
      if (e.at !== undefined && st.time < e.at) { if (seq) break; continue; }
      const b = st.lems.find((x) => x.alive && x.state !== 'dead' && (!e.release || x.state === 'guard') && (e.id === undefined || x.id === e.id) && (!e.when || e.when(x, st)));
      if (!b) { if (seq) break; continue; }
      used.add(k);
      const where = `#${b.id} at (${b.x.toFixed(1)},${b.y.toFixed(0)}) dir ${b.dir} ${b.state}`;
      if (e.release) { const ok = R.release(st, b); taps.push({t: st.time, ok, e, where}); L.push(`${st.time.toFixed(1)}s TAP release ${where} -> ${ok}`); }
      else { const ok = R.give(st, b, e.job); taps.push({t: st.time, ok, e, where}); L.push(`${st.time.toFixed(1)}s TAP ${e.job} ${where} -> ${ok ? 'taken' : 'REFUSED: ' + st.refusal.text}`); }
      if (seq) break;
    }
    R.step(st, dt);
  }
  return {s: st, log: L, taps};
}
export const count = (s) => `home ${s.home} lost ${s.lost} out ${s.lems.filter((b) => b.alive).length} t ${s.time.toFixed(0)} stuck ${s.stuck} hopeless ${s.hopeless} tray ${['guard', 'glide', 'tunnel', 'build'].map((k) => k[0] + (k === 'guard' ? 'u' : k === 'glide' ? 'l' : '') + s.counts[k]).join(' ')}`;
export const where = (s) => s.lems.filter((b) => b.alive).map((b) => `#${b.id}${b.state[0]}(${b.x.toFixed(0)},${b.y.toFixed(0)})`).join(' ');
