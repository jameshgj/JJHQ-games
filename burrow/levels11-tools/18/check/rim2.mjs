// Part 2: a Build tapped at every place of the slope and trough, on the 1st, 2nd, 3rd pass, going up and going down; if refused, tapped again at x 100 going down.
import {go, slope, plan, built, top} from './kit.mjs';
for (const fps of [60, 30, 20, 120]) { const o = {n: 0, taken: [], refused: [], dead: 0, left: [], hi: 0, hiAt: null, place: {}, slow: 0, minTop: 999};
  const step = fps === 120 ? 2 : 1; for (const dir of [1, -1]) for (const pass of dir > 0 && fps !== 120 ? [1, 2, 3] : [1]) for (let x = +(process.argv[2] ?? 30.5); x < 158; x += process.argv[2] ? 0.5 : step) { o.n++;
    let passes = 0, last = -1; const h = (s) => { const b = s.lems.find((b) => b.id === 2); if (!b || b.y < 420) return; if (b.dir > 0 && last < 0) passes++; last = b.dir; };
    const first = {k: 'build1', job: 'build', when: (b) => slope(b) && b.id === 2 && b.dir === dir && (dir > 0 ? passes === pass && b.x >= x : b.x <= x)};
    const second = {...plan().bld, after: first, again: true, when: (b) => slope(b) && b.y < 508 && b.dir > 0 && b.x > 100 && b.x < 125};
    const r = go({bld: [first, second], r1: {...plan().r1}}, {dt: 1 / fps, until: 260, hook: h, on: (t, d) => { if (t === 'landed' && !d.lem.gliding) { const y = d.lem.y, k = y === 618 ? 'pit' : y === 556 ? 'step' : y === 494 ? 'rim' : y === 510 ? 'trough' : d.lem.x < 170 ? 'stair/slope' : 'other'; o.place[k] = Math.max(o.place[k] ?? 0, +d.drop.toFixed(1)); if (d.drop > o.hi) { o.hi = d.drop; o.hiAt = [x, pass, k]; } } }});
    const f = r.T.find((w) => w.k === 'build1'); if (dir > 0) (f?.ok ? o.taken : o.refused).push(x); else if (f?.ok) o.left.push(['UPHILL TAKEN', x]);
    o.dead += r.lost; if (r.home < 10) o.left.push([dir, pass, x, r.sum, r.s.lems.filter((b) => b.alive).map((b) => b.state[0] + Math.round(b.x) + ',' + Math.round(b.y)).slice(0, 4)]); o.slow = Math.max(o.slow, r.t); }
  const rg = (a) => a.length ? `${Math.min(...a)}..${Math.max(...a)} (${a.length})` : 'none';
  console.log(`${fps}/s games ${o.n} | taken going down ${rg(o.taken)} refused ${rg(o.refused)} | dead ${o.dead} | highest fall ${o.hi.toFixed(1)} ${JSON.stringify(o.hiAt)} ${JSON.stringify(o.place)} | not all home ${o.left.length} ${JSON.stringify(o.left.slice(0, 3))} | slowest ${o.slow}s`); }
