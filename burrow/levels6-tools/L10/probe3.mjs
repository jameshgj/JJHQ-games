import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const out = new Map(); let t0 = null, st;
play(L, {end: 80, extra: (s) => {
  st = s;
  if (t0 === null) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - 224) < 2 && l.y >= 426 && l.y <= 454); if (b && R.give(s, b, 'build')) t0 = s.time; return; }
  if (s.time < t0 + 14) return;
  for (const b of s.lems) if (b.alive && b.state === 'walk' && b.x > 150 && b.x < 230 && b.y > 380 && b.y < 450) {
    const k = Math.round(b.x / 6) * 6 + ' y' + Math.round(b.y) + (b.dir > 0 ? ' R' : ' L');
    if (out.has(k)) continue;
    const c = JSON.stringify(s.counts), snapshot = {state: b.state, aim: b.aim};
    // try on a copy of the game
    const copy = structuredClone({...s, emit: undefined, script: undefined, random: undefined}); copy.emit = () => {}; copy.random = s.random;
    const cb = copy.lems.find((l) => l.id === b.id);
    out.set(k, R.give(copy, cb, 'dig') ? 'taken ' + cb.state + (cb.aim ? ' aim ' + Math.round(cb.aim.x) : '') : copy.refusal.text);
  }
}});
console.log([...out].sort((a, b) => parseInt(a[0]) - parseInt(b[0])).map(([k, v]) => k + ': ' + v).join('\n'));
