// The habit: the one Guard is used at the top. What is the end of it? Every place on the two runs, given to lemming k (1..3, and the
// scout itself), with everything else done as in the solution, the pit too or not. usage: node guards.mjs
import {play, once, merge, demo, R, level} from './lib.mjs';
const walk = (b) => b.state === 'walk' && !b.aim;
const tun = (rec) => demo.map((a) => a.key === 'tunnel' ? {...a, when: (b, s) => s.time > 60 && b.state === 'walk' && b.y > 314 && b.y < 366 && b.x < 246 && b.dir > 0 && b.turn > 0.05} : a);
for (const pit of [false, true]) for (const k of [1, 2, 0]) for (const [name, y0, y1, x0, x1, dir] of [['upper run', 282, 292, 86, 262, 1], ['chute and ledge', 292, 410, 266, 341, 1]]) {
  const rows = [];
  for (let x = x0; x <= x1; x += 4) {
    const rec = {}; let sent = false;
    const r = play({skip: ['guard', ...(pit ? [] : ['dig', 'tunnel'])], script: tun(), keep: true, end: 260,
      extra: (s, i) => {
        once('guard', (b) => b.id === k && walk(b) && b.y >= y0 && b.y <= y1 && b.dir === dir && b.x >= x, rec)(s, i);
        // once the gallery's floor is open (or after 90 s) the guard is sent walking
        if (!sent && rec.ok && (s.counts.slant === 0 || s.time > 90)) { const g = s.lems.find((b) => b.id === k && b.state === 'guard'); if (g) { R.release(s, g); sent = true; } }
      }});
    const inHollow = r.s.lems.filter((b) => b.alive && b.y > level.door.y + 20).length;
    rows.push({x: rec.x ?? x, t: rec.t, v: rec.t === undefined ? 'nobody there' : !rec.ok ? 'refused: ' + rec.why : `${r.home} home, ${r.lost} lost, ${inHollow} in the hollow, ${r.s.lems.filter((b) => b.alive).length - inHollow} elsewhere`});
  }
  const sum = {}; for (const r of rows) { const m = r.v.match(/(\d+) home, (\d+) lost/), key = m ? m[1] + ' home, ' + m[2] + ' lost' : r.v; (sum[key] ??= []).push(r.x); }
  console.log(`Guard on ${k === 0 ? 'the scout itself' : 'lemming ' + k}, ${name}, ${pit ? 'with a pit as well' : 'no pit'}: ` + Object.entries(sum).map(([k2, v]) => v.length + ' places (x ' + Math.min(...v) + ' to ' + Math.max(...v) + '): ' + k2).join('; '));
}
