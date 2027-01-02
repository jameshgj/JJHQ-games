// The checker's own library: plays Level 20 through the real rules with a list of orders.
// x in this file is the PICTURE's x (the burrow is on the right, the band sets off to the left: dir -1).
import fs from 'node:fs';
import {createGame, step, give, release, finish, createRandom} from '/home/claude/work/critter/engine/rules.js';
export {createGame, step, give, release, finish, createRandom};
const dir = '/home/claude/work/critter/levels/last-light/';
export const level = JSON.parse(fs.readFileSync(dir + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(process.env.CHECK_MASK || dir + 'mask.bin'));
export const JOBS = ["guard", "dig", "tunnel", "slant", "glide", "build"];
export const live = (b) => b.alive && b.state !== 'dead';
export const walking = (b) => b.state === 'walk' && !b.aim;
// orders: [{n: name, job | release, w: (b, state, t) => bool, free: true (any state, not only walkers), need: [names that must have been taken before]}]
// each is tapped once, on the first living lemming it matches; with `retry` a refused tap is tried again at the next step.
export function play(orders, {dt = 1 / 30, limit = 420, late = 0, log = false, after = 60} = {}) {
  const ev = [];
  const state = createGame(level, cells, (t, d) => {
    if (t === 'landed' || t === 'lost' || t === 'stuck' || t === 'hopeless' || t === 'passed' || t === 'digStopped' || t === 'released')
      ev.push([+state.time.toFixed(2), t, d.lem ? d.lem.id : '', d.drop ? +d.drop.toFixed(1) : d.how || d.why || '', d.lem ? Math.round(d.lem.x) + ',' + Math.round(d.lem.y) : d.x ? Math.round(d.x) + ',' + Math.round(d.y) : '']);
  });
  const done = new Array(orders.length).fill(0), due = [], who = [], taps = [], names = {};
  let quiet = 0;
  while (!state.over && state.time < limit) {
    for (let i = 0; i < orders.length; i++) {
      if (done[i]) continue;
      const o = orders[i];
      if (o.need && !o.need.every((n) => names[n])) continue;
      if (!who[i]) {
        const b = state.lems.find((b) => live(b) && (o.release ? b.state === 'guard' : o.free || walking(b)) && o.w(b, state, state.time));
        if (!b) continue;
        who[i] = b; due[i] = state.time + late;
      }
      if (state.time < due[i] - 1e-9) continue;
      const b = who[i];
      const ok = o.release ? release(state, b) : give(state, b, o.job);
      if (ok || !o.retry) { done[i] = 1; if (ok) names[o.n || o.job || 'release'] = state.time; taps.push([+state.time.toFixed(2), o.n || o.job || 'release', b.id, Math.round(b.x * 10) / 10 + ',' + Math.round(b.y), b.dir > 0 ? 'R' : 'L', ok ? 'taken' : 'refused: ' + state.refusal.code]); }
      else who[i] = null;
    }
    step(state, dt);
    // nothing more to come: all orders given (or never to be), nobody getting anywhere
    if (state.stuck && done.every((d, i) => d || true)) { quiet += dt; if (quiet > after) break; } else quiet = 0;
  }
  const out = state.lems.filter(live);
  return {home: state.home, lost: state.lost, out: out.length, time: +state.time.toFixed(1), over: state.over, stuck: state.stuck, counts: {...state.counts}, taps, ev, state,
    left: out.map((b) => `${b.id}:${b.state}@${Math.round(b.x)},${Math.round(b.y)}`)};
}
export const show = (r, full) => {
  console.log(`home ${r.home} lost ${r.lost} out ${r.out} t=${r.time} over=${r.over} stuck=${r.stuck} left in tray ${JSON.stringify(r.counts)}`);
  for (const t of r.taps) console.log('   tap', t.join(' '));
  if (full) for (const e of r.ev) console.log('      ', e.join(' '));
  if (r.left.length) console.log('   still out:', r.left.join(' '));
};
// A copy of a running game (the grids that change are copied, the others shared), to branch from.
export function clone(s) {
  const g = s.grid, grid = {solid: g.solid.slice(), hard: g.hard, water: g.water, wood: g.wood.slice(), dug: g.dug.slice(), earth: g.earth, stair: g.stair.slice()};
  const c = Object.assign({}, s, {grid, counts: {...s.counts}, lems: s.lems.map((b) => Object.assign({}, b, {aim: b.aim ? {...b.aim} : null})), seen: new Set(s.seen), emit: () => {}});
  return c;
}
// carry on from a (cloned) state with orders, as play() does
export function carry(state, orders, {dt = 1 / 30, until = 1e9, maxT = 420, quietFor = 40, stopWhen = null} = {}) {
  const done = new Array(orders.length).fill(0), names = {}, taps = []; let quiet = 0;
  while (!state.over && state.time < Math.min(until, maxT)) {
    for (let i = 0; i < orders.length; i++) {
      if (done[i]) continue; const o = orders[i];
      if (o.need && !o.need.every((n) => names[n])) continue;
      const b = state.lems.find((b) => live(b) && (o.release ? b.state === 'guard' : o.free || walking(b)) && o.w(b, state, state.time));
      if (!b) continue;
      const ok = o.release ? release(state, b) : give(state, b, o.job);
      if (ok || !o.retry) { done[i] = 1; if (ok) names[o.n || o.job || 'release'] = state.time; taps.push([+state.time.toFixed(2), o.n || o.job || 'release', b.id, Math.round(b.x * 10) / 10 + ',' + Math.round(b.y), b.dir > 0 ? 'R' : 'L', ok ? 'taken' : 'refused: ' + state.refusal.code]); }
    }
    step(state, dt);
    if (stopWhen && stopWhen(state)) break;
    if (state.stuck) { quiet += dt; if (quiet > quietFor) break; } else quiet = 0;
  }
  const out = state.lems.filter(live);
  return {home: state.home, lost: state.lost, out: out.length, time: +state.time.toFixed(1), over: state.over, stuck: state.stuck, counts: {...state.counts}, taps, state, names,
    left: out.map((b) => `${b.id}:${b.state}@${Math.round(b.x)},${Math.round(b.y)}`), ev: []};
}
// the part of the way that every cheat with a Guard first shares: glider, a Guard up in the run, the scout's two stairs and its tunnel
export const scoutFirst = ({gid = 1, gx = 220, guardIce = true} = {}) => [
  {n: 'glide', job: 'glide', w: (b) => b.id === 0 && b.y > 296 && b.x < 240},
  {n: 'guardTop', job: 'guard', w: (b) => b.id === gid && b.y > 288 && b.x < gx},
  {n: 'build1', job: 'build', w: (b) => b.glide && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > 55 && b.x < 93},
  {n: 'tunnel1', job: 'tunnel', need: ['build1'], w: (b) => b.glide && b.dir > 0 && b.y >= 460 && b.y <= 461 && b.x > 117 && b.x < 129},
  {n: 'build2', job: 'build', need: ['tunnel1'], w: (b) => b.glide && b.dir > 0 && b.y > 461 && b.y < 525 && b.x > 167 && b.x < 195},
  ...(guardIce ? [{n: 'guardIce', job: 'guard', need: ['build2'], w: (b) => b.glide && b.dir > 0 && b.y > 600 && b.y < 603 && b.x > 360}] : []),
  {n: 'goTop', release: true, need: ['build2'], w: (b, s) => b.id === gid && s.counts.build === 0 && s.lems.every((l) => l.state !== 'build')},
];
// The intended solution in the picture's x, every tap of it movable: pass {name: {…overrides}} or {name: null} to leave one out.
export function solution(o = {}) {
  const sc = o.scout ?? 0, S = (b) => b.id === sc;
  const list = [
    {n: 'glide', job: 'glide', w: (b) => S(b) && b.y > 296 && b.y < 305 && b.x < 240},
    {n: 'dig', job: 'dig', w: (b) => b.id === (o.digBy ?? 1) && b.dir < 0 && b.y > 296 && b.y < 305 && b.x < (o.digX ?? 280)},
    {n: 'build1', job: 'build', w: (b) => S(b) && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > 55 && b.x < 93},
    {n: 'tunnel1', job: 'tunnel', retry: true, need: ['build1'], w: (b) => S(b) && b.dir > 0 && b.y >= 460 && b.y <= 461 && b.x > 117 && b.x < 129},
    {n: 'build2', job: 'build', need: ['tunnel1'], w: (b) => S(b) && b.dir > 0 && b.y > 461 && b.y < 525 && b.x > 167 && b.x < 195},
    {n: 'guard1', job: 'guard', need: ['build2'], w: (b) => S(b) && b.dir > 0 && b.y > 600 && b.y < 603 && b.x > (o.g1x ?? 360)},
    {n: 'tunnel2', job: 'tunnel', retry: true, need: o.hollowNeeds ?? ['guard1'], w: (b, s) => s.spawned >= 10 && (!o.stairDone || (s.counts.build === 0 && s.lems.every((l) => l.state !== 'build'))) && b.dir < 0 && b.y > 334 && b.y < 337 && b.x > 238 && b.x < 298},
    {n: 'slant', job: 'slant', retry: true, need: ['tunnel2'], w: (b) => b.dir < 0 && b.y > 561 && b.y < 603 && b.x > 239 && b.x < 264},
    {n: 'guard2', job: 'guard', need: ['slant'], w: (b) => b.dir < 0 && b.y > 780 && b.y < 783 && b.x < (o.g2x ?? 100) && b.x > 50},
    {n: 'release1', release: true, need: ['guard2'], w: (b, s) => b.y < 762 && s.lems.every((l) => !live(l) || l === b || l.y > 762)},
    {n: 'release2', release: true, need: ['guard2'], w: (b, s) => b.y > 762 && s.lems.every((l) => !live(l) || l === b || l.state === 'exit' || (l.y > 800 && l.x < 52))},
  ];
  return list.filter((a) => o[a.n] !== null).map((a) => (o[a.n] ? {...a, ...o[a.n]} : a)).concat(o.extra || []);
}
