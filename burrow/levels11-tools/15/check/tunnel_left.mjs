// Every Tunnel given in the pit to a lemming that faces the shaft: refused at every moment? And how often can nobody in the pit take one?
// First back digs at every frame of the patch; looked at on every frame from the end of the dig for 12 s.   node tunnel_left.mjs X1 fps
import {fresh, clone, drop, run, tap, walks, R} from './lib.mjs';
const X1 = +(process.argv[2] ?? 345), dt = 1 / +(process.argv[3] ?? 60); const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= X1, 60, dt); tap(s, 0, 'build');
run(s, (s) => s.lems.some((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 136), 60, dt); const id = s.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 136).id;
let tries = 0, taken = [], digs = 0, none = [0, 0], tot = [0, 0], rights = 0, rref = {};
while (s.lems[id].state === 'walk' && s.lems[id].x >= 96) {
  const a = clone(s); if (tap(a, id, 'dig')) {
    digs++; const x2 = a.taps[a.taps.length - 1].x; run(a, (a) => a.log.some((l) => l.type === 'digStopped'), 90, dt); const t0 = a.time; let first = true;
    while (a.time < t0 + 12) {
      if (!first) R.step(a, dt); const P = a.lems.filter((b) => b.state === 'walk' && b.y > 345 && b.y < 392 && b.x < 142); let can = false;
      for (const b of P) { const c = clone(a), ok = tap(c, b.id, 'tunnel'); if (b.dir < 0) { tries++; if (ok) taken.push({x2, t: +(a.time - t0).toFixed(3), y: b.y}); } else { rights++; if (ok) can = true; else rref[c.refusal.code] = (rref[c.refusal.code] ?? 0) + 1; } drop(c); }
      const late = P.length > 1 ? 1 : 0; tot[late]++; if (!can) none[late]++; first = false;
    }
  } drop(a); R.step(s, dt); R.step(s, dt);
}
console.log(`first stair ${X1}, 1/${Math.round(1 / dt)} s: ${digs} dig places; left-facing tries ${tries}, taken ${taken.length}${taken.length ? `, at ${Math.min(...taken.map((t) => t.t))} to ${Math.max(...taken.map((t) => t.t))} s after the dig stopped, dig taps x ${Math.min(...taken.map((t) => t.x2))} to ${Math.max(...taken.map((t) => t.x2))}` : ''}; right-facing tries ${rights}, refused ${JSON.stringify(rref)}`);
console.log(`   nobody can take a Tunnel: ${(100 * none[0] / tot[0]).toFixed(0)}% of the time with one in the pit, ${(100 * none[1] / tot[1]).toFixed(0)}% with more`);
