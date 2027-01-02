// The Slant given to one that walks RIGHT, down the bank: where is it taken, and what comes of it?
import * as L from './lib.mjs';
const root = L.carry(L.createGame(L.level, L.cells), L.solution({slant: null, guard2: null, release1: null, release2: null}), {stopWhen: (s) => s.lems.some((b) => b.dir > 0 && b.y < 590 && b.y > 560 && b.x > 245 && b.x < 262 && b.state === 'walk')}).state;
const s = L.clone(root), res = []; const dt = 1 / 30; let frames = 0, passes = new Set();
for (let k = 0; k < 30 * 40; k++) { for (const b of s.lems) if (L.walking(b) && b.dir > 0 && b.x > 262 && b.x < 273 && b.y > 590 && b.y < 603) { passes.add(b.id + ':' + Math.floor(s.time / 4)); frames++; const c = L.clone(s); if (!L.give(c, c.lems[b.id], 'slant')) continue;
    const spent = c.counts.slant === 0; const r = L.carry(c, [{n: 'guard2', job: 'guard', w: (q) => q.y > 780 && q.y < 783 && q.dir < 0 && q.x < 120}], {maxT: 260, quietFor: 2}); res.push([b.x.toFixed(2), b.y, 'home', r.home, 'lost', r.lost, 'slant left in tray', r.counts.slant].join(' ')); } L.step(s, dt); }
console.log('moments looked at', frames, 'in', passes.size, 'passes; taken', res.length); for (const x of [...new Set(res)].slice(0, 14)) console.log('  ', x);
