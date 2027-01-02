// Where does the ground take a job at all? A lone lemming is put on every floor of the map (every 0.25 units, both ways) and offered each job; nothing is played on.
// As a module: map(s) returns the accepted places as ranges; run alone it prints them for the untouched ground. Places are only those with room to stand.
import * as L from './lib2.mjs';
export function map(s, {x0 = 2, x1 = 478, y0 = 230, y1 = 930, jobs = ['dig', 'tunnel', 'slant', 'build'], dx = 0.25, keep = null} = {}) {
  const c = L.clone(s, true); c.counts = {guard: 1, dig: 1, tunnel: 1, slant: 1, climb: 0, glide: 1, build: 1}; const t = Object.assign({}, s.lems[0] || {v: 24}, {id: 99, state: 'walk', aim: null, alive: true, glide: false, turn: 0, land: 0, t: 0, fall: 0, through: false}); c.lems = [t]; c.over = false;
  const W = 480, g = c.grid, sol = (x, y) => g.solid[y * W + x] && !g.stair[y * W + x], out = []; let places = 0;
  for (let y = y0; y <= y1; y++) for (let xi = x0; xi < x1; xi++) { if (!g.solid[y * W + xi] || (g.solid[(y - 1) * W + xi])) continue; let roomy = true; for (let k = 1; k <= 17; k++) if (sol(xi, y - k)) { roomy = false; break; } if (!roomy) continue;
    for (let x = xi; x < xi + 1; x += dx) for (const dir of [-1, 1]) { places++; for (const j of jobs) { Object.assign(t, {x: x + 0.01, y, dir, state: 'walk', aim: null}); c.counts[j] = 1; if (keep && !keep(t)) continue;
      const onStair = g.stair[y * W + xi]; const cc = j === 'tunnel' && onStair ? L.clone(c) : c, b = cc.lems[0]; if (L.give(cc, b, j)) out.push([j, dir > 0 ? 'R' : 'L', x, y, b.aim ? 'walks to ' + Math.round(b.aim.x) + ',' + Math.round(b.aim.y) : 'here']); } } }
  // join neighbours
  const groups = []; for (const [j, d, x, y, how] of out) { const g = groups.find((g) => g.j === j && g.d === d && Math.abs(x - g.lx) <= 1.3 && Math.abs(y - g.ly) <= 3 || (g.j === j && g.d === d && x >= g.x0 - 1.3 && x <= g.x1 + 1.3 && y >= g.y0 - 3 && y <= g.y1 + 3)); if (g) { g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x); g.y0 = Math.min(g.y0, y); g.y1 = Math.max(g.y1, y); g.n++; g.lx = x; g.ly = y; g.how.add(how.slice(0, 5)); } else groups.push({j, d, x0: x, x1: x, y0: y, y1: y, n: 1, lx: x, ly: y, how: new Set([how.slice(0, 5)])}); }
  for (let again = true; again;) { again = false; for (let i = 0; i < groups.length && !again; i++) for (let k = i + 1; k < groups.length; k++) { const a = groups[i], b = groups[k]; if (a.j === b.j && a.d === b.d && a.x0 <= b.x1 + 1.3 && b.x0 <= a.x1 + 1.3 && a.y0 <= b.y1 + 3 && b.y0 <= a.y1 + 3) { a.x0 = Math.min(a.x0, b.x0); a.x1 = Math.max(a.x1, b.x1); a.y0 = Math.min(a.y0, b.y0); a.y1 = Math.max(a.y1, b.y1); a.n += b.n; for (const h of b.how) a.how.add(h); groups.splice(k, 1); again = true; break; } } }
  return {places, groups};
}
export const print = (m, t) => { console.log(t + ': places ' + m.places); for (const g of m.groups.sort((a, b) => a.y0 - b.y0 || a.j.localeCompare(b.j))) console.log('   ' + g.j.padEnd(7) + g.d + ' x ' + g.x0 + '..' + g.x1 + '  y ' + g.y0 + '..' + g.y1 + '  ' + g.n + 'x  ' + [...g.how].join('/')); };
if (process.argv[1].endsWith('acceptmap.mjs')) print(map(L.mk()), 'untouched ground');
