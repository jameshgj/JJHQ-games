// The three tries of the blind first look, played in the engine.
import {fresh, run, tap, clone, drop, sum, where, walks, R} from './lib.mjs';
const P = (n, s) => console.log(n, JSON.stringify(sum(s)), 'taps', s.taps.map((t) => `${t.t}s ${t.job} to ${t.id} at ${t.x},${t.y}${t.dir > 0 ? '>' : '<'}${t.ok ? '' : ' REFUSED ' + t.why}`).join('; '),
  '\n     lost', s.log.filter((l) => l.type === 'lost').map((l) => `${l.t}s ${l.how}`).join(', '), '| stuck at', s.log.filter((l) => l.type === 'stuck').map((l) => l.t).join(',') || '-', '\n     at the end', where(s));
const back = (s) => s.lems.filter((b) => walks(b, 330) && b.dir < 0).sort((a, b) => a.x - b.x)[0];
const shore = (x) => (s) => s.lems[0] && walks(s.lems[0], 400) && s.lems[0].x >= x;
// first: between the ramp's foot and the water, nothing else
for (const x of [325, 345, 365]) { const s = fresh(); run(s, shore(x)); tap(s, 0, 'build'); run(s, null, 120); P(`FIRST, build at ${x}:`, s); }
// second: the same, and the first to come back digs in the patch; nothing else
for (const x of [345]) { const s = fresh(); run(s, shore(x)); tap(s, 0, 'build'); run(s, (s) => back(s)?.x <= 118); tap(s, back(s).id, 'dig'); run(s, null, 150); P(`SECOND, build at ${x}, dig at 118:`, s); }
// "building at the left edge tempts me too": the first to come back builds over the shaft
for (const x2 of [90, 75, 60]) { const s = fresh(); run(s, shore(345)); tap(s, 0, 'build'); run(s, (s) => back(s)?.x <= x2); tap(s, back(s).id, 'build'); run(s, null, 150); P(`SECOND b, second stair over the shaft from ${x2}:`, s); }
// third: dig, then a tunnel right out of that hole into the hollow, as soon as the dig is done (first lemming in the pit that faces right)
const pit = (s) => s.lems.filter((b) => b.state === 'walk' && b.x > 90 && b.x < 140 && b.y > 340 && b.y < 395);
const gapper = (s) => s.lems.filter((b) => walks(b, 575) && b.dir < 0 && b.x < 326 && b.x > 272).sort((a, b) => a.x - b.x)[0];
for (const when of ['dig done', '2 s later', '10 s later']) for (const second of [true, false]) {
  const s = fresh(); run(s, shore(345)); tap(s, 0, 'build'); run(s, (s) => back(s)?.x <= 118); tap(s, back(s).id, 'dig');
  let t0 = null, built = !second, tunnelled = false; const wait = {'dig done': 0, '2 s later': 2, '10 s later': 10}[when];
  while (!s.over && s.time < 200) {
    R.step(s, 1 / 60);
    if (t0 === null && s.log.some((l) => l.type === 'digStopped')) t0 = s.time;
    if (!built) { const g = gapper(s); if (g && g.x <= 310) built = tap(s, g.id, 'build'); }
    if (!tunnelled && t0 !== null && s.time >= t0 + wait) { const p = pit(s).find((b) => b.dir > 0 && b.turn <= 0); if (p) tunnelled = tap(s, p.id, 'tunnel'); }
  }
  P(`THIRD, tunnel ${when}, ${second ? 'second stair over the gap' : 'no second stair'}:`, s);
}
// third b: as late as possible, accept losing two; second stair over the gap
for (const x of [370, 376, 381, 382.2, 382.6]) { const s = fresh(); run(s, shore(x)) ; if (s.lems[0].state !== 'walk') { console.log('drowned', x); continue; } tap(s, 0, 'build'); run(s, gapper, 200); const g = gapper(s); if (g) tap(s, g.id, 'build'); run(s, null, 200); P(`THIRD b, build as late as ${x}, second stair over the gap:`, s); }
