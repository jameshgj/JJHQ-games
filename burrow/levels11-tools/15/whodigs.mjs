// POINT c. The Dig given to the 1st, 2nd, 3rd, 4th lemming that comes back, at every place on the snow, for every Build place on the shore.
// ("no frame fell on the place": so near the snow's end that the lemming was past it at the next step; the tap was never made.)
// usage: node whodigs.mjs [step of the Build place] [step of the Dig place] [dt,dt,...]
import {R, G, play} from './lib15.mjs';
const sb = +(process.argv[2] || 4), sd = +(process.argv[3] || 4), dts = (process.argv[4] || '1/30').split(',').map(eval);
for (const dt of dts) for (const k of [1, 2, 3, 4, 0]) { const h = {}, low = []; let n = 0, missed = 0, back = new Set();
  for (let xb1 = G.P + 0.3; xb1 < G.W1; xb1 += sb) for (let xd = G.PR - 0.3; xd > G.PL; xd -= k ? sd : 999) {
    const r = play({dt, o: k ? {xb1, k, xd} : {xb1, off: ['dig']}}); if (k && k < 4 && !r.c.dig) { missed++; continue; } n++; h[r.home] = (h[r.home] || 0) + 1; back.add(r.c.back.length);
    if (k && r.home < 11 - k) low.push(xb1.toFixed(0) + '/' + xd.toFixed(0) + ':' + r.home); }
  console.log('dt ' + dt.toFixed(4) + (k ? ' returner ' + k + ' digs: ' : ' nobody digs: ') + n + ' plays' + (missed ? ' (' + missed + ' more where no frame fell on the place)' : '') + ', home ' + JSON.stringify(h) + (k ? '' : ', came back ' + [...back].join(' or ')) + (low.length ? '  below ' + (11 - k) + ': ' + low.length + ' e.g. ' + low.slice(0, 6).join(' ') : '')); }
