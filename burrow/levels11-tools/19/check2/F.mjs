// claim f. F.mjs two | first
import {game, inHole, walk} from './bot.mjs'; import {zone} from './w.mjs';
const H = {}; const what = process.argv[2], fps = +(process.argv[3] ?? 30); let n = 0;
if (what === 'two') for (let a = 186; a <= 228; a += 6) for (let b = 181; b < a - 4; b += 6) for (const side of ['left', 'right']) { let d2 = 0, t1 = 0, t2 = 0;
  const r = game({fps, digX: a, noTunnel: true, extra: (s, api) => { const q = s.lems[2]; if (!d2 && api.st.pitDug && q && walk(q) && zone(q) === 'run' && q.dir > 0 && q.x >= b) d2 = api.give(q, 'dig') ? s.time : -1;
    if (api.st.guardAt && api.st.built && (!t1 || s.time > t1 + 16) && !t2) { const c = s.lems.filter((w) => walk(w) && inHole(w) && w.dir > 0 && w.turn <= 0 && w.land <= 0).sort((x, y) => x.x - y.x); const w = !t1 && side === 'right' ? c.at(-1) : c[0]; if (w && api.give(w, 'tunnel')) { if (t1) t2 = s.time; else t1 = s.time; } } }});
  n++; const k = `second Dig ${d2 > 0 ? 'taken' : 'not taken'}: ${r.home} home${r.lost ? ' lost ' + r.lost : ''}${r.out ? ' left ' + r.out : ''}`; (H[k] ??= []).push(`${a}/${b}/${side}`); }
if (what === 'first') for (const X of [184, 192, 200, 208, 216, 224]) { const row = []; for (let w = 0.5; w <= 6; w += 0.25) { let b = null, t = 0, dg = null;
  const r = game({fps, digId: 0, digX: X, noGlide: true, max: 260, extra: (s, api) => { if (!b && s.time > 27) { const q = s.lems.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0); if (q && api.give(q, 'tunnel')) { b = q; t = s.time; api.st.tunnelAt = s.time + 1e6; } }
    if (b && s.counts.glide > 0 && s.time > t + 0.3) api.give(b, 'glide');
    if (b && !dg && s.time >= t + w) { const c = s.lems.filter((q) => q !== b && walk(q) && inHole(q) && q.dir > 0 && q.x < b.x).sort((x, y) => y.x - x.x)[0]; if (c) { const x = c.x; if (api.give(c, 'dig')) dg = x; } }
    if (api.st.guardAt && api.st.tunnelAt > 1e5) api.st.tunnelAt = null; }});
  n++; row.push(`${w}:${dg ? r.home : '-'}`); const k = `${r.home}`; (H[k] ??= []).push(`${X}/${w}`); } console.log('pit', X, row.join(' ')); }
console.log(what, n, 'games'); for (const k in H) console.log(`  ${H[k].length} x ${k} e.g. ${H[k].slice(0, 3).join(' ')}`);
