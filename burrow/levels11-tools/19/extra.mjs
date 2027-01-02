// The solution with one tap too many: a spare Build, Dig or Tunnel (or the Slant somewhere else, with the spare Dig opening the gallery
// in its stead) given at a random moment to whoever takes it. What is the end of it?
// usage: node extra.mjs job games seed
import {R, play, demo, level} from './lib.mjs';
const [job, games = '400', seed = '1'] = process.argv.slice(2), rnd = R.createRandom(+seed * 31 + job.length);
const walk = (b) => b.state === 'walk' && !b.aim, out = {}, bad = [];
const zone = (x, y) => y < 300 ? 'upper run' : y < 400 && x < 300 ? 'pit or its tunnel' : y <= 410 ? 'lower run' : y < 571 && x < 232 ? 'gallery, low part' : y < 640 && x > 231 ? 'the slope and the high gallery' : y < 640 ? 'low way' : y > 660 ? 'hollow' : x < 232 ? "the door's room" : 'last passage';
for (let g = 0; g < +games; g++) {
  const t0 = 1 + rnd() * 110, who = Math.floor(rnd() * 10), dir = rnd() < 0.5 ? 1 : -1; let at = null, sub = false;
  const r = play({end: 330, patient: true, skip: job === 'slant' ? ['slant'] : [], extra: (s) => {
    if (!at && s.time >= t0) for (let k = 0; k < 10 && !at; k++) { const b = s.lems[(who + k) % 10]; if (b?.alive && walk(b) && b.dir === dir && R.give(s, b, job)) at = {job, id: b.id, x: +b.x.toFixed(0), y: +b.y.toFixed(0), dir, t: +s.time.toFixed(1)}; }
    if (job === 'slant' && !sub) { const b = s.lems.find((b) => b.glide && walk(b) && Math.abs(b.y - 570) < 3 && b.dir < 0 && b.x < 156 && b.x > 118); if (b && s.counts.slant === 0) sub = R.give(s, b, 'dig'); }
  }});
  if (!at) continue;
  const k = zone(at.x, at.y) + (at.dir > 0 ? ' >' : ' <'), v = r.home === 10 ? '10' : r.home >= 8 ? '8-9' : '<8';
  (out[k] ??= {})[v] = (out[k][v] ?? 0) + 1;
  if (r.home < 10) bad.push({home: r.home, lost: r.lost, ...at, stuck: r.info.stuckAt, left: r.s.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; ').slice(0, 120)});
}
console.log('one extra ' + job + ':'); for (const k of Object.keys(out).sort()) console.log("   " + k.padEnd(34) + JSON.stringify(out[k]));
for (const b of bad.slice(0, 14)) console.log('      ', JSON.stringify(b));
