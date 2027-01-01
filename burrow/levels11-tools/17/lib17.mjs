// Level 17: shared helpers. LEVEL_DIR picks another level folder (default: the working game's under-the-pond).
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
export const DIR = process.env.LEVEL_DIR || C + 'levels/under-the-pond';
export const level = JSON.parse(fs.readFileSync(DIR + '/level.json'));
export const cells = new Uint8Array(fs.readFileSync(DIR + '/mask.bin'));
export const F = 1 / 30;
// the shape's own numbers, as gen17.py has them
export const Y0 = 440, S = 548, XL = 93, XI = 153, XS = 146, W = 334, XT = 130, LOW = 503, XC = 204, XO = 293, XW = 373, XE = 416;
export const fresh = () => { const s = R.createGame(level, cells); s.deaths = []; s.log = []; s.emit = (t, d) => { if (t === 'lost') s.deaths.push({t: +s.time.toFixed(2), how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); if (t === 'digStopped') s.log.push('stop ' + d.why + ' @' + s.time.toFixed(1) + ' ' + Math.round(d.lem.x) + ',' + Math.round(d.lem.y)); }; return s; };
export const clone = (s) => { const c = structuredClone({...s, emit: null, random: null, level: null}); c.level = s.level; c.random = R.createRandom(1); const q = c; c.emit = (t, d) => { if (t === 'lost') q.deaths.push({t: +q.time.toFixed(2), how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); }; return c; };
// A careful player who carries on from wherever the game is: a guard before the water if there is none, a slant in the cave if
// nobody has dug one, a tunnel on the slope once the slope is done, a build by the front walker on the balcony, and the guard
// sent home once the stair stands. Jobs already given are left alone. `react`: seconds from the first chance to each tap.
export function carryOn(s, {guardAt = 214, slant = [104, 150], end = 300, patient = true, react = 0, onStep = null} = {}) {
  let stairAt = null; const since = {};
  const on = (b, y) => b.alive && b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 6, sol = (x, y) => R.isSolid(s, x, y);
  const due = (k, b) => { if (!b) { since[k] = null; return false; } since[k] ??= s.time; return s.time >= since[k] + react; };
  while (!s.over && s.time < end) {
    const c = s.counts, L = s.lems, ahead = (y) => L.filter((b) => on(b, y) && b.dir > 0).sort((a, b) => b.x - a.x);
    if (c.guard > 0) { const b = ahead(Y0).find((b) => b.x > guardAt && b.x < W); if (due('guard', b)) R.give(s, b, 'guard'); }
    const down = [...Array(126)].some((_, i) => !sol(i + 3, Y0 + 62));          // is there a way down past the end of the stone bed?
    if (c.slant > 0 && !down && !L.some((b) => b.alive && b.state === 'slant')) {
      const can = (b) => b.alive && b.state === 'walk' && !b.aim && b.dir < 0 && b.y < Y0 + 30 && b.x + b.y - Y0 > slant[0] && b.x + b.y - Y0 < slant[1] + 6;      // (its slope passes the stone's tip)
      const b = L.find(can); if (due('slant', b)) for (const o of L) if (can(o) && R.give(s, o, 'slant')) break;
    }
    const open = [8, 16, 24, 32, 40, 48, 56].some((k) => !sol(XC - 2, S - k)), busy = L.some((b) => b.alive && (b.state === 'slant' && patient || b.state === 'tunnel' || b.aim?.job === 'tunnel'));
    if (down && !open && !busy && c.tunnel > 0) {
      const b = L.find((b) => on(b, b.y) && b.dir > 0 && b.x < XC - 6 && b.y > LOW + 2);
      if (due('tunnel', b)) { const o = L.find((b) => on(b, b.y) && b.dir > 0 && b.x < XC - 6 && b.y > LOW + 2); if (o) R.give(s, o, 'tunnel'); }
    }
    const stair = [...Array(14)].some((_, k) => s.grid.stair[(S - 3 * k - 3) * 480 + XW + 8]), building = L.some((b) => b.alive && b.state === 'build');
    if (!stair && !building && c.build > 0) { const b = ahead(S).find((b) => b.x >= XO - 3 && b.x < XW); if (due('build', b)) R.give(s, b, 'build'); }
    if (stair && !building) stairAt ??= s.time;
    if (stairAt !== null && s.time > stairAt + 1 || s.guardsOnly) for (const b of L) if (b.alive && b.state === 'guard') R.release(s, b);
    if (onStep) onStep(s);
    R.step(s, F);
    if (s.stuck) { const g = L.filter((b) => b.alive && b.state === 'guard'); if (!g.length) break; for (const b of g) R.release(s, b); }
  }
  return s;
}
export const end = (s) => 'home ' + s.home + ' lost ' + s.lost + ' t ' + s.time.toFixed(1) + (s.stuck ? ' STUCK' : '') + (s.deaths.length ? ' ' + s.deaths.map((d) => d.how + '@' + d.t + ' ' + d.x + ',' + d.y).join(' ') : '');
