// Once the stair stands: one Tunnel tapped on the first left-walker to reach a place on it, or on the floor on the way to it, for every
// good place of the first Build. Then the Guard on the first one on the ridge. Lists the places where the tap is refused or ten do not get home.
// Usage: node tunnelspots.mjs [step between Builds] [step between Tunnels]
import {L, R, walk, noB, onRidge} from './h.mjs';
const sb = +(process.argv[2] ?? 5), st = +(process.argv[3] ?? 4); let tries = 0, ok = 0, none = 0; const bad = [];
for (let xb = 291; xb <= 356; xb += sb) for (let xt = 219; xt <= 355; xt += st) for (const floor of [false, true]) {
  const s = R.createGame(L.level, L.cells); let built = 0, t = null, g = false;
  while (!s.over && s.time < 120 && !s.stuck) {
    for (const b of s.lems) { if (!walk(b) || b.dir > 0) continue;
      if (!built && b.y === 400 && b.x <= xb && b.x > xb - 1.5 && R.give(s, b, 'build')) built = b.x;
      else if (built && !t && noB(s) && b.x <= xt && b.x > xt - 1 && b.y > 340 && (b.y > 399) === floor) { const y = b.y; t = R.give(s, b, 'tunnel') ? {x: b.x, y} : {x: b.x, y, no: s.refusal.text}; }
      else if (t && !t.no && !g && onRidge(b) && b.x < 145) g = R.give(s, b, 'guard'); }
    if (t?.no || (built && !t && s.time > 60)) break;
    R.step(s, 1 / 60); if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
  }
  if (!t) { none++; continue; } tries++;
  if (s.home === 10) ok++; else bad.push([Math.round(built), (floor ? 'floor' : 'stair') + ' x ' + t.x.toFixed(0) + ' y ' + t.y, t.no ?? s.home + ' home']);
}
console.log('tapped', tries, 'places; ten home', ok, '; refused or fewer', bad.length, '; nobody came by', none);
const by = {}; for (const [b, w, y] of bad) (by[y + ' | ' + w.split(' ')[0]] ||= []).push(b + ':' + w.split(' ')[2]); for (const k in by) console.log(k, '|', by[k].length, '|', by[k].slice(0, 60).join(' '));
