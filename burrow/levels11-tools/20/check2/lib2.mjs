// Second checker's own library for Level 20 (the mended shape). x is the PICTURE's x: the burrow is on the right, the band sets off to the left (dir -1).
// Floors: run 330 (x 393..234), climb to 272 at x 137, step to 264 (x 137..102, the lip) | hollow 366 (x 243..329) | first rocks 463..523 (x 47..107), kerb 481, ledge 491 (x 117..129)
// second rocks 501..555 (x 159..209), pit 537 (x 217..229), shelf 519 (x 229..278) | bank 592..632 (x 239..270), ice floor 632 (x 270..410) | last room 812 (x 50..466), well 904, door x 358.
import fs from 'node:fs';
import {createGame, step, give, release, finish, createRandom, isSolid, isHard, isStair} from '/home/claude/work/critter/engine/rules.js';
export {createGame, step, give, release, finish, createRandom, isSolid, isHard, isStair};
const dir = '/home/claude/work/critter/levels/last-light/';
export const level = JSON.parse(fs.readFileSync(dir + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(process.env.CHECK_MASK || dir + 'mask.bin'));
export const JOBS = ['guard', 'dig', 'tunnel', 'slant', 'glide', 'build'];
export const live = (b) => b.alive && b.state !== 'dead';
export const walking = (b) => b.state === 'walk' && !b.aim;
export const mk = (tray = null, emit) => { const s = createGame(level, cells, emit); if (tray) Object.assign(s.counts, tray); return s; };
export function clone(s, shareGrid = false) {
  const g = s.grid, grid = shareGrid ? g : {solid: g.solid.slice(), hard: g.hard, water: g.water, wood: g.wood.slice(), dug: g.dug.slice(), earth: g.earth, stair: g.stair.slice()};
  return Object.assign({}, s, {grid, counts: {...s.counts}, lems: s.lems.map((b) => Object.assign({}, b, {aim: b.aim ? {...b.aim} : null})), seen: new Set(s.seen), emit: () => {}});
}
export const room = (b) => { if (!b) return ''; const {x, y} = b; return y < 320 && x > 392 ? 'burrow' : y < 331 ? (x < 137 ? 'run top' : x < 234 ? 'run climb' : x >= 248 && x <= 298 ? 'run patch' : 'run') : y < 367 && x > 224 ? 'hollow' : x < 107 && y < 524 ? 'rocks 1' : x < 117 && y < 500 ? 'kerb 1' : x < 129.5 && y < 500 ? 'ledge' : x < 159 && y < 500 ? 'scout tunnel'
  : x < 217 && y < 556 ? 'rocks 2' : x < 229 && y > 520 && y < 540 ? 'pit' : x < 229 && y < 540 ? 'stair 2' : x < 279 && y < 521 ? 'shelf' : y < 633 && x > 269.9 ? 'ice floor' : y < 633 && x > 238 ? 'bank' : x < 52 && y > 813 ? 'well' : y < 811 ? 'slope/air' : 'last room'; };
// ---- a sensible player: the order of the solution, by role and not by number, each tap movable. o: {name: null} leaves one out, {name: {w}} changes its place
const runY = (b) => b.y >= 263 && b.y <= 331;
export const orders = (o = {}) => { const scout = (b) => b.glide; const P = {gx: 240, dx: 280, b1: 55, b2: 167, g1x: 360, g2x: 100, slx: 262, ...o.P};
  const list = [
    {n: 'glide', job: 'glide', w: (b, s) => runY(b) && b.dir < 0 && b.x < P.gx && b.x > 95 && !s.lems.some((l) => live(l) && l !== b && l.dir < 0 && runY(l) && l.x < b.x)},
    {n: 'dig', job: 'dig', w: (b, s) => runY(b) && b.dir < 0 && !b.glide && b.x < P.dx && b.x > 250 && (s.counts.glide === 0 ? s.lems.some((l) => live(l) && l.glide && (l.x < b.x || l.y > 400) || (!live(l) && l.glide)) : s.lems.some((l) => live(l) && l.x < b.x && l.id < b.id))},
    {n: 'build1', job: 'build', w: (b) => scout(b) && b.dir > 0 && room(b) === 'rocks 1' && b.x > P.b1 && b.x < 95},
    {n: 'tunnel1', job: 'tunnel', need: ['build1'], w: (b) => scout(b) && b.dir > 0 && b.y > 470 && b.y <= 491 && b.x > 117 && b.x < 129.5},
    {n: 'build2', job: 'build', need: ['tunnel1'], w: (b) => scout(b) && b.dir > 0 && room(b) === 'rocks 2' && b.x > P.b2 && b.x < 205},
    {n: 'guard1', job: 'guard', need: ['build2'], w: (b) => scout(b) && b.dir > 0 && room(b) === 'ice floor' && b.x > P.g1x},
    {n: 'tunnel2', job: 'tunnel', need: ['guard1'], w: (b, s) => s.spawned >= 10 && s.lems.every((l) => l.state !== 'build') && b.dir < 0 && room(b) === 'hollow' && b.x < 298},
    {n: 'slant', job: 'slant', need: ['tunnel2'], w: (b) => b.dir < 0 && room(b) === 'bank' && b.x > 239 && b.x < P.slx},
    {n: 'guard2', job: 'guard', need: ['slant'], w: (b, s) => b.dir < 0 && b.y > 810 && b.y < 813 && b.x < P.g2x && b.x > 51 && !s.lems.some((l) => live(l) && l !== b && l.y > 810 && l.y < 813 && l.dir < 0 && l.x < b.x && l.x > 51)},
    {n: 'release1', release: true, need: ['guard2'], w: (b, s) => b.y < 792 && s.lems.every((l) => !live(l) || l === b || l.y > 792)},
    {n: 'release2', release: true, need: ['guard2'], w: (b, s) => b.y > 792 && s.lems.every((l) => !live(l) || l === b || l.state === 'exit' || l.y > 822)},
  ];
  return list.filter((a) => o[a.n] !== null).map((a) => (o[a.n] ? {...a, ...o[a.n]} : a)).concat(o.extra || []); };
// carry a game on with such orders. A refused tap is tried again (retry unless once: true). done: names already given
export function carry(s, list, {dt = 1 / 30, maxT = 420, quietFor = 3, stopWhen = null, names = {}, on = null} = {}) {
  const taps = []; let quiet = 0; names = {...names}; const spent = list.map((o) => o.n in names), no = {}; let fall = 0;
  while (!s.over && s.time < maxT) {
    for (let i = 0; i < list.length; i++) { const o = list[i]; if (spent[i]) continue; if (o.need && !o.need.every((n) => n in names)) continue;
      const b = s.lems.find((b) => live(b) && (o.release ? b.state === 'guard' : o.free || walking(b)) && o.w(b, s, s.time)); if (!b) continue;
      const at = [+s.time.toFixed(2), o.n, '#' + b.id, b.x.toFixed(1) + ',' + Math.round(b.y), b.dir > 0 ? 'R' : 'L'];
      const ok = o.release ? release(s, b) : give(s, b, o.job); if (ok) { spent[i] = true; names[o.n] = s.time; taps.push([...at, 'taken']); } else { if (!no[o.n]) taps.push([...at, 'refused ' + s.refusal.code]); no[o.n] = 1; if (o.once) spent[i] = true; } }
    step(s, dt); if (on) on(s);
    for (const b of s.lems) if (b.state === 'fall' && !b.gliding && b.alive && b.fall > fall) fall = b.fall;
    if (stopWhen && stopWhen(s)) break;
    if (s.stuck) { quiet += dt; if (quiet > quietFor) break; } else quiet = 0;
  }
  return {s, home: s.home, lost: s.lost, t: +s.time.toFixed(1), stuck: s.stuck, over: s.over, taps, names, left: s.lems.filter(live).map((b) => '#' + b.id + ' ' + room(b) + ' ' + b.state[0] + Math.round(b.x)), fall, counts: {...s.counts}};
}
export const play = (o = {}, opt = {}) => carry(mk(opt.tray), orders(o), opt);
export const tell = (r) => `home ${r.home} lost ${r.lost}${r.stuck ? ' STUCK' : ''}${r.over ? ' over' : ''} t ${r.t}` + (r.left.length ? ' | out: ' + r.left.join(', ') : '') + ' | tray ' + JSON.stringify(Object.fromEntries(Object.entries(r.counts).filter((e) => e[1])));
