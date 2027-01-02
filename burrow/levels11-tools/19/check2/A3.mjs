import {play2} from './A2.mjs'; import {zone} from './w.mjs';
for (const t of [9.3, 11.5, 12.1, 12.9]) for (const max of [200, 300]) { const r = play2(t, 'ready', {max}); const c = {}; for (const b of r.r.s.lems) if (b.alive) { const k = zone(b) + '/' + b.state + (b.dir > 0 ? '>' : '<'); (c[k] ??= []).push(`#${b.id}@${b.x.toFixed(0)},${b.y.toFixed(0)}`); }
  console.log(`guard at ${t}s x ${r.g?.x.toFixed(0)} ${r.g?.z}, end t ${r.t} stuck ${r.r.stuck}`, JSON.stringify(c)); }
