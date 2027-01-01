import {newGame, act, tick, R} from './lib.mjs';
import {carryOn} from './player.mjs';
export const ranges = (rows) => { const out = []; for (const [x, k] of rows) { const l = out.at(-1); if (l && l.k === k && Math.abs(x - l.b) <= 1.001) l.b = x; else out.push({a: x, b: x, k}); } return out.map((r) => `${r.a}${r.b !== r.a ? '..' + r.b : ''}: ${r.k}`).join('\n   '); };
// run until find(s) gives a lemming, tap it; false if it never came in `wait` s
export function tapWhen(s, find, job, wait = 60) { const end = s.time + wait; while (s.time < end && !s.over) { const b = find(s); if (b) return {ok: act(s, b.id, job), b}; tick(s); } return null; }
// first walker to CROSS x in direction dir within a height band
export function crossing(x, dir, y0, y1, who = () => true) { const was = new Map(); return (s) => { let hit = null; for (const b of s.lems) { if (!b.alive || b.state !== 'walk' || b.aim || b.turn > 0 || b.land > 0) { was.delete(b.id); continue; } const p = was.get(b.id); was.set(b.id, b.x); if (!hit && b.dir === dir && b.y >= y0 && b.y <= y1 && who(b, s) && ((p !== undefined && (p - x) * dir < 0 && (b.x - x) * dir >= 0))) hit = b; } return hit; }; }
export const res = (s) => `${s.home} home` + (s.lost ? ` ${s.lost} LOST` : '') + (s.over ? '' : ' NOT OVER');
export const leftOf = (s) => `G${s.counts.guard}T${s.counts.tunnel}B${s.counts.build}`;
