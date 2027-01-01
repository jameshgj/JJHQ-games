// How wide is the window of each key tap? usage: node windows.mjs [b c0 c build slant dig2 guard]   (default: all)
import {play, once, merge, level, demo, R} from './lib.mjs';
const want = process.argv.slice(2), on = (k) => !want.length || want.includes(k);
const say = (...a) => console.log(...a);
const word = (r, rec) => rec && rec.t === undefined ? 'nobody there' : rec && !rec.ok ? 'refused: ' + rec.why : r.home + ' home' + (r.lost ? ', ' + r.lost + ' lost' : '') + (r.info.stuckAt ? ', stuck' : '');
const S1 = 290, runs = (title, xs, f, gap = 3) => { const rows = []; for (const x of xs) { const rec = {}, r = f(x, rec); rows.push({x: rec.x ?? x, t: rec.t, v: word(r, rec)}); } say(title); for (const l of merge(rows, gap)) say('   ' + l); };
const range = (a, b, d = 1) => { const o = []; if (d > 0) for (let x = a; x <= b; x += d) o.push(x); else for (let x = a; x >= b; x += d) o.push(x); return o; };
const walk = (b) => b.state === 'walk' && !b.aim;
if (on('b')) {
  const r = play({skip: demo.map((a) => a.key), toEnd: true, end: 60});
  say('b) no taps: the first is out at ' + r.info.t0.toFixed(2) + ' s; deaths, seconds after that: ' + r.info.deaths.map((d) => (d.t - r.info.t0).toFixed(1)).join(' ') + ' (' + r.info.deaths[0].how + ' at ' + r.info.deaths[0].x + ',' + r.info.deaths[0].y + ')');
}
if (on('c0')) runs('Dig given to the FIRST lemming, before a scout is ahead', range(181, 229, 4), (x, rec) => play({skip: ['dig'], extra: once('dig', (b) => b.id === 0 && walk(b) && Math.abs(b.y - S1) < 8 && b.x >= x, rec)}), 5);
if (on('c')) for (let k = 1; k <= 4; k++) runs('c) Dig given to lemming ' + k + ' (the scout is 0), walking right', range(172, 236, 1), (x, rec) => play({skip: ['dig'], extra: once('dig', (b) => b.id === k && walk(b) && Math.abs(b.y - S1) < 8 && b.x >= x, rec)}));
if (on('build')) {
  runs('Build given to the scout coming back down the slope', range(413, 320, -1), (x, rec) => play({skip: ['build'], extra: once('build', (b) => b.glide && walk(b) && b.y > 480 && b.dir < 0 && b.x <= x, rec)}));
  runs('Build given to the scout going up the slope', range(322, 413, 1), (x, rec) => play({skip: ['build'], end: 60, extra: once('build', (b) => b.glide && walk(b) && b.y > 480 && b.dir > 0 && b.x < 210 && b.x >= x, rec)}));
}
for (const job of ['slant', 'dig2']) if (on(job)) {
  const j = job === 'dig2' ? 'dig' : 'slant';
  runs(j + ' given to the scout in the gallery, walking left', range(200, 60, -1), (x, rec) => play({skip: ['slant'], extra: once(j, (b) => b.glide && walk(b) && Math.abs(b.y - 552) < 3 && b.dir < 0 && b.x <= x, rec)}));
  runs(j + ' given to the scout in the gallery, walking right', range(60, 200, 1), (x, rec) => play({skip: ['slant'], extra: once(j, (b) => b.glide && walk(b) && Math.abs(b.y - 552) < 3 && b.dir > 0 && b.x < 210 && b.x >= x, rec)}));
}
if (on('guard')) runs('Guard given to the scout in the last passage', range(196, 322, 1), (x, rec) => play({skip: ['guard'], extra: once('guard', (b) => b.glide && walk(b) && Math.abs(b.y - level.door.y) < 6 && b.dir > 0 && b.x >= x, rec), script: demo.map((a) => a.key === 'tunnel' ? {...a, when: (b, s) => rec.t !== undefined && b.state === 'walk' && b.y > 314 && b.y < 366 && b.x < 240 && b.dir > 0 && b.turn > 0.05} : a)}));
