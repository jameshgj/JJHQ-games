// when each lemming that comes back steps on to the snow patch, and the gaps between them, for every Build place on the shore
// usage: node gaps.mjs [every,...] [step of xb1]
import {R, G, level, fresh} from './lib15.mjs';
for (const every of (process.argv[2] || '0.9,1,1.1,1.2,1.3,1.4,1.5').split(',').map(Number)) { level.spawn.every = every; const rows = [];
  for (let xb1 = G.P; xb1 < G.W1 - 0.5; xb1 += +(process.argv[3] || 4)) { const s = fresh(), at = new Map(); let b1 = false, tb = 0, last = new Map();
    while (s.time < 45 && !s.over) { const l = s.lems[0]; if (!b1 && l && l.state === 'walk' && Math.abs(l.y - G.S) < 1.5 && l.x >= xb1) { b1 = R.give(s, l, 'build'); tb = s.time; }
      R.step(s, 1 / 30); for (const b of s.lems) if (b.alive && b.state === 'walk' && b.dir < 0 && Math.abs(b.y - G.H) < 2 && b.x <= G.PR + 1 && !at.has(b.id)) at.set(b.id, s.time); }
    const v = [...at].sort((a, b) => a[1] - b[1]); rows.push({xb1, n: v.length, ids: v.map((a) => a[0]), first: v[0]?.[1] ?? 0, g: v.slice(1).map((a, i) => a[1] - v[i][1])}); }
  const g = (i) => { const q = rows.map((r) => r.g[i]).filter((a) => a !== undefined); return q.length ? Math.min(...q).toFixed(2) + '..' + Math.max(...q).toFixed(2) : '-'; };
  console.log('every ' + every + ': came back ' + Math.min(...rows.map((r) => r.n)) + '..' + Math.max(...rows.map((r) => r.n)) + ', first on the snow at ' + Math.min(...rows.map((r) => r.first)).toFixed(1) + '..' + Math.max(...rows.map((r) => r.first)).toFixed(1) + ' s; gaps 1-2 ' + g(0) + ', 2-3 ' + g(1) + ', 3-4 ' + g(2) + ', 4-5 ' + g(3) + '; orders ' + [...new Set(rows.map((r) => r.ids.join('')))].join(' ')); }
