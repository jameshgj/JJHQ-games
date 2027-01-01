// Build given inside the gap: does it ever lead out? And what has the player left afterwards?
import {fresh, clone, drop, run, tap, walks, R, sum, where} from './lib.mjs';
// lemming 0 misses the gap's edge and falls in; Build to it at every frame of its first 6 s in there, others held by the pit
const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 345); tap(s, 0, 'build');
const back = (s) => s.lems.find((b) => walks(b, 330) && b.dir < 0 && b.x <= 118 && b.x > 100);
run(s, back); tap(s, back(s).id, 'dig');
run(s, (s) => s.lems[0].state === 'walk' && s.lems[0].y > 600);
const t0 = s.time, res = {}; let eg = null;
console.log('lemming 0 lands in the gap at', t0.toFixed(2), 's; the others:', where(s));
while (s.time < t0 + 6) {
  const c = clone(s); const b = c.lems[0];
  const key0 = `${b.dir > 0 ? 'right' : 'left'}`;
  if (!tap(c, 0, 'build')) { const k = key0 + ' refused ' + c.refusal.code; res[k] = (res[k] ?? 0) + 1; }
  else { run(c, (c) => c.time > t0 + 40); const out = c.lems.filter((o) => o.alive && o.y > 560 && o.y < 592 && o.x < 232).length, k = key0 + ` TAKEN, pieces ${c.log.filter((l) => l.type === 'step' && l.top > 560).length}, got out to the left ${out + c.home}`; res[k] = (res[k] ?? 0) + 1; eg ??= [c.taps, where(c)]; }
  drop(c); R.step(s, 1 / 60);
}
console.log(res); console.log(JSON.stringify(eg));
