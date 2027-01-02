// Cures tried on a copy of the ground in memory (the level's files are not touched).  node cure.mjs none|step|row|ramp:D|all:D
import {fresh, clone, drop, run, tap, walks, R, cells, W, setGround, where} from './lib.mjs';
import {finish, lead, inPit} from './grid_c.mjs';
const mode = process.argv[2] ?? 'none', D = +(mode.split(':')[1] ?? 0), c = cells.slice();
const set = (x, y, v) => { c[y * W + x] = v; };
if (/step|all/.test(mode)) for (let y = 402; y < 426; y++) set(382, y, y < 406 ? 0 : 4);                         // the ice step at the water one unit shorter
if (/row/.test(mode)) for (let x = 456; x < 462; x++) set(x, 363, 0);                                                // or: the corner over the hole one row shorter
if (/ramp|all/.test(mode)) for (let x = 232; x < 270; x++) { const f = Math.round(575 + D * (270 - x - 1) / 38); for (let y = 569; y < 603; y++) set(x, y, y < f ? 0 : 3); }      // the gap's floor a ramp up to the right
// the gap moved right under the chute's foot: the old gap filled, the chute goes on down D units at its own slope and ends at the wall under the door's floor
if (/wedge/.test(mode)) { for (let y = 575; y < 603; y++) for (let x = 232; x < 270; x++) set(x, y, 3);
  const wall = Math.round(330 - D / 0.553); for (let x = wall; x < 334; x++) { const f = Math.round(575 + 0.553 * (330 - x - 0.5)); for (let y = 560; y < f; y++) set(x, y, 0); for (let y = f; y < f + 14; y++) set(x, y, 3); }
  for (let y = 575; y < 575 + D + 14; y++) for (let x = wall - 10; x < wall; x++) set(x, y, 3); }
setGround(c);
const dt = 1 / 60, start = (x1, id = 0) => { const s = fresh(); run(s, (s) => s.lems[id] && walks(s.lems[id], 400, 4) && s.lems[id].x >= x1, 60); if (s.lems[id].state !== 'walk') return null; tap(s, id, 'build'); return s; };
// 1. no pit: every frame of the last 13 units
{ const h = {}; for (let ph = 0; ph < 6; ph++) { const s = fresh(); run(s, (s) => s.lems.length > 0); if (ph) R.step(s, dt * ph / 6); run(s, (s) => s.lems[0].x >= 370);
  while (s.lems[0].state === 'walk') { const a = clone(s); if (tap(a, 0, 'build')) { run(a, (a) => lead(a, 320)); tap(a, lead(a, 320).id, 'build'); run(a, (a) => a.stuck && a.time > 100, 180); h[a.home] = (h[a.home] ?? 0) + 1; } drop(a); R.step(s, dt); } drop(s); }
  console.log('no pit, first stair at every start from 370 on: home', JSON.stringify(h)); }
// the sensible play up to the cellar
const upto = (x1) => { const s = start(x1); run(s, (s) => s.lems.some((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 116)); tap(s, s.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 116).id, 'dig'); return s; };
// 2. nobody gets over the gap without a stair
{ const s = upto(345); run(s, (s) => s.lems.some((b) => inPit(b) && b.dir > 0)); tap(s, s.lems.find((b) => inPit(b) && b.dir > 0).id, 'tunnel'); run(s, null, 150); console.log('no second stair: home', s.home, 'lost', s.lost, where(s)); }
// 3. second Build to the leader, or to the one behind it, at every 6th frame while they are in the cellar; three starts of the first stair
for (const x1 of [320, 335, 345, 365, 381]) { const s = upto(x1), h = {lead: {}, behind: {}}; let f = 0; run(s, (s) => lead(s, 342)); const t0 = s.time;
  while (s.time < t0 + 3.2) { if (f++ % 6 === 0) { const L = s.lems.filter((b) => b.state === 'walk' && b.y > 560 && b.y < 604 && b.dir < 0 && b.x < 342 && b.x > 232).sort((a, b) => a.x - b.x); for (const [k, b] of [['lead', L[0]], ['behind', L[1]]]) if (b) { const a = clone(s); if (tap(a, b.id, 'build')) { finish(a, {tmax: 220}); h[k][a.home] = (h[k][a.home] ?? 0) + 1; } else h[k][a.refusal.code] = (h[k][a.refusal.code] ?? 0) + 1; drop(a); } } R.step(s, dt); }
  console.log(`first stair ${x1}: second Build to the leader: home`, JSON.stringify(h.lead), ' to the one behind: home', JSON.stringify(h.behind)); }
// 4. second Build long after everybody has come down: any lemming, either way, at every 10th frame for 12 s
{ const s = upto(345); run(s, (s) => s.lems.some((b) => inPit(b) && b.dir > 0)); tap(s, s.lems.find((b) => inPit(b) && b.dir > 0).id, 'tunnel'); run(s, null, 60); const h = {}; let f = 0;
  while (s.time < 72) { if (f++ % 10 === 0) for (const b of s.lems) { const a = clone(s), b2 = a.lems[b.id]; const z = b2.y > 577 ? 'in the gap' : b2.x < 343 ? 'cellar floor' : 'chute 2'; if (b2.state !== 'walk') { drop(a); continue; } const d = b2.dir > 0 ? 'right' : 'left'; const ok = tap(a, b.id, 'build'); if (ok) run(a, (a) => a.stuck && a.time > 130, 220); const k = `${z}, facing ${d}: ${ok ? 'home ' + a.home : 'refused'}`; h[k] = (h[k] ?? 0) + 1; drop(a); } R.step(s, dt); }
  console.log('all ten down, then the second Build:', JSON.stringify(h, null, 0)); }
