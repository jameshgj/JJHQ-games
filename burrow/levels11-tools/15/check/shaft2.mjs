// Round 2, the shaft and its bank.  node shaft2.mjs [fps]
// A. no second stair: how and where do those die who walk off the lip? anybody left on the bank or hanging?
// B. a second stair towards the shaft by the first, second or third one back, at every step from the top of chute 1 to the lip: who dies, what is left open, where do the others end?
import {fresh, clone, drop, run, tap, walks, R, P, where, place} from './lib.mjs';
import {zone} from './onewrong.mjs';
const dt = 1 / +(process.argv[2] ?? 60); const dead = {}, left = {}; let n = 0;
for (let x1 = 318.2; x1 < 378; x1 += 2.3) { const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= x1, 60, dt); tap(s, 0, 'build'); run(s, null, 60, dt); n++;
  for (const l of s.log) if (l.type === 'lost') { const k = `${l.how} at y ${l.y}, x ${Math.floor(l.x)}`; dead[k] = (dead[k] ?? 0) + 1; } for (const b of s.lems) if (b.alive) { const z = zone(s, b).replace(/ [<>].*/, ''); left[z] = (left[z] ?? 0) + 1; } drop(s); }
console.log(`A. ${n} first stairs, no second: deaths`, JSON.stringify(dead), ' the others are in:', JSON.stringify(left));
const H = {}, odd = [], out = [];
for (const x1 of [320, 345, 377]) for (const K of [1, 2, 3]) {
  const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= x1, 60, dt); tap(s, 0, 'build'); const b = s.lems.length >= K + 1 ? null : null; run(s, (s) => s.lems[K] && s.lems[K].dir < 0 && s.lems[K].y < 340 && s.lems[K].x < 233, 60, dt); let f = 0;
  while (s.lems[K].state === 'walk' && s.time < 60) {
    const q = s.lems[K]; if (f++ % (K === 1 ? 1 : 3) === 0 && q.dir < 0) {
      const x = q.x, c = clone(s), gone = s.lems.filter((o) => !o.alive || o.state === 'dead' || (o.y > 335 && o.x < P.shaft) || (o !== q && o.y < 340 && o.x < x && o.dir < 0)).length; if (tap(c, K, 'build')) {
        run(c, (c) => c.time > s.time + 75, 300, dt); const E = c.log.filter((l) => l.type === 'step' && l.len < 0).slice(-1)[0], end = Math.floor(E.x0 + E.len) + 0;
        let w = end; const stand = (i) => { for (let y = E.top - 9; y <= E.top + 9; y++) if (R.isGround(c, i, y + 0.5) && !R.isGround(c, i, y - 0.5)) return true; return false; }; while (w > 0 && !stand(w - 0.5)) w--;
        const slot = end - w, more = c.lost - gone, over = end < 70, z = {}; for (const o of c.lems) if (o.alive) { const k = zone(c, o).replace(/ [<>].*/, ''); z[k] = (z[k] ?? 0) + 1; }
        const where2 = x > 136 ? 'hill 136 up' : x >= 96 ? 'snow patch' : 'bare stone', k = `${where2}: ${more === 0 ? 'holds all' : 'not all held'}${more ? (over ? `, slot ${slot <= 12 ? 'NARROW ' : ''}${slot > 12 ? 'over 12' : slot}` : ', ends on the stone') : ''}`; H[k] = (H[k] ?? 0) + 1;
        if (K === 1) out.push({x1, x, more, end, slot}); const rest = Object.keys(z).filter((k) => !/cellar right|chute 2/.test(k)); if (rest.length) odd.push(`x1 ${x1} back ${K} x ${x.toFixed(1)}: ${JSON.stringify(z)} ${where(c)}`);
      } drop(c); }
    R.step(s, dt);
  } drop(s);
}
console.log('B. second stair towards the shaft:'); for (const k of Object.keys(H).sort()) console.log('  ', k, H[k]);
for (const x1 of [320, 345, 377]) { let cur = null, L = []; for (const r of out.filter((r) => r.x1 === x1)) { if (cur && cur.m === r.more) cur.b = r.x; else L.push(cur = {m: r.more, a: r.x, b: r.x, end: r.end, slot: r.slot}); } console.log(`   first back, first stair ${x1}:`, L.map((o) => `x ${o.a.toFixed(0)}-${o.b.toFixed(0)} ${o.m ? o.m + ' die (end x ' + o.end + ', slot ' + o.slot + ')' : 'holds'}`).join('; ')); }
console.log('anybody alive anywhere but in the cellar or on chute 2 after 75 s:', odd.length); for (const o of odd.slice(0, 8)) console.log('   ', o.slice(0, 260));
