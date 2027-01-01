// Level 17: shared helpers. LEVEL_DIR picks another level folder (default: the working game's under-the-pond).
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
export const DIR = process.env.LEVEL_DIR || C + 'levels/under-the-pond';
export const level = JSON.parse(fs.readFileSync(DIR + '/level.json'));
export const cells = new Uint8Array(fs.readFileSync(DIR + '/mask.bin'));
export const F = 1 / 30;
// the shape's own numbers, as gen17.py has them
export const Y0 = 440, S = 538, YE = 400, XL = 100, A = 157, W = 244, XC = 268, XH = 282, XO = 300, XW = 368, XE = 412, BAND = 30;
export const fresh = () => { const s = R.createGame(level, cells); s.deaths = []; s.log = []; s.emit = (t, d) => { if (t === 'lost') s.deaths.push({t: +s.time.toFixed(2), how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); if (t === 'digStopped') s.log.push('stop ' + d.why + ' @' + s.time.toFixed(1) + ' ' + Math.round(d.lem.x) + ',' + Math.round(d.lem.y)); }; return s; };
export const clone = (s) => { const c = structuredClone({...s, emit: null, random: null, level: null}); c.level = s.level; c.random = R.createRandom(1); const q = c; c.emit = (t, d) => { if (t === 'lost') q.deaths.push({t: +q.time.toFixed(2), how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); }; return c; };
// A careful player who carries on from wherever the game is: slants if nobody has, tunnels from the shelf, builds on the
// balcony with the front walker, and sends a guard walking once the stair stands. `guardAt`: 'shore' (first walker in the
// slot), 'entry' (the second one, on the ledge) or null. Jobs already given are left alone.
export function carryOn(s, {guardAt = 'entry', slant = [110, 160], end = 300, tunnelFrom = S - 28, patient = true, react = 0, onStep = null} = {}) {
  let t0 = null, first = null, opened = null;
  const on = (b, y) => b.alive && b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 6;
  while (!s.over && s.time < end) {
    const c = s.counts, L = s.lems;
    if (guardAt === 'entry' && c.guard > 0) { const b = L.find((b) => b.id === 1 && on(b, YE) && b.dir > 0 && b.x > 82); if (b) R.give(s, b, 'guard'); }
    if (guardAt === 'shore' && c.guard > 0) { const b = L.find((b) => on(b, Y0) && b.dir > 0 && b.x > 205); if (b) R.give(s, b, 'guard'); }
    if (c.slant > 0) for (const b of L) if (on(b, Y0) && b.dir > 0 && b.x > slant[0] && b.x < slant[1]) { if (R.give(s, b, 'slant')) break; }
    const open = [8, 16, 24, 32, 40].some((k) => !R.isSolid(s, XC - 2, S - k)) || (patient && L.some((b) => b.alive && b.state === 'slant'));
    if (!open && c.tunnel > 0 && !L.some((b) => b.alive && (b.state === 'tunnel' || b.aim?.job === 'tunnel')))
      for (const b of L) if (b.alive && b.state === 'walk' && !b.aim && b.dir > 0 && b.y > tunnelFrom && b.x < XC) { if (R.give(s, b, 'tunnel')) break; }
    const stair = s.grid.stair[(S - 12) * 480 + XW + 8] || s.grid.stair[(S - 15) * 480 + XW + 8] || [3, 6, 9, 12, 15, 18, 21, 24, 27].some((k) => s.grid.stair[(S - k) * 480 + XW + 8]);
    if (!stair && c.build > 0 && !L.some((b) => b.alive && b.state === 'build')) {
      const b = L.filter((b) => on(b, S) && b.dir > 0 && b.x > XO - 2 && b.x < XW).sort((a, b) => b.x - a.x)[0];
      if (b) { first ??= s.time; if (s.time >= first + react) { if (R.give(s, b, 'build')) t0 = s.time; } } else first = null;
    }
    if (t0 !== null && s.time > t0 + 10.5 || s.guardsOnly) for (const b of L) if (b.alive && b.state === 'guard') R.release(s, b);
    if (onStep) onStep(s);
    R.step(s, F);
    if (s.stuck && !L.some((b) => b.alive && b.state === 'guard')) break;
    if (s.stuck) for (const b of L) if (b.alive && b.state === 'guard') R.release(s, b);
  }
  return s;
}
export const end = (s) => 'home ' + s.home + ' lost ' + s.lost + ' t ' + s.time.toFixed(1) + (s.stuck ? ' STUCK' : '') + (s.deaths.length ? ' ' + s.deaths.map((d) => d.how + '@' + d.t + ' ' + d.x + ',' + d.y).join(' ') : '');
