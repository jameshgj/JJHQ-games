// The one Build given to a walker going LEFT on the top floor. usage: node bl.mjs <level folder>
// First a wrong Guard on lemming 0 at x g (the band turns back toward the shaft); then at every 3rd frame the Build is tried
// on every lemming walking left on the top floor. After a Build that is taken: no more taps, except that "lib" sends the
// guard walking when the game says it is stuck or only guards are left ("hands off" never does).
import {load, R, F} from './lib.mjs';
import {clone, fresh} from './reg/lib.mjs';   // reads LEVEL_DIR (default: the live level)
const L = await load(process.argv[2]);
const why = {}, res = {}; let taken = 0, tried = 0;
const finish = (s, rel) => { let n = 0; while (!s.over && s.time < 150) { R.step(s, F); if (rel && (s.stuck || s.guardsOnly)) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b); } return s; };
const ex = {};
for (let g = 161; g <= 236; g += 5) {
  const s = fresh(); let given = false, fr = 0;
  while (!s.over && s.time < 25) {
    if (!given) { const l = s.lems[0]; if (l && l.alive && l.state === 'walk' && l.dir > 0 && l.x >= g) given = R.give(s, l, 'guard'); }
    else if (fr++ % 3 === 0) for (const b of s.lems) if (b.alive && b.state === 'walk' && b.dir < 0 && Math.abs(b.y - 300) < 20) {
      const c = clone(s); tried++;
      if (!R.give(c, c.lems[b.id], 'build')) { why[c.refusal.text] = (why[c.refusal.text] || 0) + 1; continue; }
      taken++;
      for (const mode of ['lib', 'hands off']) {
        const e = finish(clone(c), mode === 'lib');
        const k = mode + ': home ' + e.home + ', lost ' + e.lost + (e.over ? ', over' : e.stuck ? ', stuck' : ', not over');
        res[k] = (res[k] || 0) + 1; ex[k] ??= `guard at ${g}, Build to #${b.id} at x ${b.x.toFixed(0)} t ${s.time.toFixed(1)}`;
      }
    }
    R.step(s, F);
  }
}
console.log('Build tried on a left walker ' + tried + ' times; taken ' + taken + '; refused ' + (tried - taken) + ' ' + JSON.stringify(why));
for (const mode of ['lib', 'hands off']) {
  const a = Object.entries(res).filter(([k]) => k.startsWith(mode));
  const t = (f) => a.filter(([k]) => f(k)).reduce((n, [, v]) => n + v, 0);
  console.log(mode + ': passes ' + t((k) => +/home (\d+)/.exec(k)[1] >= 8) + ', stuck ' + t((k) => k.endsWith(', stuck')) + ', over and lost ' + t((k) => k.endsWith(', over') && +/home (\d+)/.exec(k)[1] < 8) + ', not over ' + t((k) => k.endsWith('not over')));
  for (const [k, v] of a.sort((x, y) => y[1] - x[1]).slice(0, 8)) console.log('   ' + v + ' x ' + k + '   e.g. ' + ex[k]);
}
