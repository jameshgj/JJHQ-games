// A parametric player: the same plan, with any one tap moved to another lemming or place. My own, not the demo.
import {R, level, fresh, clone} from './lib.mjs';
const W = level.size.w;
const top = (b) => b.y === 330 && b.state === 'walk', A = (s) => s.lems.filter((b) => b.alive && b.state !== 'dead');
export const P0 = {scoutX: 300, gR: 1, gRx: 380, glL: 1, glLx: 220, gL: 1, gLx: 190, tunX: 380, buildX: 60, wait1: 1, tunnel: true};
// gR: the how-manieth behind the right scout gets the Guard once at x>=gRx; glL: the how-manieth coming back gets the Glide once at x<=glLx;
// gL: the how-manieth coming back after the left scout gets the Guard once at x<=gLx
export function game(p = {}, {dt = 1 / 60, until = 300, hook = null, emit} = {}) {
  p = {...P0, ...p}; const died = []; let s; s = fresh((t, d) => { if (t === 'lost') died.push([+s.time.toFixed(1), +d.x.toFixed(1), Math.round(d.y), d.how]); emit?.(t, d, s); });
  const done = {}, taps = [], back = []; let stairAt = null;
  const tap = (k, ok, b) => { taps.push([k, +s.time.toFixed(1), b.id, +b.x.toFixed(1), ok || s.refusal?.code]); if (ok) done[k] = true; else done[k + 'No'] = (done[k + 'No'] ?? 0) + 1; return ok; };
  while (!s.over && s.time < until) {
    const a = A(s);
    for (const b of a) if (top(b) && b.dir < 0 && !back.includes(b.id) ) back.push(b.id);
    if (!done.g1) { const b = a.find((b) => b.id === 0 && b.x >= p.scoutX); if (b) tap('g1', R.give(s, b, 'glide'), b); }
    if (!done.gR) { const b = a.find((b) => b.id === p.gR && top(b) && b.dir > 0 && b.x >= p.gRx); if (b) tap('gR', R.give(s, b, 'guard'), b); }
    if (!done.g2) { const id = back[p.glL - 1], b = a.find((b) => b.id === id && top(b) && b.dir < 0 && b.x <= p.glLx); if (b) tap('g2', R.give(s, b, 'glide'), b); }
    if (!done.gL) { const id = back[p.glL - 1 + p.gL], b = a.find((b) => b.id === id && top(b) && b.dir < 0 && b.x <= p.gLx); if (b && tap('gL', R.give(s, b, 'guard'), b)) done.gLid = b.id; }
    if (!done.tun && p.tunnel) { const b = a.find((b) => b.id === 0 && b.state === 'walk' && !b.aim && b.y > 600 && b.dir < 0 && b.x <= p.tunX); if (b && (done.tunNo ?? 0) < 1) tap('tun', R.give(s, b, 'tunnel'), b); }
    if (!done.bld) { const b = a.find((b) => b.glide && b.id !== 0 && b.state === 'walk' && b.y > 420 && b.y < 508 && b.dir > 0 && b.x >= p.buildX); if (b && (done.bldNo ?? 0) < 1) tap('bld', R.give(s, b, 'build'), b); }
    if (done.bld && stairAt === null && !a.some((b) => b.state === 'build') && R.isStair(s, 156, (() => { for (let j = 340; j < 507; j++) if (s.grid.stair[j * W + 156]) return j; return 0; })())) stairAt = s.time;
    if (!done.r1 && stairAt !== null && s.time > stairAt + p.wait1) { const b = a.find((b) => b.state === 'guard' && (done.gLid === undefined ? b.x < 300 && b.id !== p.gR : b.id === done.gLid)); if (b) tap('r1', R.release(s, b), b); else if (done.gL || s.spawned >= 10) done.r1 = true; }
    if (done.r1 && !done.r2 && s.spawned >= 10) { const g = a.find((b) => b.state === 'guard'); if (g && a.every((l) => l === g || l.y > 338)) tap('r2', R.release(s, g), g); }
    hook?.(s, done);
    R.step(s, dt);
  }
  return {home: s.home, lost: s.lost, out: A(s).length, t: +s.time.toFixed(0), died, taps, s, stuck: s.stuck};
}
