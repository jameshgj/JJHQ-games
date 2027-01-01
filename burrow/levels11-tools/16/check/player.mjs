// A careful player who goes on from ANY state with whatever is left in the tray. It looks at the picture 5 times a second and does one tap at a time.
// It knows four things: a stair to the left wall, a tunnel over the ice, the Guard on the ridge, the rescue from the pit.
import {act, tick, R} from './lib.mjs';
const DEF = {buildX: 346, tunX: 240, guardX: 130, pitX: 24, guard: true, relAt: 'end', pitMin: 1, noMore: false};
export const inRoom = (b) => b.x > 217 && b.x < 357 && b.y < 403;
export const inPit = (b) => b.x < 66.5 && b.y > 409;
export const onRidge = (b) => b.x > 60 && b.x < 157 && b.y > 389 && b.y < 409;
export const below = (b) => b.y > 430 && b.x > 150;
// could a left-walker get from the left end of the room out over the ice? (an opening at some height of the feet 340..377 through x 218..184)
export function roomOpen(s) {
  for (let y = 377; y >= 330; y--) { let ok = true; for (let x = 219; x > 183 && ok; x--) for (let k = 2; k <= 15; k++) if (R.isGround(s, x, y - k)) { ok = false; break; } if (ok) return true; }
  return false;
}
// is there a stair (or anything) that lifts a left-walker on to the ice step? Walk one from the right wall in thought.
export function climbs(s, dir, x, y, goal) {
  for (let n = 0; n < 900; n++) { const nx = x + dir * 0.5; let on = null;
    for (let k = 9; k >= -9; k--) if (R.isSolid(s, nx, y - k + 0.5) && !R.isSolid(s, nx, y - k - 0.5)) { on = k; break; }
    if (on === null) { if (R.isGround(s, nx, y - 12)) return goal(x, y); x = nx; while (!R.isSolid(s, x, y + 0.5)) y++; if (goal(x, y)) return true; continue; }     // a drop
    if (R.isGround(s, nx, y - on - 12)) return goal(x, y); x = nx; y -= on; if (goal(x, y)) return true; }
  return false;
}
export const pitOpen = (s) => { for (let y = 456; y >= 424; y--) { let ok = true; for (let x = 67; x < 155 && ok; x++) for (let k = 2; k <= 15; k++) if (R.isGround(s, x, y - k)) { ok = false; break; } if (ok) return true; } return false; };

export function carryOn(s, opt = {}) {
  const o = {...DEF, ...opt}, end = s.time + (o.max ?? 260); let next = 0;
  while (!s.over && s.time < end) {
    if (s.n >= next) { next = s.n + 12; think(s, o); }
    tick(s);
  }
  return s;
}
function think(s, o) {
  const live = s.lems.filter((b) => b.alive), walk = live.filter((b) => b.state === 'walk' && !b.aim && b.turn <= 0);
  const busy = live.some((b) => b.state === 'build' || b.state === 'tunnel' || b.aim);
  const guard = live.find((b) => b.state === 'guard'), left = s.counts;
  const room = live.filter(inRoom), pit = live.filter(inPit);
  // 1. the room. What counts is what one sees: somebody standing above the ice at the left wall.
  if (live.some((b) => b.state === 'build')) s.lastBuild = s.time;
  const high = room.filter((b) => b.dir < 0 && b.x < o.tunX && b.y <= 386);
  if (room.length && !roomOpen(s) && !busy) {
    if (high.length && left.tunnel) { const b = walk.find((b) => high.includes(b)); if (b) { act(s, b.id, 'tunnel'); return; } }
    const up = climbs(s, -1, 352, 400, (x, y) => x < 219.5 && y <= 377), waited = s.lastBuild === undefined || s.time - s.lastBuild > 14;
    if (!up && waited && left.build) { const b = walk.find((b) => inRoom(b) && b.dir < 0 && b.x > o.buildX && b.x < o.buildX + 9); if (b) { act(s, b.id, 'build'); return; } }
  }
  // 2. the Guard on the ridge: on the first one that comes, if one is left
  if (o.guard && left.guard && !guard) { const b = walk.filter((b) => onRidge(b) && b.dir < 0 && b.x <= o.guardX && b.x > 68).sort((p, q) => p.x - q.x)[0]; if (b) { act(s, b.id, 'guard'); return; } }
  // 3. nobody else above: send the guard on
  if (guard && live.every((b) => b === guard || below(b) || inPit(b))) {
    if (o.relAt === 'end' ? live.every((b) => b === guard || below(b) || (inPit(b) && !left.build)) || onRidge(guard) : true) { act(s, guard.id, 'release'); return; }
  }
  // a guard that stands in the way (not on the ridge) is sent on as soon as it has someone to follow
  if (guard && !onRidge(guard) && !below(guard) && (o.freeGuard ?? true) && (roomOpen(s) || (o.freeGuard === 'now' && guard.t > 2))) { act(s, guard.id, 'release'); return; }
  // 4. the pit: when everybody who will come is in it
  if (pit.length >= o.pitMin && !busy && !pitOpen(s) && live.every((b) => b === guard || inPit(b) || below(b))) {
    const up = climbs(s, 1, 13, 467, (x, y) => x > 65 && y <= 456);
    if (up && left.tunnel) { const b = walk.find((b) => inPit(b) && b.dir > 0 && b.y <= 462 && b.x > 40); if (b) { act(s, b.id, 'tunnel'); return; } }
    if (!up && left.build) { const b = walk.find((b) => inPit(b) && b.dir > 0 && b.x > o.pitX - 8 && b.x < o.pitX + 6); if (b) { act(s, b.id, 'build'); return; } }
  }
}
