// The thin strips where a stair that looks long enough fails: where does the last twig end, how far from the ice, how far below its top?
import {newGame, tick, R} from './lib.mjs'; import {tapWhen, crossing} from './common.mjs'; import {inPit} from './player.mjs';
const look = (x, dir, y, face, top) => { const s = newGame(); if (y > 450) { tapWhen(s, crossing(346, -1, 399, 401), 'build'); tapWhen(s, crossing(235, -1, 360, 386), 'tunnel'); while (!(s.lems.length === 10 && s.lems.every((b) => b.alive && inPit(b)))) tick(s); }
  const r = tapWhen(s, crossing(x, dir, y - 1, y + 1), 'build', 40); if (!r?.ok) return 'refused'; while (r.b.state === 'build') tick(s);
  let end = null, t = null; for (let i = face - dir; i !== x; i -= dir) { for (let j = y - 45; j < y; j++) if (R.isStair(s, i + .5, j + .5)) { end = i; t = j; break; } if (end !== null) break; }
  const from = s.time; let over = false; while (s.time < from + 25 && !over) { tick(s); over = s.lems.some((b) => b.alive && (dir < 0 ? b.x < 227 && b.y <= 377 && b.y > 300 : b.x > 57 && b.x < 67 && b.y <= 456 && b.y > 440 && b.dir > 0 && b.state === 'walk')); }
  return end === null ? 'no twig near' : `gap ${Math.abs(face - end) - 1}, ${t - top} below the top, ${over ? 'they get up' : 'NOBODY gets up'}`; };
const show = (name, xs, f) => { let last = null, a = 0; const o = []; for (const x of xs) { const k = f(x); if (k !== last) { if (last) o.push(`x ${a}..${p}: ${last}`); last = k; a = x; } var p = x; } o.push(`x ${a}..${p}: ${last}`); console.log(name + '\n   ' + o.join('\n   ')); };
show('room, walking left, ice face 228, top 377', Array.from({length: 20}, (_, i) => 296 - i), (x) => look(x, -1, 400, 227, 377));
show('pit, walking right, ice face 56, top 456', Array.from({length: 20}, (_, i) => 26 + i), (x) => look(x, 1, 467, 56, 456));
